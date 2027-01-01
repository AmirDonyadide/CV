# Spatial Systems Portfolio

Personal CV and portfolio website for Amir Donyadide, positioned as a
Geospatial Data & Software Engineer. The current implementation slice contains
the approved cinematic Hero, navigation, “What I Build” workflow, Selected Work,
the jobs beside a time axis drawn to scale, an education
route, an index of tools and the projects that use them, a Contact section led by the address, a recruiter-first Quick CV,
a page with every project, and flagship project case studies.

## Features

- “From orbit to the bridge”: the Hero is one continuous, scroll-driven SVG scene
  in three parts. A satellite looks at two places on the globe, the place grows
  into a valley whose river cuts the straight line between them, and the route
  takes the bridge. It is a schematic, invented place, runs backwards as it runs
  forwards, and shows its finished picture where nothing should move (reduced
  motion, saved data, very low windows).
- “What I Build” inspects one cell of an invented hillside, always from straight above:
  contour lines and grid come to lie on each other around it, four susceptibility classes
  spread from it, and the view draws back to the whole map, on which any cell can be selected.
  The layers align while the section comes up, and the rest is told while a part of it is held; with reduced motion its three steps
  are chosen with buttons.
- A light and a dark theme for every page, drawing and map: graphite with cyan, and map paper
  with ink and petrol. The switch in every header keeps a visitor's choice; until then the
  page follows the system. The theme is set before the first paint, and a change moves nothing.
- Scroll-driven Selected Work sequence with one illustrated example and a technical
  summary each for the Geocoding Pipeline, FORECAST-sites and NL2MAP. The text of
  the project in view is held beside the stage while scroll plays its illustration.
  In a narrow or very short window the drawings play in the reading flow. The NL2MAP
  preview combines garage removal and outline simplification on one invented lot.
  The case study shows the two operations separately.
- One Projects page at `/projects/`: a list to scan, then all nine projects as one sequence,
  each with a drawing that plays in both scroll directions. Five lead on to their case studies.
  The other four also have step buttons that hold a choice in place until the next scroll,
  and their repository is linked where it is
  public. Selected Work ends with the way there, and its number comes from
  `src/data/projects.ts`. Old links to `#additional-work` lead to that place.
- Dedicated case studies at `/projects/safe-geocoding`, `/projects/forecast-sites`,
  `/projects/nl2map`, `/projects/se4g`, and `/projects/landslide`, with route-specific metadata and direct static-host entry pages.
- Experience beside a time axis drawn to scale, with a line for every year from 2018 to 2027
  and on with the calendar: each job is as long as it lasted, jobs held together stand side by
  side, a ring marks today on the ongoing job, and the degrees they fell into stand next to them. A job is
  headed by the work itself; how the position is classed in employment stands below, smaller.
- Geographic Journey section connecting verified education in Tehran and Milan
  with MSc exchange study in Karlsruhe and Bonn—without campus photography.
- Typography-led Technical Stack grouped into Programming, Geospatial, Data / ML,
  Web, and Engineering, with project-based evidence notes instead of logos.
- Minimal Contact finale with direct email, LinkedIn, GitHub, and CV actions.
- Static, recruiter-first Quick CV at `/cv`, with the current SAFE role, full
  experience timeline, education, core technologies, selected projects, and contact details.
- English, German, and Italian language switcher.
- Shareable localized routes: English at the existing URLs, German under `/de/`,
  and Italian under `/it/`, with language switching that preserves the query, the
  hash and the reader's place. Numbers in figures follow the page language.
- Route-specific titles, descriptions, canonicals, OpenGraph/Twitter metadata,
  `hreflang` alternates, JSON-LD, sitemap, and robots output for every localized page.
- Every address holds its content as plain, localized HTML, made at build time from the
  same texts as the designed page. It is what a reader without JavaScript gets, and what
  a page falls back to, with a reload button, when one of its scripts does not arrive.
- One complete downloadable CV per language (`assets/Amir-Donyadide-CV-EN.pdf`, `-DE`, `-IT`),
  with the same facts in each. Every download offers the one in the page's language
  (`src/data/cv.ts`). The address of the former German-only PDF still answers, with the German CV
  of today. The LaTeX sources are kept outside this repository.
- Locally served Geologica and Manrope webfonts.
- Inline critical global styles, local font preloads, and route-specific chunk
  hints for faster first rendering without third-party requests.
- The Hero's name and actions stand in the HTML itself and are painted before any
  script runs; its scene is drawn with the first render. Later timelines
  initialize only near their sections.
- Twenty illustrated examples include three per case study (the first is the page's hero),
  one for each of the other four projects and the combined NL2MAP preview.
  Each is an original inline-SVG drawing of invented geometry with four named
  steps, a key, and a note on what is invented and what the project verified.
  No screenshot, raster, study stimulus or traced source geometry is published.
- In a case study, a figure is held in view as the page scrolls through its
  four steps. Its buttons scroll to the chosen step. Where a figure does not
  fit the window, and with reduced motion, the buttons work in place.
- A reader keeps their place. A case study and the Projects page reopen where they were left after a
  reload, Back or Forward (the place is kept with the page's own history entry,
  so two visits to one address each have theirs), and every page stays at the
  text or the example being read, at the step it had, when the window crosses a
  breakpoint, a tablet is turned, the motion preference changes or another
  language is chosen. An example keeps the keyboard focus on its controls there.
- The layout follows the text size set in the browser: every breakpoint is given
  in em (1 em is 16 px by default; the px values in this file are those), so
  larger text gets the layout of a narrower window instead of running off its edge.
- Two drawings are moved by hand: a before-and-after figure on the thesis page
  (one invented group of buildings, original and generalized) and the layer
  comparison on the SE4G page. Their divider can be dragged, put somewhere with
  a click or a tap, moved with the keyboard on a slider that says its position,
  or set with buttons.
- Persistent site header on the homepage: transparent over the Hero, then a
  compact bar that hides while reading down and returns on scroll-up or keyboard
  focus, with the current section marked. Section jumps are added to the browser
  history, and Back/Forward or a reload resume at the previous scroll position.
- “Skip intro” jumps past the pinned Hero sequence to the first content section
  and is only offered while there is an intro to skip.
- CV download actions state the file format and language next to the label.
- Every page starts with a link past its header to the main heading, and every
  stop of the Tab key is visible and clear of the header. The menu of the
  narrow header gives the focus back to its button when a language is chosen,
  and hands it on when the header changes its form.
- Text that steps back while another item leads does so in colour, not in
  opacity (`data-lit` and `--lit` in `global.css`), and keeps a contrast of at
  least 4.5:1. The current language, section or step is never shown by colour alone.
- Quick CV prints as one page on A4 or Letter: dark ink, no controls, and links
  with their addresses.
- Semantic headings and static reduced-motion alternatives.

## Files

- `index.html` contains the Vite entry point, SEO metadata, the Hero's first paint, and
  the script that shows the plain page when the app cannot start. The parts between
  `prepaint` and `development` comments are left out where the build does not need them.
- `src/sections/Hero/` contains the navigation, the scene and its timeline.
  `hero.model.ts` is the whole story as a pure function of progress (camera,
  timing, phases), `hero.globe.ts` and `hero.coastlines.ts` draw the globe,
  `hero.valley.ts` holds the land, its relief with hidden lines removed, the
  river, the bridge and the route. `HeroStage.tsx` renders the SVG once;
  `useHeroTimeline.ts` pins the hero and writes only the values that change.
- `src/sections/WhatIBuild/` contains that story. `valley.geometry.ts` is the ground,
  its cells, classes and lines, `valley.camera.ts` the story and its view as a function of one
  value, and `valley.paint.ts` paints a moment of it on a canvas, with a palette for each theme. `useValleyStory.ts`
  reads that value from the scroll position, `ValleyMap.tsx` holds the map's controls.
- `src/sections/SelectedWork/` contains the flagship homepage sequence.
- `src/sections/ProjectCaseStudy/` contains localized, data-driven case-study pages,
  the checked fact each page's results open with (`finding`), their three illustrated
  examples with chapter links, and the scroll tracks that hold them.
- `src/sections/Experience/` contains the localized experience data and the time axis;
  `experience.geometry.ts` holds the months, and a test compares them with the written dates.
- `src/sections/Journey/` contains the localized education data, abstract SVG
  route, and lightweight responsive journey motion.
- `src/sections/Projects/` contains the page with every project. It takes its texts from
  `SelectedWork/selectedWork.copy.ts` and, for the projects without a case study, from
  `src/sections/AdditionalWork/additionalWork.copy.ts`.
- `src/scenes/` contains the illustrated examples. `scenes.registry.ts` lists the
  twenty scene ids, their chapter order and their modules. Each scene has a
  model (`*.model.ts`, a pure function from one progress value in [0, 1] to
  the drawing's attributes, with stops at 0, 1/3, 2/3 and 1), a drawing
  (`*Scene.tsx`) and its text in `copy/`. `useScene.ts` paints a model's frame
  straight to the DOM and `sceneControllers.ts` exposes `setProgress` for each
  mounted scene; `SceneRenderer.tsx` loads each drawing as its own chunk.
  `SceneScrollTrack.tsx` binds the scenes inside it to the scroll position and
  holds them in view; `Reading.tsx` prints what a model measures in its drawing, worded in
  `copy/readings.copy.ts`, and `SceneInspector.tsx` lets a visitor hold a drawing at a choice
  of their own. The dashboard of `forecast/` and the records of `safe/` are invented and
  computed in the page; `nl2map/SplitMapFigure.tsx` is the before-and-after figure
  and `useDividerDrag.ts` the pointer handling it shares with the layer comparison.
- `src/sections/TechnicalStack/` contains the skill index: which project uses which tool.
- `src/sections/Contact/` contains the calm final contact composition.
- `src/sections/QuickCV/` contains the no-animation, recruiter-focused CV route.
- `src/data/` holds what several pages share: `person.ts` the name used in public,
  `contact.ts` the contact links, `cv.ts` the CV of each language, and `projects.ts` the
  inventory of projects.
- `src/components/page-frame/` contains the header and footer of the Projects page and the case studies.
- `src/i18n/routing.ts` owns locale-aware URLs and localized route parsing;
  `formatNumber.ts` prints figure values with the page language's separators, and
  `localization.test.ts` keeps the three languages and the `index.html` mirrors in step.
- `src/seo/` contains shared localized metadata, language alternates, and runtime SEO updates.
  `seo.data.ts` lists every page, `plainPage.ts` writes the plain page of each address,
  `structuredData.ts` its JSON-LD, and `routeHtml.ts` puts them into the built `index.html`
  (a template that lost one of its parts stops the build);
  `socialPreview.ts` names the picture that stands beside a shared link, one per language.
  `scripts/render-social-previews.mjs` draws these three files in `assets/social/` from the
  Hero's own geometry. They are the only raster images of the site and appear in its
  metadata alone; `npm run check` fails on any other;
  `src/components/recovery/` brings the plain page back when a script fails.
- `src/motion/` contains the shared GSAP runtime, deferred activation, and what keeps
  a visitor's place. `sectionRequests.ts` lets a section be asked for before its
  script has arrived: the page goes there once, unless the visitor does something else.
  `scrollTrack.ts` is the tested arithmetic that turns a scroll position into a
  scene's progress, `follower.ts` joins wheel steps into one move, and
  `useHeldBlocks.ts` marks the blocks that fit the window and can be held.
  `watchScroll.ts` tells the scroll-driven blocks when to read the layout again,
  `scrollPageTo.ts` scrolls to a step or a card, and `revealHeldFocus.ts` brings
  a focused control of a held block into view.
  `siteHeaderState.ts` and `scrollMemory.ts` hold the tested header visibility,
  current-section, scroll-restoration, and history rules; `readingAnchor.ts` picks
  the text block that is being read.
  `readingPlace.ts` is the tested description of a reader's place (text block,
  example and its progress, offset) and of the ways back to it; `placeKeeper.ts`
  notes that place once the page has stopped moving, or when the visitor presses
  something, and returns to it after a change of layout or language, and
  `usePagePlace.ts` keeps it in the history entry of a case study or the Projects page.
- `src/geometry/polygon.ts` and `contours.ts` hold the polygon and contour helpers
  the drawings are computed with.
- `docs/visual-assets-audit.md` records the asset inventory, the earlier
  implementation decisions and the retirement of the project imagery.
- `scripts/check-published-media.mjs` runs after every build and fails when the
  output holds any retired project file, a copy of one, a reference to one,
  any other raster image or video, or any document but the CVs. The link previews and the
  CVs are pinned there by their SHA-256: a new CV needs a new entry.
- `src/components/project-visuals/` (two JSON files), `scripts/data/` and
  `scripts/prepare-project-visuals.cjs` are retained source-derived material from
  the earlier project visuals. Nothing imports them and nothing publishes them.
- `src/styles/global.css` contains shared tokens, fonts, and accessibility rules. Every colour has a
  name there with a value in each theme; a drawing with materials of its own keeps its palette in
  its own stylesheet (`HeroStage.module.css`, `Scene.module.css`), and no other rule holds a colour.
- `src/theme/` contains the theme: `theme.ts` keeps and applies it, `ThemeSwitch.tsx` is the switch in
  the headers, and `useTheme.ts` tells it to a canvas. The first lines of `index.html` set it before
  anything is painted.
- `src/components/parts/` sets "A · B" so that no line begins or ends with the dot.
- `src/components/a11y/` contains the skip link and the note on links that open a
  new tab; `src/i18n/accessibility.test.ts` keeps names, contrast and those notes.
- `assets/` contains local webfonts and the three downloadable CVs, which are published,
  and `assets/projects/evidence/`, the projects' original source imagery, which is
  kept for provenance (see its `SOURCES.md`) and is not part of the site.

## Run Locally

Install dependencies and start Vite:

```bash
npm install
npm run dev
```

Quality checks:

```bash
npm run check
```

`npm run check` runs the TypeScript-aware lint gate, the geometry, scene, navigation and localization tests, type-check, the production build, and the media check on the built output (`npm run check:media`).
Run the mathematical geometry tests, the navigation-state tests and the localization tests separately with `npm test` (Node.js 24+, matching CI).

## Deploy With GitHub Pages

The workflow in `.github/workflows/pages.yml` installs the locked dependencies,
runs the complete quality gate, builds the static route matrix, uploads `dist/`,
and deploys it through the official GitHub Pages actions. The artifact includes
the custom-domain `CNAME`, `.nojekyll`, local fonts, and the downloadable CVs.

In GitHub, enable Pages with:

Settings → Pages → Build and deployment → Source: GitHub Actions

Pushing `main` or starting the workflow manually deploys only after linting,
type-checking, and the production build pass. Deep routes are emitted as static
`index.html` files, and unknown paths are handled by the generated `404.html`.

## Current Scope

The approved Hero/navigation, “What I Build,” Selected Work, Experience, Journey,
Technical Stack, Contact, Quick CV, the Projects page, and three flagship
case-study pages are implemented in React.
