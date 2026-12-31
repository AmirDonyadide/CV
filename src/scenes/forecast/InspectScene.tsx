import { inspectCopy } from "../copy/forecast.copy";
import type { SceneProps } from "../scene.types";
import { Dashboard } from "./Dashboard";
import { inspectWalk } from "./dashboard.model";

/** FORECAST-sites, second: a missing value, a true zero and a total. */
export default function InspectScene(props: SceneProps) {
  return <Dashboard {...props} id="forecast-inspect" copy={inspectCopy} walk={inspectWalk} controls={["product", "site", "year"]} />;
}
