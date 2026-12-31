#!/usr/bin/env node
// Checks a production build for retired project imagery.
//
// The projects' screenshots, rasters, study stimuli and the geometry traced
// from them were retired from the site and replaced by drawn examples. The
// source files stay in this checkout for provenance and must never be
// published. This check runs after every build (npm run check) and fails when
// any of them, or any other raster image or video, is in the output.
//
// The owner allowed one exception on 2026-12-29: the three pictures that stand
// beside a shared link. They must be there, be what they should be, and be
// named in the pages' sharing metadata and nowhere else in the HTML and CSS.
//
// The same holds for documents: the three CVs are published, one per language,
// and no other PDF or office file.
//
//   node scripts/check-published-media.mjs [dist]
//
// Exit 0: clean. Exit 1: something was found. Exit 2: the check could not run.

import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { extname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const dist = resolve(process.argv[2] ?? join(root, "dist"));

/** Source material kept in the checkout. No copy of any file in these folders may be published. */
const sourceFolders = ["assets/projects", "scripts/data", "src/components/project-visuals"];

/** Formats the site does not publish at all. To publish one on purpose, list its path in `allowed` or `documents`. */
const mediaExtensions = new Set([
  ".png", ".jpg", ".jpeg", ".webp", ".avif", ".gif", ".bmp", ".tif", ".tiff", ".ico", ".heic",
  ".mp4", ".webm", ".mov", ".m4v", ".ogv", ".geojson", ".gpkg", ".shp",
  ".pdf", ".doc", ".docx", ".odt", ".rtf", ".tex", ".zip",
]);
/**
 * Files inside the build that may be media: the link previews of src/seo/socialPreview.ts, by path and
 * SHA-256. No other picture can take their place. A picture that is drawn anew gets a new name and a new entry.
 */
const allowed = new Map([
  ["assets/social/amir-donyadide-v1-en.png", "cb5716c9099eb8e17ed118b96e1091f7ee8a0e7309dba60ed9ef849459a8e13b"],
  ["assets/social/amir-donyadide-v1-de.png", "83d31333cd65621333feb6b68e9d872d075f2363359d5e9bb08b7b72b59f3783"],
  ["assets/social/amir-donyadide-v1-it.png", "d054dd64ed378021cb0ed7f821425c892962c8071c0746396409dbaba2b0b0b6"],
]);
const germanCv = "79b0f9038ccfd5a0720660c1708f2280e4a86e5a58641b31eefb83c2e5f7bf3e";
/**
 * The CVs of src/data/cv.ts, by path and SHA-256. A new CV gets new entries here, once every page of it has been
 * read. The last path is the one the German CV had before: it answers old links with the same file.
 */
const documents = new Map([
  ["assets/Amir-Donyadide-CV-EN.pdf", "0199872ab0c4bc6a11587f2b2e0acef538c9ce1e2c0b34467a9b603dd0b237cb"],
  ["assets/Amir-Donyadide-CV-DE.pdf", germanCv],
  ["assets/Amir-Donyadide-CV-IT.pdf", "cc8cc4926e71a96adf33b953a3da946b365ef557642edfeebf9ec3ec0befa813"],
  ["assets/amirhossein-donyadidegan-cv.pdf", germanCv],
]);
/** The tags that may name a preview. */
const previewTag = /<meta (?:property="og:image"|name="twitter:image") content="https:\/\/amirdonyadide\.com\/([^"]+)" ?\/?>/g;

const textExtensions = new Set([".html", ".js", ".mjs", ".css", ".json", ".xml", ".txt", ".svg", ".webmanifest", ".map"]);

function walk(directory) {
  return readdirSync(directory).flatMap((name) => {
    const path = join(directory, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

const digest = (buffer) => createHash("sha256").update(buffer).digest("hex");
const unix = (path) => path.split("\\").join("/");

function main() {
  if (!existsSync(join(dist, "index.html"))) {
    console.error(`INCOMPLETE no build at ${dist}. Run "npm run build" first.`);
    return 2;
  }

  // What must not be published: the source files by content and by name, and the traced geometry by its path data.
  const sources = sourceFolders.filter((folder) => existsSync(join(root, folder)))
    .flatMap((folder) => walk(join(root, folder)))
    .filter((path) => !/\.DS_Store$|\.md$/.test(path));
  const sourceByDigest = new Map(sources.map((path) => [digest(readFileSync(path)), unix(relative(root, path))]));
  const sourceNames = [...new Set(sources.map((path) => path.split(/[\\/]/).pop()))];
  const fingerprints = [];
  const geometryPath = join(root, "src/components/project-visuals/buildingGeometry.json");
  if (existsSync(geometryPath)) {
    const { maps = {} } = JSON.parse(readFileSync(geometryPath, "utf8"));
    for (const paths of Object.values(maps)) {
      for (let index = 0; index < paths.length; index += 97) {
        const sample = String([paths[index]].flat()[0] ?? "").slice(0, 48);
        if (sample.length >= 32) fingerprints.push(sample);
      }
    }
  }

  const needles = [
    ["a path into the source folders", /assets\/projects|projects\/evidence|scripts\/data|project-visuals/],
    ["a retired module or data file", /buildingGeometry|legendColors|ResponsiveEvidenceImage|nl2map-1069/],
    ["an embedded raster image", /data:image\/(?!svg\+xml)[a-z0-9.+-]+/i],
    ["an embedded binary payload", /;base64,[A-Za-z0-9+/]{400}/],
    ["an image, picture or video element", /<(?:img|picture|video)\b/i],
  ];

  const findings = [];
  const files = walk(dist);
  for (const name of allowed.keys()) if (!existsSync(join(dist, name))) findings.push(`${name}: the link preview is missing`);
  for (const name of documents.keys()) if (!existsSync(join(dist, name))) findings.push(`${name}: the CV is missing`);
  let textFiles = 0;
  for (const path of files) {
    const name = unix(relative(dist, path));
    const extension = extname(path).toLowerCase();
    const bytes = readFileSync(path);

    if (name.startsWith("assets/projects/")) findings.push(`${name}: published from the source folders`);
    if (mediaExtensions.has(extension) && !allowed.has(name) && !documents.has(name)) findings.push(`${name}: a ${extension} file is published`);
    if (allowed.has(name) && allowed.get(name) !== digest(bytes)) findings.push(`${name}: not the approved link preview`);
    if (documents.has(name) && documents.get(name) !== digest(bytes)) findings.push(`${name}: not the approved CV`);
    const copyOf = sourceByDigest.get(digest(bytes));
    if (copyOf) findings.push(`${name}: a copy of ${copyOf}`);

    if (!textExtensions.has(extension)) continue;
    textFiles += 1;
    const text = bytes.toString("utf8");
    // Scripts are left out here: they hold the addresses for the metadata, and texts that speak of file formats.
    if (![".js", ".mjs", ".map"].includes(extension)) {
      const rest = text.replace(previewTag, (tag, path) => (allowed.has(path) ? "" : tag));
      const reference = rest.match(/[\w./:-]*\.(?:png|jpe?g|webp|avif|gif)\b/i);
      if (reference) findings.push(`${name}: refers to an image outside the sharing metadata ("${reference[0].slice(0, 60)}")`);
    }
    for (const [what, pattern] of needles) {
      const match = text.match(pattern);
      if (match) findings.push(`${name}: ${what} ("${match[0].slice(0, 60)}")`);
    }
    const named = sourceNames.filter((source) => text.includes(source));
    if (named.length) findings.push(`${name}: names ${named.length} source file(s), e.g. ${named[0]}`);
    if (fingerprints.some((sample) => text.includes(sample))) findings.push(`${name}: contains path data traced from a study map`);
  }

  const bytes = files.reduce((sum, path) => sum + statSync(path).size, 0);
  console.log(`Build: ${files.length} files, ${bytes.toLocaleString("en")} bytes, ${textFiles} text files read.`);
  console.log(`Compared with ${sources.length} retained source files, ${sourceNames.length} names and ${fingerprints.length} path-data samples.`);
  if (sources.length === 0) console.log("NOTE no retained source files were found, so only names of formats and folders were checked.");
  if (findings.length === 0) {
    console.log(`Clean: no retired project media, no raster or video file but the ${allowed.size} link previews, and no document but the CVs.`);
    return 0;
  }
  console.log(`${findings.length} finding(s):`);
  for (const finding of findings.slice(0, 60)) console.log(`  ${finding}`);
  if (findings.length > 60) console.log(`  … and ${findings.length - 60} more`);
  return 1;
}

try {
  process.exitCode = main();
} catch (error) {
  console.error("INCOMPLETE", error instanceof Error ? error.message : error);
  process.exitCode = 2;
}
