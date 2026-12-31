// Every project of the site, in the order in which it is shown. The copy modules hold the texts, by these ids.

/** The projects with a case study of their own. The homepage presents these. */
export const flagshipSlugs = ["nl2map", "se4g", "landslide"] as const;

/** The projects that are shown by one example each, on the Projects page. */
export const furtherProjectIds = ["landsat", "layeralterator", "poliyoga", "classifier"] as const;

export const projectIds = [...flagshipSlugs, ...furtherProjectIds] as const;
export type ProjectId = (typeof projectIds)[number];

/** Names are the same in every language. */
export const furtherProjectNames: Record<(typeof furtherProjectIds)[number], string> = {
  landsat: "LandsatToolkit",
  layeralterator: "LayerAlterator",
  poliyoga: "PoliYoga",
  classifier: "Car / Not Car Classifier",
};
