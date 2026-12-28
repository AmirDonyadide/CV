import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

// The projects' source imagery was retired from the site: screenshots, rasters,
// study stimuli and the geometry traced from them. The files stay in the
// checkout for provenance. These tests keep them out of the client's code; the
// media check that runs after every build (scripts/check-published-media.mjs)
// keeps them out of what is published.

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
    assert.doesNotMatch(text, raster, `${path} refers to a raster image`);
    if (path.endsWith(".tsx")) assert.doesNotMatch(text, imageElement, `${path} places an image`);
  }
});

test("the build copies the fonts' licence, the CV and the domain file, and nothing else", () => {
  const config = read("vite.config.ts");
  const copied = [...config.matchAll(/(?:cpSync|copyFileSync)\(\s*resolve\("([^"]+)"\)/g)].map((match) => match[1]);
  assert.equal(copied.length, 3);
  assert.deepEqual(new Set(copied), new Set(["CNAME", "assets/amirhossein-donyadidegan-cv.pdf", "assets/fonts/OFL-Geologica.txt"]));
  assert.match(config, /publicDir:\s*false/, "a public folder would publish whatever is dropped into it");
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
