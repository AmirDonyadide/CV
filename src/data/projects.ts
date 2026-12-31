// Every project of the site, in the order in which it is shown. The copy modules hold the texts, by these ids.
// Three questions have three answers: what the homepage shows, what has a page of its own, and what there is.

/** The projects the homepage presents. */
export const homeProjects = ["safe-geocoding", "forecast-sites", "nl2map"] as const;

/** The projects with a case study of their own: those of the homepage, and two more. */
export const caseStudySlugs = [...homeProjects, "se4g", "landslide"] as const;

/** The projects that are shown by one example each, on the Projects page. */
export const compactProjectIds = ["landsat", "layeralterator", "poliyoga", "classifier"] as const;

export const projectIds = [...caseStudySlugs, ...compactProjectIds] as const;
export type ProjectId = (typeof projectIds)[number];
