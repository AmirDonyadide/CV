import { linkedCopy } from "../copy/forecast.copy";
import type { SceneProps } from "../scene.types";
import { Dashboard } from "./Dashboard";
import { linkedWalk } from "./dashboard.model";

/** FORECAST-sites, first: one selection read by a map, a chart and a value. */
export default function LinkedViewsScene(props: SceneProps) {
  return <Dashboard {...props} id="forecast-linked" copy={linkedCopy} walk={linkedWalk} controls={["site", "year"]} />;
}
