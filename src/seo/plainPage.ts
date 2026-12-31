import { contactDetails } from "../data/contact.ts";
import { cvHref } from "../data/cv.ts";
import { personName } from "../data/person.ts";
import { projectIds } from "../data/projects.ts";
import { localeLanguageTags, localizedHref, supportedLocales } from "../i18n/routing.ts";
import { caseStudyChapters } from "../scenes/scenes.registry.ts";
import { sceneTitles, sceneUiCopy } from "../scenes/scenes.titles.ts";
import { additionalWorkCopy } from "../sections/AdditionalWork/additionalWork.copy.ts";
import { contactCopy } from "../sections/Contact/contact.copy.ts";
import { experienceCopy } from "../sections/Experience/experience.copy.ts";
import type { ExperienceRole } from "../sections/Experience/experience.types.ts";
import { heroCopy } from "../sections/Hero/hero.copy.ts";
import type { Locale } from "../sections/Hero/hero.types.ts";
import { journeyCopy } from "../sections/Journey/journey.copy.ts";
import { caseStudyUiCopy, projectCaseStudies } from "../sections/ProjectCaseStudy/projectCaseStudy.copy.ts";
import type { CaseStudyFinding } from "../sections/ProjectCaseStudy/projectCaseStudy.types.ts";
import { projectsCopy } from "../sections/Projects/projects.copy.ts";
import { quickCvCopy } from "../sections/QuickCV/quickCv.copy.ts";
import { homepageProjects, selectedWorkCopy } from "../sections/SelectedWork/selectedWork.copy.ts";
import type { ProjectSlug } from "../sections/SelectedWork/selectedWork.types.ts";
import { technicalStackCopy } from "../sections/TechnicalStack/technicalStack.copy.ts";
import { whatIBuildCopy } from "../sections/WhatIBuild/whatIBuild.copy.ts";
import { recoveryCopy } from "./recovery.copy.ts";
import { projectSlugFromRoute, seoContent } from "./seo.data.ts";
import { replaceParts } from "./template.ts";

// The plain page: what an address says before any script has run, as HTML. The build writes it into
// #root, from the texts the designed page is made of. It is read where scripts do not run, React
// replaces it with the designed page, and it comes back if a script fails (see PageBoundary.tsx).
// Only the build and the tests import this file, so none of it weighs on the scripts.

const text = (value: string) => value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
const link = (href: string, label: string, attributes = "") => `<a href="${text(href)}"${attributes}>${text(label)}</a>`;
const paragraphs = (values: readonly string[]) => values.map((value) => `<p>${text(value)}</p>`).join("");
const list = (items: readonly string[], tag: "ul" | "ol" = "ul") => `<${tag}>${items.map((item) => `<li>${item}</li>`).join("")}</${tag}>`;
const section = (heading: string, content: string, id?: string) => `<section${id ? ` id="${id}"` : ""}><h2>${text(heading)}</h2>${content}</section>`;
const cvLink = (locale: Locale) => link(cvHref(locale), seoContent[locale].downloadCv);

/** The way to the other pages, and to this page in the other languages. */
function navigation(locale: Locale, routePath: string): string {
  const [ui, hero] = [caseStudyUiCopy[locale], heroCopy[locale]];
  const pages = [
    ...(routePath === "/" ? [] : [link(localizedHref("/", locale), quickCvCopy[locale].storyMode)]),
    ...(routePath === "/projects" ? [] : [link(localizedHref("/projects", locale), ui.allWork)]),
    ...(routePath === "/cv" ? [] : [link(localizedHref("/cv", locale), hero.quickCv)]),
    link(localizedHref("/#contact", locale), hero.contact),
  ];
  const languages = supportedLocales.filter((item) => item !== locale)
    .map((item) => link(localizedHref(routePath, item), item.toUpperCase(), ` hreflang="${localeLanguageTags[item]}" lang="${localeLanguageTags[item]}"`));
  return `<nav>${[...pages, ...languages].join(" ")}</nav>`;
}

const role = (locale: Locale, { date, role: title, employment, organization, location }: ExperienceRole, detail: readonly string[]) =>
  `<h3>${text(title)}</h3><p>${text([organization, employment && `${experienceCopy[locale].employedAs} ${employment}`, location, date].filter(Boolean).join(" · "))}</p>${paragraphs(detail)}`;

const education = (locale: Locale) => list([
  ...[...journeyCopy[locale].degrees].reverse().map((degree) => `<strong>${text(degree.title)}</strong><br>${text(`${degree.institution} · ${degree.date}`)}<br>${text(`${journeyCopy[locale].thesisLabel}: ${degree.thesis}`)}`),
  ...journeyCopy[locale].exchanges.map((exchange) => `<strong>${text(exchange.institution)}</strong><br>${text(`${exchange.description} · ${exchange.date}`)}`),
]);
const skills = (locale: Locale) => list(technicalStackCopy[locale].groups.map((group) => `<strong>${text(group.title)}</strong>: ${text(group.skills.join(", "))}`));
/** The homepage's index: every tool with the projects that use it. */
const skillIndex = (locale: Locale) => technicalStackCopy[locale].groups.map((group) => (
  `<h3>${text(group.title)}</h3>${list(group.lines.map(({ tools, usedIn }) => text(`${tools.join(", ")}${usedIn.length > 0 ? `: ${usedIn.join(", ")}` : ""}`)))}`
)).join("");
// The phone number stands on the designed Quick CV only, by the owner's choice: any crawler can read this text.
const contact = (locale: Locale) => list([
  link(contactDetails.email.href, contactDetails.email.display),
  link(contactDetails.linkedIn.href, contactCopy[locale].linkedIn),
  link(contactDetails.github.href, contactCopy[locale].github),
  cvLink(locale),
]);
const introduction = (locale: Locale) => `<h1>${personName}</h1><p>${text(heroCopy[locale].role)}</p><p>${text(heroCopy[locale].tagline)}</p>`;

/** From the homepage's projects on to all of them. Links to the section that used to follow there lead to this place. */
const allProjects = (locale: Locale) => {
  const copy = selectedWorkCopy[locale];
  return `<p id="additional-work"><strong>${link(localizedHref("/projects", locale), copy.allProjects.replace("{count}", String(projectIds.length)))}</strong></p>`;
};

/** The homepage. Its sections carry the ids that the page's own links and other sites point at. */
function home(locale: Locale): string {
  const [build, work, experience] = [whatIBuildCopy[locale], selectedWorkCopy[locale], experienceCopy[locale]];
  return introduction(locale)
    + section(build.heading, `<p>${text(build.question)}</p><p>${text(build.supporting)}</p>${list(build.stages.map(({ name, detail }) => `<strong>${text(name)}</strong>: ${text(detail)}`), "ol")}`, "work")
    + section(work.heading, homepageProjects(locale).map((project) => (
      `<h3>${link(localizedHref(`/projects/${project.slug}`, locale), `${project.shortTitle}: ${project.title}`)}</h3><p>${text(project.context)}</p><p>${text(project.summary)}</p><p>${text(project.finding)}</p><p>${text(`${work.fields.role}: ${project.role}`)}</p>`
    )).join("") + allProjects(locale), "projects")
    + section(experience.heading, experience.roles.map((item) => role(locale, item, item.responsibilities)).join(""), "experience")
    + section(journeyCopy[locale].heading, education(locale), "journey")
    + section(technicalStackCopy[locale].heading, `<p>${text(technicalStackCopy[locale].intro)}</p>${skillIndex(locale)}`, "technical-stack")
    + section(contactCopy[locale].heading, `<p>${text(contactCopy[locale].invitation)}</p>${contact(locale)}`, "contact");
}

/** Every project. Each stands under the id by which the designed page leads to it. */
function projectIndex(locale: Locale): string {
  const [work, further] = [selectedWorkCopy[locale], additionalWorkCopy[locale]];
  return `<h1>${text(projectsCopy[locale].heading)}</h1><p>${text(projectsCopy[locale].introduction)}</p>`
    + work.projects.map((project) => section(
      `${project.shortTitle}: ${project.title}`,
      `<p>${text(project.context)}</p><p>${text(project.summary)}</p><p>${text(project.technologies.join(", "))}</p><p>${[link(localizedHref(`/projects/${project.slug}`, locale), work.caseStudyCta), ...project.evidenceLinks.map(({ href, label }) => link(href, label))].join(" · ")}</p>`,
      project.slug,
    )).join("")
    + further.projects.map((project) => section(
      project.title,
      `<p>${text(project.type)}</p><p>${text(project.description)}</p><p>${text(project.technologies.join(", "))}</p><p>${project.href ? link(project.href, further.openProject) : text(project.context ?? "")}</p>`,
      project.id,
    )).join("");
}

/** What the results open with, its counts written out. */
const finding = ({ statement, question, counts, split, note }: CaseStudyFinding) => `<p><strong>${text(statement)}</strong></p>`
  + (question ? `<blockquote lang="en">${text(question)}</blockquote>` : "")
  + (counts ?? split ? list((counts ?? split ?? []).map(({ label, value }) => text(`${label}: ${value}`))) : "")
  + `<p>${text(note)}</p>`;

function caseStudy(locale: Locale, slug: ProjectSlug): string {
  const [ui, project, { illustrative }] = [caseStudyUiCopy[locale], projectCaseStudies[locale][slug], sceneUiCopy[locale]];
  // The page opens on this drawing. Here it stands in words, under the same tag.
  const example = sceneTitles[locale][caseStudyChapters[slug][0]];
  const ofExample = (heading: string) => (project.demonstration ? `${heading} (${illustrative})` : heading);
  return `<h1>${text(project.title)}</h1><p>${text(project.context)}</p><p>${text(project.summary)}</p>`
    + `<p><strong>${text(`${illustrative}: ${example.title}`)}</strong></p><p>${text(example.summary)}</p>`
    + section(ofExample(ui.results), finding(project.finding) + list(project.outputs.map(text)))
    + section(ui.problem, paragraphs(project.problem))
    + section(ui.contribution, paragraphs(project.contribution))
    + section(project.technologiesLabel ?? ui.technology, `<p>${text(project.technologies.join(", "))}</p>`)
    + section(ofExample(ui.method), list(project.method.map(({ title, detail }) => `<strong>${text(title)}</strong>: ${text(detail)}`), "ol"))
    + (project.links.length > 0 ? section(ui.projectLinks, list(project.links.map(({ href, label }) => link(href, label))) + (project.linksNote ? `<p>${text(project.linksNote)}</p>` : "")) : "")
    + `<p>${text(ui.nextProject)}: ${link(localizedHref(`/projects/${project.nextSlug}`, locale), projectCaseStudies[locale][project.nextSlug].title)}</p>`;
}

function quickCv(locale: Locale): string {
  const [ui, { roles }] = [quickCvCopy[locale], experienceCopy[locale]];
  return introduction(locale)
    + section(ui.contact, contact(locale))
    + section(ui.currentExperience, roles.map((item) => role(locale, item, item.current ? item.responsibilities.slice(0, 1) : [])).join(""))
    + section(ui.education, education(locale))
    + section(ui.coreTechnologies, skills(locale))
    + section(ui.selectedProjects, list(homepageProjects(locale).map((project) => `${link(localizedHref(`/projects/${project.slug}`, locale), `${project.shortTitle}: ${project.title}`)}<br>${text(project.context)}`)));
}

/** GitHub Pages serves one 404.html for every language, so the missing page is named in all three. */
function notFound(): string {
  return `<h1>404</h1>${supportedLocales.map((locale) => (
    `<p lang="${localeLanguageTags[locale]}">${text(seoContent[locale].notFound.entityName)}: ${link(localizedHref("/", locale), quickCvCopy[locale].storyMode)} · ${link(localizedHref("/cv", locale), seoContent[locale].quickCvLabel)}</p>`
  )).join("")}`;
}

function contentFor(locale: Locale, routePath: string | null): string {
  if (routePath === null) return notFound();
  if (routePath === "/") return home(locale);
  if (routePath === "/cv") return quickCv(locale);
  if (routePath === "/projects") return projectIndex(locale);
  const slug = projectSlugFromRoute(routePath);
  if (slug) return caseStudy(locale, slug);
  throw new Error(`${routePath} has no plain page yet.`);
}

/** The plain page of a route. `null` stands for the missing page. */
export function plainPage(locale: Locale, routePath: string | null): string {
  const content = contentFor(locale, routePath);
  const { message, reload } = recoveryCopy[locale];
  // The two texts are for a visitor whose browser does not get the page's script: index.html makes a note of them.
  return `<div class="plain" data-from-html data-message="${text(message)}" data-reload="${text(reload)}" lang="${localeLanguageTags[locale]}"${routePath === null ? " data-every-language" : ""}>`
    + `${routePath === null ? "" : `<header>${navigation(locale, routePath)}</header>`}<main>${content}</main></div>`;
}

/** The first screen in index.html is written in English: here it takes the page's language. */
export function localizedPrepaint(html: string, locale: Locale): string {
  const copy = heroCopy[locale];
  const upper = (label: string) => label.toLocaleUpperCase(locale);
  const labels: Record<string, string> = {
    work: upper(copy.work), experience: upper(copy.experience), education: upper(copy.journey), skills: upper(copy.stack), contact: upper(copy.contact),
    skip: copy.skipIntro, quickCv: upper(copy.quickCv), role: copy.role, tagline: copy.tagline, explore: copy.exploreWork,
    download: copy.downloadCv, downloadDetail: contactCopy[locale].downloadDetail, phase: copy.phases[0],
  };
  const page = replaceParts(
    replaceParts(html, /class="hero-prepaint-active-language" data-prepaint-language="en"/g, () => 'data-prepaint-language="en"'),
    new RegExp(`data-prepaint-language="${locale}"`, "g"),
    () => `class="hero-prepaint-active-language" data-prepaint-language="${locale}"`,
  );
  return Object.entries(labels).reduce(
    (labelled, [key, label]) => replaceParts(labelled, new RegExp(`(data-prepaint-key="${key}">)[^<]*`, "g"), (_, start) => `${start}${text(label)}`),
    page,
  );
}
