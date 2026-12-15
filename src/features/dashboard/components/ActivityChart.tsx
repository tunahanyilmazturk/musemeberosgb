import { useState } from "react";

import { TrendingUp } from "lucide-react";

import { cardClass } from "@/features/dashboard/dashboard.styles";
import {
  chartData,
  type ChartRangeKey,
} from "@/features/dashboard/data/dashboard-data";
import { cn } from "@/lib/utils";

export function ActivityChart() {
  const [range, setRange] = useState<ChartRangeKey>("12A");

  const activeChart = chartData[range];
  const chartMax = Math.max(...activeChart.values);
  const chartMaxIndex = activeChart.values.indexOf(chartMax);

  return (
    <section
      className={cn(
        cardClass,
        "flex flex-col overflow-hidden p-3.5 sm:p-4 xl:col-span-2",
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-[15px] font-semibold">Denetim Aktivitesi</h2>
          <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
            Tamamlanan denetim sayısı
          </p>
        </div>
        <div className="flex rounded-full border border-neutral-200 p-1 dark:border-white/10">
          {(Object.keys(chartData) as ChartRangeKey[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setRange(key)}
              aria-pressed={range === key}
              className={cn(
                "rounded-full px-3 py-1 text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40",
                range === key
                  ? "bg-blue-600 text-white shadow"
                  : "text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white",
              )}
            >
              {key}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-3 flex min-h-[5.5rem] flex-1 items-end gap-1.5 sm:gap-2.5">
        {activeChart.values.map((value, index) => (
          <div
            key={index}
            title={`${activeChart.labels[index]}: ${value}`}
            style={{ height: `${value}%` }}
            className={cn(
              "flex-1 rounded-t-lg transition-all duration-500",
              index === chartMaxIndex
                ? "bg-gradient-to-t from-blue-600 to-indigo-500 shadow-lg shadow-blue-600/20"
                : "bg-blue-500/40 hover:bg-blue-500/60 dark:bg-blue-400/35 dark:hover:bg-blue-400/50",
            )}
          />
        ))}
      </div>
      <div className="mt-2 flex gap-1.5 sm:gap-2.5">
        {activeChart.labels.map((label, index) => (
          <span
            key={`${label}-${index}`}
            className="flex-1 text-center text-[10px] text-neutral-400 dark:text-neutral-500"
          >
            {label}
          </span>
        ))}
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-neutral-200 pt-3 dark:border-white/10">
        <p className="text-xs text-neutral-500 dark:text-neutral-400">
          En yüksek seviye:{" "}
          <span className="font-semibold text-neutral-900 dark:text-white">
            {chartMax} denetim
          </span>
        </p>
        <span className="inline-flex items-center gap-1 rounded-full bg-blue-600/10 px-2.5 py-1 text-[11px] font-semibold text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
          <TrendingUp className="size-3.5" />
          +%18 geçen döneme göre
        </span>
      </div>
    </section>
  );
}
