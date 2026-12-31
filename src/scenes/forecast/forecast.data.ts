// The invented data behind the FORECAST-sites examples: five made-up plants, three products, five years and two
// output data sets, A and B. Nothing here is a result of the FORECAST model or of KIT. `null` means that
// no value was reported, and 0 is a value like any other.

export const years = [2025, 2030, 2035, 2040, 2045] as const;
export type Year = (typeof years)[number];
export const products = ["ammonia", "methanol", "hvc"] as const;
export type Product = (typeof products)[number];
export const metrics = ["demand", "cost", "investment"] as const;
export type Metric = (typeof metrics)[number];
export type DataSet = "A" | "B";

/** The plants, with their place on the drawn map (300 x 270 units). The names are invented. */
export const sites = [
  { id: "erlenwerk", name: "Erlenwerk", at: [74, 78] },
  { id: "lindenwerk", name: "Lindenwerk", at: [176, 122] },
  { id: "birkenwerk", name: "Birkenwerk", at: [92, 178] },
  { id: "eschenwerk", name: "Eschenwerk", at: [236, 66] },
  { id: "ulmenwerk", name: "Ulmenwerk", at: [226, 206] },
] as const;
export type SiteId = (typeof sites)[number]["id"];
export const siteName = (id: SiteId) => sites.find((site) => site.id === id)?.name ?? id;

/** One value a year. */
export type Series = readonly [number | null, number | null, number | null, number | null, number | null];
/** The series by product and plant. A plant that does not make a product has none. */
type Table = Readonly<Record<Product, Partial<Readonly<Record<SiteId, Series>>>>>;
export type Outputs = Readonly<Record<Metric, Readonly<Record<DataSet, Table>>>>;

export const outputs: Outputs = {
  // Energy demand in TWh a year.
  demand: {
    A: {
      ammonia: { erlenwerk: [1.4, 1.4, 1.5, 1.5, 1.6], lindenwerk: [2.1, 2.2, 2.4, 2.5, 2.6], ulmenwerk: [0.9, 0.9, 1, 1, 1] },
      methanol: { erlenwerk: [0.6, 0.6, 0.7, 0.7, 0.8], birkenwerk: [0, 0, 0.5, 0.8, 0.9], eschenwerk: [0.8, null, 0.9, 1, 1] },
      hvc: { lindenwerk: [3.2, 3.2, 3.3, 3.4, 3.4], eschenwerk: [2.7, 2.8, 2.8, 2.9, 3] },
    },
    B: {
      ammonia: { erlenwerk: [1.4, 1.6, 1.9, 2, 2.1], lindenwerk: [2.1, 2.5, 3, 3.3, 3.4], ulmenwerk: [0.9, 1.1, 1.2, 1.3, 1.3] },
      methanol: { erlenwerk: [0.6, 0.7, 0.9, 1, 1.1], birkenwerk: [0, 0.4, 0.9, 1.2, 1.3], eschenwerk: [0.8, null, 1.2, 1.3, 1.4] },
      hvc: { lindenwerk: [3.2, 3.5, 4.1, 4.4, 4.6], eschenwerk: [2.7, 3, 3.6, 3.9, 4] },
    },
  },
  // Production cost in euros a tonne.
  cost: {
    A: {
      ammonia: { erlenwerk: [550, 590, 630, 645, 650], lindenwerk: [540, 580, 620, 640, 650], ulmenwerk: [570, 600, 640, 660, 670] },
      methanol: { erlenwerk: [480, 510, 560, 580, 590], birkenwerk: [null, null, 610, 600, 590], eschenwerk: [470, null, 540, 560, 570] },
      hvc: { lindenwerk: [880, 910, 960, 980, 990], eschenwerk: [900, 930, 970, 1000, 1010] },
    },
    B: {
      ammonia: { erlenwerk: [550, 610, 600, 580, 570], lindenwerk: [540, 600, 589, 570, 560], ulmenwerk: [570, 620, 615, 600, 590] },
      methanol: { erlenwerk: [480, 540, 570, 560, 550], birkenwerk: [null, 640, 600, 570, 560], eschenwerk: [470, null, 560, 550, 545] },
      hvc: { lindenwerk: [880, 940, 1010, 990, 970], eschenwerk: [900, 960, null, 1010, 1000] },
    },
  },
  // Investment in million euros a year.
  investment: {
    A: {
      ammonia: { erlenwerk: [0, 10, 5, 0, 5], lindenwerk: [0, 20, 0, 12, 0], ulmenwerk: [0, 5, 5, 0, 0] },
      methanol: { erlenwerk: [0, 5, 10, 0, 5], birkenwerk: [15, 40, 30, 5, 5], eschenwerk: [5, null, 10, 5, 0] },
      hvc: { lindenwerk: [10, 15, 20, 10, 10], eschenwerk: [5, 15, 10, 10, 5] },
    },
    B: {
      ammonia: { erlenwerk: [0, 30, 40, 15, 5], lindenwerk: [0, 30, 45, 10, 0], ulmenwerk: [0, 20, 25, 10, 5] },
      methanol: { erlenwerk: [0, 20, 30, 10, 5], birkenwerk: [20, 60, 45, 10, 5], eschenwerk: [5, null, 35, 15, 5] },
      hvc: { lindenwerk: [10, 40, 80, 35, 20], eschenwerk: [5, 35, null, 30, 15] },
    },
  },
};

/** What the visitor, or the scroll position, has chosen. Every part of the dashboard reads this one object. */
export interface Selection {
  metric: Metric;
  product: Product;
  site: SiteId;
  year: Year;
  /** B is shown beside A, and the difference with it. */
  compare: boolean;
  /** One plant, or all plants that make the product. */
  scope: "site" | "product";
}

export const makersOf = (product: Product, data: Outputs = outputs): SiteId[] => sites.map((site) => site.id).filter((id) => data.demand.A[product][id] !== undefined);

/** The values of a selection over the years: those of one plant, or null where the plant does not make the product. */
export const siteSeries = (data: Outputs, { metric, product, site }: Pick<Selection, "metric" | "product" | "site">, set: DataSet): Series | null => data[metric][set][product][site] ?? null;

/** A cost per tonne of several plants has no sum. Energy and money do. */
export const addsUp = (metric: Metric) => metric !== "cost";

export interface Total { value: number | null; reported: number; makers: number }
/** The sum over the plants that make a product, with the number of plants that reported a value. A missing value is not counted as zero. */
export function productTotal(data: Outputs, metric: Metric, product: Product, year: Year, set: DataSet): Total {
  const values = makersOf(product, data).map((site) => data[metric][set][product][site]?.[years.indexOf(year)] ?? null);
  const reported = values.filter((value): value is number => value !== null);
  return { value: reported.length === 0 ? null : Math.round(reported.reduce((sum, value) => sum + value, 0) * 100) / 100, reported: reported.length, makers: values.length };
}

export interface Difference { absolute: number; /** Null where A is zero: a percentage change from a baseline of zero is undefined. */ relative: number | null }
/** B against A. Null where one of the two has no value: then there is nothing to compare. */
export function differenceOf(a: number | null, b: number | null): Difference | null {
  if (a === null || b === null) return null;
  const absolute = Math.round((b - a) * 1000) / 1000;
  return { absolute, relative: a === 0 ? null : absolute / a };
}
