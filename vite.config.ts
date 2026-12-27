import { copyFileSync, cpSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";
import { localeOpenGraphTags, localizedPath, supportedLocales } from "./src/i18n/routing.ts";
import { caseStudyChapters, sceneModules } from "./src/scenes/scenes.registry.ts";
import type { Locale } from "./src/sections/Hero/hero.types.ts";
import {
  absoluteLocalizedUrl,
  languageAlternates,
  seoContent,
  seoPageForRoute,
  robotsForRoute,
  structuredDataForRoute,
} from "./src/seo/seo.data.ts";

const pageRoutes = [
  "/",
  "/cv",
  "/projects/nl2map",
  "/projects/se4g",
  "/projects/landslide",
] as const;

function escapeAttribute(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function localizedRouteHtml(
  indexHtml: string,
  routePath: string,
  locale: Locale,
  routeResources = "",
): string {
  const metadata = seoPageForRoute(locale, routePath);
  const canonical = absoluteLocalizedUrl(routePath, locale);
  const alternates = languageAlternates(routePath)
    .map(({ href, hrefLang }) => `    <link rel="alternate" hreflang="${hrefLang}" href="${href}" />`)
    .join("\n");
  const openGraphAlternates = supportedLocales
    .filter((item) => item !== locale)
    .map((item) => `    <meta property="og:locale:alternate" content="${localeOpenGraphTags[item]}" />`)
    .join("\n");
  const localizedQuickCv = localizedPath("/cv", locale);
  const localeCopy = seoContent[locale];

  return indexHtml
    .replace("</head>", `${routeResources}  </head>`)
    .replace(/<html\s+lang="[^"]*">/, `<html lang="${locale}">`)
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeAttribute(metadata.title)}</title>`)
    .replace(
      /<meta\s+name="description"\s+content="[\s\S]*?"\s*\/>/,
      `<meta name="description" content="${escapeAttribute(metadata.description)}" />`,
    )
    .replace(
      /<meta\s+name="robots"\s+content="[\s\S]*?"\s*\/>/,
      `<meta name="robots" content="${robotsForRoute(routePath)}" />`,
    )
    .replace(
      /<meta\s+property="og:title"\s+content="[\s\S]*?"\s*\/>/,
      `<meta property="og:title" content="${escapeAttribute(metadata.title)}" />`,
    )
    .replace(
      /<meta\s+property="og:description"\s+content="[\s\S]*?"\s*\/>/,
      `<meta property="og:description" content="${escapeAttribute(metadata.description)}" />`,
    )
    .replace(
      /<meta\s+property="og:url"\s+content="[\s\S]*?"\s*\/>/,
      `<meta property="og:url" content="${canonical}" />`,
    )
    .replace(/\s*<meta\s+property="og:locale(?::alternate)?"\s+content="[\s\S]*?"\s*\/>/g, "")
    .replace(
      /(<meta\s+property="og:url"\s+content="[\s\S]*?"\s*\/>)/,
      `$1\n    <meta property="og:locale" content="${localeOpenGraphTags[locale]}" />\n${openGraphAlternates}`,
    )
    .replace(
      /<meta\s+name="twitter:title"\s+content="[\s\S]*?"\s*\/>/,
      `<meta name="twitter:title" content="${escapeAttribute(metadata.title)}" />`,
    )
    .replace(
      /<meta\s+name="twitter:description"\s+content="[\s\S]*?"\s*\/>/,
      `<meta name="twitter:description" content="${escapeAttribute(metadata.description)}" />`,
    )
    .replace(/\s*<link\s+rel="alternate"\s+hreflang="[^"]+"\s+href="[^"]+"\s*\/>/g, "")
    .replace(
      /<link\s+rel="canonical"\s+href="[\s\S]*?"\s*\/>/,
      `${alternates}\n    <link rel="canonical" href="${canonical}" />`,
    )
    .replace(
      /<script\s+id="structured-data"\s+type="application\/ld\+json">[\s\S]*?<\/script>/,
      `<script id="structured-data" type="application/ld+json">${JSON.stringify(structuredDataForRoute(locale, routePath))}</script>`,
    )
    .replace(
      /(<p\s+data-noscript-role[^>]*>)[\s\S]*?(<\/p>)/,
      `$1${escapeAttribute(localeCopy.role)}$2`,
    )
    .replace(
      /(<p\s+data-noscript-tagline[^>]*>)[\s\S]*?(<\/p>)/,
      `$1${escapeAttribute(localeCopy.tagline)}$2`,
    )
    .replace(
      /(<a\s+data-noscript-download[^>]*>)[\s\S]*?(<\/a>)/,
      `$1${escapeAttribute(localeCopy.downloadCv)}$2`,
    )
    .replace(
      /(<a\s+data-noscript-quick-cv\s+href=")[^"]*("[^>]*>)[\s\S]*?(<\/a>)/,
      `$1${localizedQuickCv}$2${escapeAttribute(localeCopy.quickCvLabel)}$3`,
    );
}

// GitHub Pages serves one 404.html for every language, so its no-JavaScript
// fallback names the missing page and the ways back in all three.
function multilingualNotFoundHtml(notFoundHtml: string): string {
  const lines = supportedLocales.map((locale) => {
    const localeCopy = seoContent[locale];
    const links = [
      [localizedPath("/", locale), "Portfolio"],
      [localizedPath("/cv", locale), localeCopy.quickCvLabel],
    ].map(([href, label]) => `<a href="${href}" style="color:#45bfe6">${escapeAttribute(label)}</a>`);
    return `        <p lang="${locale}">${escapeAttribute(localeCopy.notFound.entityName)} · ${links.join(" · ")}</p>`;
  });

  return notFoundHtml.replace(
    /(<noscript>[\s\S]*?<\/h1>)[\s\S]*?(\s*<\/main>\s*<\/noscript>)/,
    `$1\n${lines.join("\n")}$2`,
  );
}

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
  if (/^\/cv\/?$/.test(routePath)) return ["src/sections/QuickCV/QuickCV.tsx"];
  const slug = routePath.split("/").pop() as keyof typeof caseStudyChapters;
  // A case study opens on its first chapter's illustration, so that drawing is fetched with the page.
  const hero = caseStudyChapters[slug]?.[0];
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

function outputFileForRoute(routePath: string, locale: Locale): string {
  const localized = localizedPath(routePath, locale);
  if (localized === "/") return resolve("dist/index.html");
  const routeDirectory = resolve("dist", localized.replace(/^\/+|\/+$/g, ""));
  mkdirSync(routeDirectory, { recursive: true });
  return resolve(routeDirectory, "index.html");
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

function copyPortfolioFiles(): Plugin {
  let chunks: BuiltChunk[] = [];
  return {
    name: "copy-portfolio-files",
    generateBundle(_options, bundle) {
      chunks = Object.values(bundle).flatMap((item) => item.type === "chunk" ? [{
        fileName: item.fileName,
        source: item.facadeModuleId,
        isEntry: item.isEntry,
        imports: item.imports,
        css: [...((item as { viteMetadata?: { importedCss?: Iterable<string> } }).viteMetadata?.importedCss ?? [])],
      }] : []);
    },
    closeBundle() {
      const outputAssets = resolve("dist/assets");
      mkdirSync(outputAssets, { recursive: true });
      // Fonts and the CV are the only files copied as they are. The projects'
      // source imagery stays in the checkout and is never published;
      // src/geometry/published-media.test.ts and the media check after the build guard that.
      cpSync(resolve("assets/fonts"), resolve(outputAssets, "fonts"), { recursive: true });
      copyFileSync(
        resolve("assets/amirhossein-donyadidegan-cv.pdf"),
        resolve(outputAssets, "amirhossein-donyadidegan-cv.pdf"),
      );
      copyFileSync(resolve("CNAME"), resolve("dist/CNAME"));
      writeFileSync(resolve("dist/.nojekyll"), "");

      const fontPreloads = [
        '<link rel="preload" href="/assets/fonts/manrope-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin />',
        '<link rel="preload" href="/assets/fonts/geologica-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin />',
      ].join("\n    ");
      const indexHtml = readFileSync(resolve("dist/index.html"), "utf8")
        .replace("</head>", `    ${fontPreloads}\n  </head>`);
      pageRoutes.forEach((routePath) => {
        const routeResources = routeResourceLinks(chunks, routePath);
        supportedLocales.forEach((locale) => {
          writeFileSync(
            outputFileForRoute(routePath, locale),
            localizedRouteHtml(indexHtml, routePath, locale, routeResources),
          );
        });
      });

      const notFoundHtml = multilingualNotFoundHtml(localizedRouteHtml(
        indexHtml,
        "/404",
        "en",
        routeResourceLinks(chunks, "/"),
      ));
      writeFileSync(resolve("dist/404.html"), notFoundHtml);
      writeFileSync(resolve("dist/sitemap.xml"), createSitemap());
      writeFileSync(
        resolve("dist/robots.txt"),
        `User-agent: *\nAllow: /\n\nSitemap: https://amirdonyadide.com/sitemap.xml\n`,
      );
    },
  };
}

function inlineCriticalStyles(): Plugin {
  return {
    name: "inline-critical-styles",
    enforce: "pre",
    transformIndexHtml(html) {
      const globalStyles = readFileSync(resolve("src/styles/global.css"), "utf8");
      return html.replace("</head>", `    <style data-critical>${globalStyles}</style>\n  </head>`);
    },
  };
}

export default defineConfig({
  plugins: [inlineCriticalStyles(), react(), copyPortfolioFiles()],
  publicDir: false,
  build: {
    target: "es2022",
    cssCodeSplit: true,
    sourcemap: false,
  },
});
