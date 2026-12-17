import { useState } from "react";

import { buildRiskDistribution } from "@/features/dashboard/data/dashboard-data";
import { loadCompanies } from "@/features/companies/data/companies-data";
import { cn } from "@/lib/utils";

const segmentColors = ["#2563eb", "#818cf8", "#f59e0b", "#e11d48"];
const dotClasses = [
  "bg-blue-600",
  "bg-indigo-400",
  "bg-amber-500",
  "bg-rose-600",
];

export function RiskDonut() {
  const [companies] = useState(loadCompanies);
  const buckets = buildRiskDistribution(companies);
  const total = companies.length;

  const largest = buckets.reduce(
    (max, bucket) => (bucket.percent > max.percent ? bucket : max),
    buckets[0],
  );

  const gradient = (() => {
    if (total === 0) {
      return "conic-gradient(#e5e5e5 0deg 360deg)";
    }
    let cumulative = 0;
    const segments = buckets.map((bucket, index) => {
      const start = Math.round((cumulative / total) * 360);
      cumulative += bucket.count;
      const end = Math.round((cumulative / total) * 360);
      return `${segmentColors[index]} ${start}deg ${end}deg`;
    });
    return `conic-gradient(from -90deg, ${segments.join(", ")})`;
  })();

  return (
    <>
      <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
        {companies
          .reduce(
            (sum, company) =>
              sum +
              Math.max(0, company.employeeCount - company.screenedEmployees),
            0,
          )
          .toLocaleString("tr-TR")}{" "}
        çalışan henüz taranmadı
      </p>

      <div className="mt-2 flex flex-1 items-center gap-2">
        <div className="relative size-24 shrink-0">
          <div
            className="size-24 rounded-full"
            style={{ background: gradient }}
          />
          <div className="absolute inset-0 m-auto flex size-16 flex-col items-center justify-center rounded-full bg-white dark:bg-neutral-900">
            <span className="text-lg font-bold leading-none">
              {total > 0 ? `%${largest.percent}` : "—"}
            </span>
            <span className="mt-1 text-[10px] text-neutral-500 dark:text-neutral-400">
              {total > 0 ? largest.label : "Veri yok"}
            </span>
          </div>
        </div>

        <ul className="flex-1 space-y-1">
          {buckets.map((bucket, index) => (
            <li key={bucket.label} className="flex items-center gap-1 text-xs">
              <span
                className={cn(
                  "size-2.5 shrink-0 rounded-full",
                  dotClasses[index],
                )}
              />
              <span className="flex-1 truncate text-neutral-600 dark:text-neutral-300">
                {bucket.label}
                <span className="text-neutral-400 dark:text-neutral-500">
                  {" "}
                  ({bucket.count})
                </span>
              </span>
              <span className="font-semibold">%{bucket.percent}</span>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
