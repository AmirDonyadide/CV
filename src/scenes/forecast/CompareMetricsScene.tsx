import { compareMetricsCopy } from "../copy/forecast.copy";
import type { SceneProps } from "../scene.types";
import { Dashboard } from "./Dashboard";
import { compareWalk } from "./dashboard.model";

/** FORECAST-sites, third: two data sets in three quantities. */
export default function CompareMetricsScene(props: SceneProps) {
  return <Dashboard {...props} id="forecast-compare" copy={compareMetricsCopy} walk={compareWalk} controls={["metric", "site", "year"]} />;
}
