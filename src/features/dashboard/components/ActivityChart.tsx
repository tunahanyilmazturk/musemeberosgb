import { useState } from "react";
import { ChartPie, ChartSpline } from "lucide-react";
import {
  loadOverviewChart,
  saveOverviewChart,
} from "@/features/settings/data/overview-settings";
import {
  buildActivitySeries,
  type ChartRangeKey,
} from "../data/dashboard-data";
import type { Screening } from "@/features/screenings/data/screenings-data";
import { RiskDonut } from "./RiskDonut";

export function ActivityChart({
  screenings,
  now,
}: {
  screenings: Screening[];
  now: Date;
}) {
  const [range, setRange] = useState<ChartRangeKey>("30G");
  const [coverage, setCoverage] = useState(
    () => loadOverviewChart() === "coverage",
  );
  const [focus, setFocus] = useState<number | null>(null);
  const series = buildActivitySeries(screenings, range, now);
  const max = Math.max(1, ...series.values);
  const points = series.values.map((v, i) => ({
    x: (100 * (i + 0.5)) / series.values.length,
    y: 94 - (82 * v) / max,
  }));
  const line = points.reduce((path, { x, y }, i) => {
    if (!i) return "M" + x + " " + y;
    const previous = points[i - 1],
      middle = (x + previous.x) / 2;
    return (
      path +
      " C" +
      middle +
      " " +
      previous.y +
      " " +
      middle +
      " " +
      y +
      " " +
      x +
      " " +
      y
    );
  }, "");
  const toggleLabel = coverage
    ? "Tarama aktivitesini göster"
    : "Tarama kapsamını göster";
  const trend = series.trendPercent;
  return (
    <section className="overview-card analytics">
      <div className="flex items-center gap-2">
        <h2 className="mr-auto">
          {coverage ? "Tarama kapsamı" : "Tarama aktivitesi"}
        </h2>
        {!coverage && (
          <select
            aria-label="Aktivite dönemi"
            className="rounded-lg border border-neutral-200 bg-transparent px-1 py-1 text-xs font-semibold dark:border-white/15 dark:bg-neutral-900"
            value={range}
            onChange={(e) => {
              setFocus(null);
              setRange(e.target.value as ChartRangeKey);
            }}
          >
            <option value="7G">7 gün</option>
            <option value="30G">30 gün</option>
            <option value="12A">12 ay</option>
          </select>
        )}
        <button
          type="button"
          className="grid size-8 shrink-0 place-items-center rounded-lg bg-blue-600/10 text-blue-700 hover:bg-blue-600/20 dark:text-blue-300"
          onClick={() => {
            setFocus(null);
            const next = !coverage;
            setCoverage(next);
            saveOverviewChart(next ? "coverage" : "activity");
          }}
          title={toggleLabel}
          aria-label={toggleLabel}
        >
          {coverage ? <ChartSpline size={17} /> : <ChartPie size={17} />}
        </button>
      </div>
      {coverage ? (
        <RiskDonut />
      ) : (
        <>
          <div className="flex items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400">
            <strong className="text-2xl tracking-tight text-neutral-900 dark:text-white">
              {series.total}
            </strong>
            tarama
            {trend !== null && (
              <span
                className="ml-auto font-semibold"
                title="Önceki döneme göre"
              >
                {trend > 0 ? "+" : ""}
                {trend}%
              </span>
            )}
          </div>
          <div key={range} className="activity-plot">
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="area-fill" x2="0" y2="1">
                  <stop stopColor="currentColor" stopOpacity=".36" />
                  <stop offset="1" stopColor="currentColor" stopOpacity=".01" />
                </linearGradient>
              </defs>
              <path
                d={
                  line +
                  " L" +
                  points[points.length - 1].x +
                  " 100 L" +
                  points[0].x +
                  " 100Z"
                }
                fill="url(#area-fill)"
              />
              <path
                d={line}
                fill="none"
                stroke="currentColor"
                strokeWidth="2.75"
                vectorEffect="non-scaling-stroke"
                strokeLinecap="round"
              />
            </svg>
            {points.map(({ x, y }, i) => (
              <button
                key={i}
                type="button"
                className="activity-point"
                style={{ left: x + "%", width: 100 / points.length + "%" }}
                onFocus={() => setFocus(i)}
                onBlur={() => setFocus(null)}
                onMouseEnter={() => setFocus(i)}
                onMouseLeave={() => setFocus(null)}
                onClick={() => setFocus(i)}
                aria-label={
                  series.labels[i] +
                  (range === "30G" ? " itibarıyla 6 gün" : "") +
                  " · " +
                  series.values[i] +
                  " tarama"
                }
              >
                <span style={{ top: y + "%" }} className="activity-dot">
                  {(focus === i ||
                    (focus === null &&
                      series.values[i] === max &&
                      series.values.indexOf(max) === i)) && (
                    <b className="activity-value">{series.values[i]}</b>
                  )}
                </span>
                <span className="activity-label">{series.labels[i]}</span>
              </button>
            ))}
          </div>
          {range === "30G" && (
            <p className="mt-1 text-[11px] text-neutral-500 dark:text-neutral-400">
              Her nokta 6 günlük tarama sayısını gösterir.
            </p>
          )}
        </>
      )}
    </section>
  );
}
