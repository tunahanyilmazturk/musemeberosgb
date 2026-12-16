import { useMemo, useState } from "react";

import { TrendingDown, TrendingUp } from "lucide-react";

import { cardClass } from "@/features/dashboard/dashboard.styles";
import {
  buildActivitySeries,
  type ChartRangeKey,
} from "@/features/dashboard/data/dashboard-data";
import { loadScreenings } from "@/features/screenings/data/screenings-data";
import { cn } from "@/lib/utils";

const rangeOptions: { key: ChartRangeKey; label: string }[] = [
  { key: "7G", label: "7 Gün" },
  { key: "30G", label: "30 Gün" },
  { key: "12A", label: "12 Ay" },
];

export function ActivityChart() {
  const [range, setRange] = useState<ChartRangeKey>("12A");
  const [screenings] = useState(loadScreenings);

  const series = useMemo(
    () => buildActivitySeries(screenings, range),
    [screenings, range],
  );
  const chartMax = Math.max(1, ...series.values);
  const chartMaxIndex = series.values.indexOf(Math.max(...series.values));
  const trend = series.trendPercent;

  return (
    <section
      className={cn(
        cardClass,
        "flex flex-col overflow-hidden p-3.5 sm:p-4 xl:col-span-2",
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-[15px] font-semibold">Tarama Aktivitesi</h2>
          <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
            Kayıtlı taramaların tarihine göre sayısı
          </p>
        </div>
        <div className="flex rounded-full border border-neutral-200 p-1 dark:border-white/10">
          {rangeOptions.map((option) => (
            <button
              key={option.key}
              type="button"
              onClick={() => setRange(option.key)}
              aria-pressed={range === option.key}
              className={cn(
                "rounded-full px-3 py-1 text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40",
                range === option.key
                  ? "bg-blue-600 text-white shadow"
                  : "text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white",
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-3 flex min-h-[5.5rem] flex-1 items-end gap-1.5 sm:gap-2.5">
        {series.values.map((value, index) => (
          <div
            key={`${series.labels[index]}-${index}`}
            title={`${series.labels[index]}: ${value} tarama`}
            style={{
              height: `${Math.max(6, (value / chartMax) * 100)}%`,
            }}
            className={cn(
              "flex-1 rounded-t-lg transition-all duration-500",
              index === chartMaxIndex && series.values[chartMaxIndex] > 0
                ? "bg-gradient-to-t from-blue-600 to-indigo-500 shadow-lg shadow-blue-600/20"
                : "bg-blue-500/40 hover:bg-blue-500/60 dark:bg-blue-400/35 dark:hover:bg-blue-400/50",
            )}
          />
        ))}
      </div>
      <div className="mt-2 flex gap-1.5 sm:gap-2.5">
        {series.labels.map((label, index) => (
          <span
            key={`${label}-${index}`}
            className="flex-1 truncate text-center text-[10px] text-neutral-400 dark:text-neutral-500"
          >
            {label}
          </span>
        ))}
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-neutral-200 pt-3 dark:border-white/10">
        <p className="text-xs text-neutral-500 dark:text-neutral-400">
          Toplam:{" "}
          <span className="font-semibold text-neutral-900 dark:text-white">
            {series.total} tarama
          </span>
          {series.total > 0 ? (
            <>
              {" "}
              • En yüksek:{" "}
              <span className="font-semibold text-neutral-900 dark:text-white">
                {series.labels[chartMaxIndex]} ({series.values[chartMaxIndex]})
              </span>
            </>
          ) : null}
        </p>
        {trend !== null ? (
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold",
              trend >= 0
                ? "bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300"
                : "bg-red-600/10 text-red-600 dark:bg-red-400/15 dark:text-red-300",
            )}
          >
            {trend >= 0 ? (
              <TrendingUp className="size-3.5" />
            ) : (
              <TrendingDown className="size-3.5" />
            )}
            {trend >= 0 ? `+%${trend}` : `%${trend}`} geçen döneme göre
          </span>
        ) : (
          <span className="text-[11px] text-neutral-400 dark:text-neutral-500">
            Önceki dönem verisi yok
          </span>
        )}
      </div>
    </section>
  );
}
