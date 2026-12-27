#!/usr/bin/env node
// Checks a production build for retired project imagery.
//
// The projects' screenshots, rasters, study stimuli and the geometry traced
// from them were retired from the site and replaced by drawn examples. The
// source files stay in this checkout for provenance and must never be
// published. This check runs after every build (npm run check) and fails when
// any of them, or any other raster image or video, is in the output.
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

/** Formats the site does not publish at all. To publish one on purpose, list its path in `allowed`. */
const mediaExtensions = new Set([
  ".png", ".jpg", ".jpeg", ".webp", ".avif", ".gif", ".bmp", ".tif", ".tiff", ".ico", ".heic",
  ".mp4", ".webm", ".mov", ".m4v", ".ogv", ".geojson", ".gpkg", ".shp",
]);
/** Paths inside the build that may be media, relative to its root. */
const allowed = new Set([]);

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
  let textFiles = 0;
  for (const path of files) {
    const name = unix(relative(dist, path));
    const extension = extname(path).toLowerCase();
    const bytes = readFileSync(path);

    if (name.startsWith("assets/projects/")) findings.push(`${name}: published from the source folders`);
    if (mediaExtensions.has(extension) && !allowed.has(name)) findings.push(`${name}: a ${extension} file is published`);
    const copyOf = sourceByDigest.get(digest(bytes));
    if (copyOf) findings.push(`${name}: a copy of ${copyOf}`);

    if (!textExtensions.has(extension)) continue;
    textFiles += 1;
    const text = bytes.toString("utf8");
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
    console.log("Clean: no retired project media and no raster or video file in the build.");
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
