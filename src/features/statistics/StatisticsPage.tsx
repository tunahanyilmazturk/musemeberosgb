import { useMemo, useState } from "react";

import { ChevronRight, TrendingUp } from "lucide-react";

import { CompanyLogo } from "@/features/companies/components/CompanyLogo";
import {
  coveragePercent,
  loadCompanies,
} from "@/features/companies/data/companies-data";
import { cardClass } from "@/features/dashboard/dashboard.styles";
import { loadScreenings } from "@/features/screenings/data/screenings-data";
import { cn } from "@/lib/utils";

type RangeKey = "6A" | "12A";

const rangeKeys: RangeKey[] = ["6A", "12A"];

const statusColors = ["#2563eb", "#818cf8", "#a1a1aa", "#3f3f46"];

export function StatisticsPage({
  onOpenCompany,
}: {
  onOpenCompany?: (companyId: number) => void;
} = {}) {
  const [companies] = useState(loadCompanies);
  const [screenings] = useState(loadScreenings);
  const [range, setRange] = useState<RangeKey>("6A");

  const series = useMemo(() => {
    const monthsCount = range === "6A" ? 6 : 12;
    const now = new Date();
    return Array.from({ length: monthsCount }, (_, index) => {
      const date = new Date(
        now.getFullYear(),
        now.getMonth() - (monthsCount - 1 - index),
        1,
      );
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
      const labelRaw = date.toLocaleDateString("tr-TR", { month: "short" });
      return {
        label: labelRaw.charAt(0).toUpperCase() + labelRaw.slice(1),
        count: screenings.filter((item) => item.date.startsWith(key)).length,
      };
    });
  }, [range, screenings]);
  const seriesMax = Math.max(1, ...series.map((item) => item.count));
  const seriesMaxIndex = series.findIndex((item) => item.count === seriesMax);

  const sectorRows = useMemo(() => {
    const grouped = new Map<string, { employees: number; screened: number }>();
    companies.forEach((company) => {
      const current = grouped.get(company.sector) ?? {
        employees: 0,
        screened: 0,
      };
      current.employees += company.employeeCount;
      current.screened += company.screenedEmployees;
      grouped.set(company.sector, current);
    });
    return [...grouped.entries()]
      .map(([sector, values]) => ({
        sector,
        percent:
          values.employees > 0
            ? Math.round((values.screened / values.employees) * 100)
            : 0,
      }))
      .sort((a, b) => b.percent - a.percent);
  }, [companies]);

  const statusRows = useMemo(() => {
    const order = ["planlandi", "devam", "tamamlandi", "iptal"] as const;
    const labels: Record<(typeof order)[number], string> = {
      planlandi: "Planlandı",
      devam: "Devam Ediyor",
      tamamlandi: "Tamamlandı",
      iptal: "İptal Edildi",
    };
    return order.map((status) => ({
      status,
      label: labels[status],
      count: screenings.filter((item) => item.status === status).length,
    }));
  }, [screenings]);

  const donutBackground = useMemo(() => {
    const total = Math.max(1, screenings.length);
    let cumulative = 0;
    const segments = statusRows.map((row, index) => {
      const start = Math.round((cumulative / total) * 360);
      cumulative += row.count;
      const end = Math.round((cumulative / total) * 360);
      return `${statusColors[index]} ${start}deg ${end}deg`;
    });
    return `conic-gradient(from -90deg, ${segments.join(", ")})`;
  }, [statusRows, screenings.length]);

  const topCompanies = useMemo(
    () =>
      [...companies]
        .sort((a, b) => coveragePercent(b) - coveragePercent(a))
        .slice(0, 5),
    [companies],
  );

  return (
    <div className="animate-in fade-in slide-in-from-bottom-3 flex flex-col gap-3 duration-500 lg:min-h-0 lg:flex-1">
      <div className="shrink-0">
        <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
          İstatistikler
        </h1>
        <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400 sm:text-sm">
          Tarama ve firma performansınızı tek bakışta izleyin.
        </p>
      </div>

      <div className="grid min-h-0 flex-1 gap-4 overflow-y-auto xl:grid-cols-3">
        <section
          className={cn(
            cardClass,
            "flex flex-col overflow-hidden p-4 sm:p-5 xl:col-span-2",
          )}
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-[15px] font-semibold">Aylık Taramalar</h2>
              <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
                Planlanan tarama sayısı (gerçek kayıtlar)
              </p>
            </div>
            <div className="flex rounded-full border border-neutral-200 p-1 dark:border-white/10">
              {rangeKeys.map((key) => (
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

          <div className="mt-4 flex min-h-[7rem] flex-1 items-end gap-1.5 sm:gap-2.5">
            {series.map((item, index) => (
              <div
                key={`${item.label}-${index}`}
                title={`${item.label}: ${item.count} tarama`}
                style={{ height: `${(item.count / seriesMax) * 100}%` }}
                className={cn(
                  "flex-1 rounded-t-lg transition-all duration-500",
                  index === seriesMaxIndex
                    ? "bg-gradient-to-t from-blue-600 to-indigo-500 shadow-lg shadow-blue-600/20"
                    : "bg-blue-500/40 dark:bg-blue-400/35",
                )}
              />
            ))}
          </div>
          <div className="mt-2 flex gap-1.5 sm:gap-2.5">
            {series.map((item, index) => (
              <span
                key={`${item.label}-${index}`}
                className="flex-1 text-center text-[10px] text-neutral-400 dark:text-neutral-500"
              >
                {item.label}
              </span>
            ))}
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-neutral-200 pt-3 dark:border-white/10">
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              En yüksek seviye:{" "}
              <span className="font-semibold text-neutral-900 dark:text-white">
                {seriesMax} tarama
              </span>
            </p>
            <span className="inline-flex items-center gap-1 rounded-full bg-blue-600/10 px-2.5 py-1 text-[11px] font-semibold text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
              <TrendingUp className="size-3.5" />
              Artış eğilimi
            </span>
          </div>
        </section>

        <section className={cn(cardClass, "flex flex-col p-4 sm:p-5")}>
          <h2 className="text-[15px] font-semibold">Tarama Durumları</h2>
          <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
            Tüm taramaların durum dağılımı
          </p>

          <div className="mt-4 flex flex-1 items-center gap-4">
            <div className="relative size-28 shrink-0">
              <div
                className="size-28 rounded-full"
                style={{ background: donutBackground }}
              />
              <div className="absolute inset-0 m-auto flex size-[4.5rem] flex-col items-center justify-center rounded-full bg-white dark:bg-neutral-900">
                <span className="text-lg font-bold leading-none">
                  {screenings.length}
                </span>
                <span className="mt-1 text-[10px] text-neutral-500 dark:text-neutral-400">
                  tarama
                </span>
              </div>
            </div>

            <ul className="flex-1 space-y-2">
              {statusRows.map((row, index) => (
                <li
                  key={row.status}
                  className="flex items-center gap-2.5 text-[13px]"
                >
                  <span
                    className="size-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: statusColors[index] }}
                  />
                  <span className="flex-1 text-neutral-600 dark:text-neutral-300">
                    {row.label}
                  </span>
                  <span className="font-semibold">{row.count}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>

      <div className="grid shrink-0 gap-4 xl:grid-cols-2">
        <section className={cn(cardClass, "overflow-hidden p-4 sm:p-5")}>
          <h2 className="text-[15px] font-semibold">Sektöre Göre Kapsam</h2>
          <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
            Sektör bazında taranan çalışan oranı
          </p>
          <ul className="mt-4 space-y-2.5">
            {sectorRows.map((row) => (
              <li key={row.sector} className="flex items-center gap-3">
                <span className="w-24 shrink-0 truncate text-xs font-medium">
                  {row.sector}
                </span>
                <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-neutral-200 dark:bg-white/10">
                  <span
                    style={{ width: `${row.percent}%` }}
                    className="block h-full rounded-full bg-gradient-to-r from-blue-600 to-indigo-500"
                  />
                </span>
                <span className="w-10 shrink-0 text-right text-xs font-medium text-neutral-500 dark:text-neutral-400">
                  %{row.percent}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section className={cn(cardClass, "overflow-hidden p-4 sm:p-5")}>
          <h2 className="text-[15px] font-semibold">
            En Yüksek Kapsamlı Firmalar
          </h2>
          <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
            Tarama kapsamı oranına göre ilk 5 firma
          </p>
          <ul className="mt-4 space-y-2.5">
            {topCompanies.map((company, index) => {
              const coverage = coveragePercent(company);
              return (
                <li
                  key={company.id}
                  onClick={
                    onOpenCompany ? () => onOpenCompany(company.id) : undefined
                  }
                  title={onOpenCompany ? "Firma detayını aç" : undefined}
                  className={cn(
                    "flex items-center gap-3 rounded-xl px-1 py-1",
                    onOpenCompany &&
                      "cursor-pointer transition hover:bg-neutral-50 dark:hover:bg-white/5",
                  )}
                >
                  <CompanyLogo
                    name={company.name}
                    logo={company.logo}
                    index={index}
                    className="size-8 rounded-lg"
                    textClassName="text-[11px] font-bold"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] font-medium">
                      {company.name}
                    </span>
                    <span className="mt-1 block h-1.5 overflow-hidden rounded-full bg-neutral-200 dark:bg-white/10">
                      <span
                        style={{ width: `${coverage}%` }}
                        className="block h-full rounded-full bg-gradient-to-r from-blue-600 to-indigo-500"
                      />
                    </span>
                  </span>
                  <span className="w-12 shrink-0 text-right text-xs font-semibold">
                    %{coverage}
                  </span>
                  {onOpenCompany ? (
                    <ChevronRight className="size-4 shrink-0 text-neutral-300 dark:text-neutral-600" />
                  ) : null}
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </div>
  );
}
