import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";
import { test, type TestContext } from "node:test";
import { fileURLToPath } from "node:url";
import { cvFiles, formerCvFile } from "../data/cv.ts";
import { socialPreviewFiles } from "../seo/socialPreview.ts";

// The projects' source imagery was retired from the site: screenshots, rasters,
// study stimuli and the geometry traced from them. The files stay in the
// checkout for provenance. These tests keep them out of the client's code; the
// media check that runs after every build (scripts/check-published-media.mjs)
// keeps them out of what is published. The three pictures for shared links are
// the one exception, by name.

const root = fileURLToPath(new URL("../..", import.meta.url));
const read = (path: string) => readFileSync(join(root, path), "utf8");

function sourceFiles(directory: string): string[] {
  return readdirSync(join(root, directory)).flatMap((name) => {
    const path = join(directory, name);
    if (statSync(join(root, path)).isDirectory()) return sourceFiles(path);
    return /\.(?:tsx?|css|html)$/.test(name) && !name.endsWith(".test.ts") ? [path] : [];
  });
}

const client = [...sourceFiles("src"), "index.html", "vite.config.ts"];

/** Folders of source material that are kept and never imported or copied. */
const retired = /assets\/projects|projects\/evidence|scripts\/data|buildingGeometry|legendColors|nl2map-1069|\.geojson/;
const raster = /\.(?:png|jpe?g|webp|avif|gif|bmp|tiff?)\b|data:image\/(?!svg\+xml)/i;
const imageElement = /<(?:img|picture|video|source|image)\b|ResponsiveEvidenceImage|project-visuals/;

test("the client never refers to the retired project media", () => {
  assert.ok(client.length > 40, "the source files were not found");
  for (const path of client) {
    const text = read(path);
    assert.doesNotMatch(text, retired, `${path} refers to retired source material`);
    // One module names the three link previews, each of them once.
    const rest = path === join("src", "seo", "socialPreview.ts") ? Object.values(socialPreviewFiles).reduce((left, file) => left.replace(`"${file}"`, ""), text) : text;
    assert.doesNotMatch(rest, raster, `${path} refers to a raster image`);
    if (path.endsWith(".tsx")) assert.doesNotMatch(text, imageElement, `${path} places an image`);
  }
});

test("only the metadata and the build know the link previews, so no page can show one", () => {
  const readers = client.filter((path) => /socialPreview/.test(read(path)) && path !== join("src", "seo", "socialPreview.ts"));
  assert.deepEqual(new Set(readers), new Set([join("src", "seo", "applySeo.ts"), join("src", "seo", "routeHtml.ts"), "vite.config.ts"]));
  for (const path of client) if (!readers.includes(path)) assert.doesNotMatch(read(path), /assets\/social(?!\/amir-donyadide-v1-(?:en|de|it)\.png",)/, path);
});

test("the link previews are opaque PNG files of 1200 × 630 pixels", () => {
  for (const file of Object.values(socialPreviewFiles)) {
    const bytes = readFileSync(join(root, file));
    assert.equal(bytes.toString("latin1", 1, 4), "PNG");
    assert.deepEqual([bytes.readUInt32BE(16), bytes.readUInt32BE(20), bytes[24], bytes[25]], [1200, 630, 8, 2], "8 bits a channel, no alpha");
    assert.ok(bytes.length < 300_000, `${file} is too heavy for some services`);
  }
});

test("the build copies the fonts' licence, the three CVs, the domain file and the three link previews, and nothing else", () => {
  const config = read("vite.config.ts");
  const copied = [...config.matchAll(/(?:cpSync|copyFileSync)\(\s*resolve\("([^"]+)"\)/g)].map((match) => match[1]);
  assert.deepEqual(copied, ["assets/fonts/OFL-Geologica.txt", "CNAME"]);
  assert.equal(config.match(/\b(?:cpSync|copyFileSync|cp|copyFile)\(/g)?.length, 5);
  assert.ok(config.includes("for (const file of Object.values(cvFiles)) copyFileSync(resolve(file), resolve(dir, file));"));
  assert.ok(config.includes("copyFileSync(resolve(cvFiles.de), resolve(dir, formerCvFile));"));
  assert.ok(config.includes("for (const file of Object.values(socialPreviewFiles)) copyFileSync(resolve(file), resolve(dir, file));"));
  assert.match(config, /publicDir:\s*false/, "a public folder would publish whatever is dropped into it");
});

test("there is one CV per language, a PDF of its own, and no page leads to the address the CV had before", () => {
  const files = Object.entries(cvFiles).map(([language, file]) => ({ language, file, text: readFileSync(join(root, file)).toString("latin1") }));
  assert.deepEqual(files.map(({ language }) => language), ["en", "de", "it"]);
  for (const { language, file, text } of files) {
    assert.equal(file, `assets/Amir-Donyadide-CV-${language.toUpperCase()}.pdf`);
    assert.ok(text.startsWith("%PDF-"), file);
  }
  assert.equal(new Set(files.map(({ text }) => text)).size, 3);
  // No page may lead to the old address: it is there for links that were shared before.
  for (const path of client) if (path !== join("src", "data", "cv.ts")) assert.ok(!read(path).includes(formerCvFile), path);
});

test("no module imports from the folder of retired drawings", () => {
  const folder = "src/components/project-visuals";
  if (!existsSync(join(root, folder))) return;
  // What is left there is source-derived data, kept for provenance.
  const files = readdirSync(join(root, folder));
  assert.ok(files.every((name) => name.endsWith(".json")), `${folder} holds code again: ${files.join(", ")}`);
  for (const path of client) {
    for (const [, target] of read(path).matchAll(/from\s+"([^"]+)"/g)) {
      assert.ok(!target.endsWith(".json"), `${relative(root, join(root, path))} imports ${target}`);
    }
  }
});

/** Runs the check on a small build that holds the three previews and the CVs, after a change to it. */
function checkedBuild(context: TestContext, change: (dist: string) => void = () => {}) {
  const dist = mkdtempSync(join(tmpdir(), "published-media-"));
  context.after(() => rmSync(dist, { recursive: true, force: true }));
  mkdirSync(join(dist, "assets/social"), { recursive: true });
  for (const file of [...Object.values(socialPreviewFiles), ...Object.values(cvFiles)]) copyFileSync(join(root, file), join(dist, file));
  copyFileSync(join(root, cvFiles.de), join(dist, formerCvFile));
  const url = `https://amirdonyadide.com/${socialPreviewFiles.en}`;
  writeFileSync(join(dist, "index.html"), `<head><meta property="og:image" content="${url}" /><meta name="twitter:image" content="${url}" /></head>`);
  change(dist);
  const { status, stdout } = spawnSync(process.execPath, [join(root, "scripts/check-published-media.mjs"), dist], { encoding: "utf8" });
  return { status, stdout };
}

test("the media check passes with the three link previews in the sharing metadata", (context) => {
  assert.deepEqual(Object.keys(socialPreviewFiles), ["en", "de", "it"]);
  const { status, stdout } = checkedBuild(context);
  assert.equal(status, 0, stdout);
});

test("the media check still fails on every other image or document, and on a preview or CV that is missing, wrong or used elsewhere", (context) => {
  const preview = readFileSync(join(root, socialPreviewFiles.en));
  const url = `https://amirdonyadide.com/${socialPreviewFiles.en}`;
  const changes: Record<string, (dist: string) => void> = {
    "a .png file is published": (dist) => writeFileSync(join(dist, "assets/social/other.png"), preview),
    "a .pdf file is published": (dist) => copyFileSync(join(root, cvFiles.en), join(dist, "assets/other.pdf")),
    "a .tex file is published": (dist) => writeFileSync(join(dist, "assets/cv.tex"), "source"),
    "CV-IT.pdf: the CV is missing": (dist) => rmSync(join(dist, cvFiles.it)),
    "CV-DE.pdf: not the approved CV": (dist) => copyFileSync(join(root, cvFiles.en), join(dist, cvFiles.de)),
    "cv.pdf: not the approved CV": (dist) => copyFileSync(join(root, cvFiles.en), join(dist, formerCvFile)),
    "a .jpg file is published": (dist) => writeFileSync(join(dist, "assets/photo.jpg"), "photo"),
    "the link preview is missing": (dist) => rmSync(join(dist, socialPreviewFiles.it)),
    "de.png: not the approved link preview": (dist) => writeFileSync(join(dist, socialPreviewFiles.de), preview),
    "en.png: not the approved link preview": (dist) => writeFileSync(join(dist, socialPreviewFiles.en), Buffer.concat([preview, Buffer.from("more")])),
    "drawing.svg: refers to an image": (dist) => writeFileSync(join(dist, "drawing.svg"), `<svg><image href="/${socialPreviewFiles.en}"/></svg>`),
    "sitemap.xml: refers to an image": (dist) => writeFileSync(join(dist, "sitemap.xml"), `<image:loc>${url}</image:loc>`),
    "refers to an image outside the sharing metadata": (dist) => writeFileSync(join(dist, "page.html"), `<link rel="preload" as="image" href="/${socialPreviewFiles.en}" />`),
    "an image, picture or video element": (dist) => writeFileSync(join(dist, "page.html"), "<img alt='' src='/drawing'>"),
    "refers to an image outside": (dist) => writeFileSync(join(dist, "page.html"), `<meta property="og:image" content="${url.replace("v1-en", "v1-photo")}" />`),
  };
  for (const [finding, change] of Object.entries(changes)) {
    const { status, stdout } = checkedBuild(context, change);
    assert.equal(status, 1, finding);
    assert.ok(stdout.includes(finding), `${finding}: ${stdout}`);
  }
});
