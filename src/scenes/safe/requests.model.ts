import { leg, round, span, type NodeFrame, type SceneModel } from "../progress.ts";
import { forms, requests, sharedRequest, sourceRows } from "./requests.data.ts";

// Three columns: the records, their search forms and the requests that are planned. The lines between them are
// the links that are kept: they run both ways, and one request can be followed back to every record behind it.

export interface Place { x: number; y: number; width: number; height: number }
/** Places in percent of the drawing. */
const TOP = 17;
const BOTTOM = 98;
const column = (count: number, x: number, width: number, height: number): Place[] => {
  const pitch = (BOTTOM - TOP) / count;
  return Array.from({ length: count }, (_, index) => ({ x, y: round(TOP + pitch * index + (pitch - height) / 2), width, height }));
};

export const rowPlaces = column(sourceRows.length, 0, 27, 15.2);
export const formPlaces = column(forms.length, 36.5, 27, 9.6);
export const requestPlaces = column(requests.length, 73, 27, 19);

const middle = ({ y, height }: Place) => y + height / 2;
/** A line that leaves one column level and comes into the next one level. */
const linkPath = (from: Place, to: Place) => {
  const [x1, y1, x2, y2] = [from.x + from.width, middle(from), to.x, middle(to)];
  const bend = (x2 - x1) / 2;
  return `M${round(x1)} ${round(y1)}C${round(x1 + bend)} ${round(y1)} ${round(x2 - bend)} ${round(y2)} ${round(x2)} ${round(y2)}`;
};

export const requestOf = (form: string) => requests.find((request) => request.forms.includes(form)) as (typeof requests)[number];
export const links = forms.map((form, index) => ({
  form: form.id,
  request: requestOf(form.id).id,
  toForm: linkPath(rowPlaces[sourceRows.findIndex((row) => row.id === form.row)], formPlaces[index]),
  toRequest: linkPath(formPlaces[index], requestPlaces[requests.findIndex((request) => request.id === requestOf(form.id).id)]),
}));

const mark = (is: boolean) => (is ? "yes" : "no");

/** Stops: the records, their forms, the distinct requests, one request followed back. `byHand` follows another one. */
export const requestsModel = (byHand: string | null = null): SceneModel => (progress) => {
  const at = byHand === null ? progress : 1;
  const spread = leg(at, 0);
  const share = leg(at, 1);
  const traced = byHand ?? (at >= 0.84 ? sharedRequest.id : null);
  const request = requests.find((item) => item.id === traced);
  const frame: Record<string, NodeFrame> = {
    "links-forms": { opacity: spread },
    "links-requests": { opacity: share },
    "head-forms": { opacity: spread },
    "head-requests": { opacity: share },
  };
  sourceRows.forEach((row) => {
    frame[`row-${row.id}`] = { "data-traced": mark(request?.rows.includes(row.id) ?? false) };
  });
  forms.forEach((form, index) => {
    const isTraced = request?.forms.includes(form.id) ?? false;
    frame[`form-${form.id}`] = { opacity: span(at, 0.05 + index * 0.02, 0.13 + index * 0.02), "data-traced": mark(isTraced) };
    frame[`link-${form.id}`] = { "data-traced": mark(isTraced) };
  });
  requests.forEach((item, index) => {
    frame[`request-${item.id}`] = { opacity: span(at, 0.4 + index * 0.04, 0.48 + index * 0.04), "data-traced": mark(item.id === traced) };
  });
  return frame;
};
