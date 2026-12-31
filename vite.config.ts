import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";
import { cvFiles, formerCvFile } from "./src/data/cv.ts";
import { homeProjects } from "./src/data/projects.ts";
import { localizedPath, supportedLocales } from "./src/i18n/routing.ts";
import { caseStudyChapters, projectPreviews, sceneModules } from "./src/scenes/scenes.registry.ts";
import { localizedRouteHtml } from "./src/seo/routeHtml.ts";
import { socialPreviewFiles } from "./src/seo/socialPreview.ts";
import { absoluteLocalizedUrl, languageAlternates, pageRoutes, projectSlugFromRoute } from "./src/seo/seo.data.ts";
import { replaceParts } from "./src/seo/template.ts";

/** What the build wrote for one chunk: its source module, the chunks it imports at once, and its stylesheets. */
interface BuiltChunk {
  fileName: string;
  source: string | null;
  isEntry: boolean;
  imports: string[];
  css: string[];
}

/** The modules a route needs before it can paint, beyond the entry script every page loads. */
function routeModules(routePath: string): string[] {
  if (routePath === "/") return [];
  if (routePath === "/cv") return ["src/sections/QuickCV/QuickCV.tsx"];
  if (routePath === "/projects") return ["src/sections/Projects/ProjectsPage.tsx", `src/scenes/${sceneModules[projectPreviews[homeProjects[0]]]}.tsx`];
  const slug = projectSlugFromRoute(routePath);
  // A case study opens on its first chapter's illustration, so that drawing is fetched with the page.
  const hero = slug ? caseStudyChapters[slug][0] : undefined;
  return [
    "src/sections/ProjectCaseStudy/ProjectCaseStudy.tsx",
    ...(hero ? [`src/scenes/${sceneModules[hero]}.tsx`] : []),
  ];
}

/**
 * Stylesheet and modulepreload links for a route: the route's own chunks and
 * every chunk they import statically. Without them the browser learns of each
 * chunk only after it has run the one before.
 */
function routeResourceLinks(chunks: readonly BuiltChunk[], routePath: string): string {
  const byName = new Map(chunks.map((chunk) => [chunk.fileName, chunk]));
  const wanted = new Set<BuiltChunk>();
  const collect = (chunk: BuiltChunk | undefined) => {
    if (!chunk || chunk.isEntry || wanted.has(chunk)) return;
    wanted.add(chunk);
    chunk.imports.forEach((fileName) => collect(byName.get(fileName)));
  };
  for (const module of routeModules(routePath)) {
    const chunk = chunks.find((item) => item.source?.endsWith(`/${module}`));
    if (!chunk) throw new Error(`No chunk was built for ${module}, which ${routePath} opens with.`);
    collect(chunk);
  }
  if (wanted.size === 0) return "";

  const stylesheets = new Set([...wanted].flatMap((chunk) => chunk.css));
  return [
    ...[...stylesheets].map((fileName) => `    <link rel="stylesheet" href="/${fileName}" />`),
    ...[...wanted].map((chunk) => `    <link rel="modulepreload" href="/${chunk.fileName}" />`),
  ].join("\n").concat("\n");
}

function createSitemap(): string {
  const urlEntries = pageRoutes.flatMap((routePath) => {
    const alternates = languageAlternates(routePath)
      .map(({ href, hrefLang }) => `    <xhtml:link rel="alternate" hreflang="${hrefLang}" href="${href}" />`)
      .join("\n");

    return supportedLocales.map((locale) => [
      "  <url>",
      `    <loc>${absoluteLocalizedUrl(routePath, locale)}</loc>`,
      alternates,
      "  </url>",
    ].join("\n"));
  });

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...urlEntries,
    "</urlset>",
    "",
  ].join("\n");
}

/** The files of the site that are not made by Vite: a page for every address, and what GitHub Pages and crawlers read. */
function portfolioPages(indexHtml: string, chunks: readonly BuiltChunk[]): Map<string, string> {
  const pages = new Map(pageRoutes.flatMap((routePath) => supportedLocales.map((locale) => [
    `${localizedPath(routePath, locale)}index.html`.slice(1),
    localizedRouteHtml(indexHtml, routePath, locale, routeResourceLinks(chunks, routePath)),
  ] as const)));
  // GitHub Pages serves one 404.html for every language.
  pages.set("404.html", localizedRouteHtml(indexHtml, "/404", "en"));
  pages.set("sitemap.xml", createSitemap());
  pages.set("robots.txt", "User-agent: *\nAllow: /\n\nSitemap: https://amirdonyadide.com/sitemap.xml\n");
  pages.set(".nojekyll", "");
  return pages;
}

function writePortfolioFiles(): Plugin {
  return {
    name: "write-portfolio-files",
    // The development server has no output, and must leave the one of the last build alone.
    apply: "build",
    // Called once Vite's own files are written, and not at all if the build has failed.
    writeBundle({ dir }, bundle) {
      if (!dir) throw new Error("The site is built into a folder.");
      const chunks = Object.values(bundle).flatMap((item): BuiltChunk[] => item.type === "chunk" ? [{
        fileName: item.fileName,
        source: item.facadeModuleId,
        isEntry: item.isEntry,
        imports: item.imports,
        css: [...((item as { viteMetadata?: { importedCss?: Iterable<string> } }).viteMetadata?.importedCss ?? [])],
      }] : []);
      // All pages are made before the first is written: a mistake stops the build with none of them.
      const pages = portfolioPages(readFileSync(resolve(dir, "index.html"), "utf8"), chunks);
      for (const [fileName, content] of pages) {
        mkdirSync(dirname(resolve(dir, fileName)), { recursive: true });
        writeFileSync(resolve(dir, fileName), content);
      }

      // The CVs, the fonts' licence and the link previews are the only files copied as they are; the fonts themselves are
      // written by Vite, under the one address that the page's styles and preloads share. The projects'
      // source imagery stays in the checkout and is never published;
      // src/geometry/published-media.test.ts and the media check after the build guard that.
      mkdirSync(resolve(dir, "assets/fonts"), { recursive: true });
      copyFileSync(resolve("assets/fonts/OFL-Geologica.txt"), resolve(dir, "assets/fonts/OFL-Geologica.txt"));
      // One CV per language, by name. The address the German one used to have goes on answering with the German one of today.
      for (const file of Object.values(cvFiles)) copyFileSync(resolve(file), resolve(dir, file));
      copyFileSync(resolve(cvFiles.de), resolve(dir, formerCvFile));
      copyFileSync(resolve("CNAME"), resolve(dir, "CNAME"));
      // The pictures for shared links, by name: the only raster images there are. The folder is never copied as a whole.
      mkdirSync(resolve(dir, "assets/social"), { recursive: true });
      for (const file of Object.values(socialPreviewFiles)) copyFileSync(resolve(file), resolve(dir, file));
    },
  };
}

function inlineCriticalStyles(): Plugin {
  return {
    name: "inline-critical-styles",
    enforce: "pre",
    transformIndexHtml: {
      // Before Vite reads the page, so that the fonts named in here get the same address as their preloads.
      order: "pre",
      handler(html) {
        const globalStyles = readFileSync(resolve("src/styles/global.css"), "utf8");
        return replaceParts(html, /<\/head>/g, () => `    <style data-critical>${globalStyles}</style>\n  </head>`);
      },
    },
  };
}

export default defineConfig({
  plugins: [inlineCriticalStyles(), react(), writePortfolioFiles()],
  publicDir: false,
  build: {
    target: "es2022",
    cssCodeSplit: true,
    sourcemap: false,
  },
});
