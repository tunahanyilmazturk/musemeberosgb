import { readStorage, writeStorage } from "@/lib/storage";
const key = "osgbhub-dashboard-chart";
export function loadOverviewChart() {
  return readStorage(key) === "coverage" ? "coverage" : "activity";
}
export function saveOverviewChart(chart: string) {
  writeStorage(key, chart);
}
