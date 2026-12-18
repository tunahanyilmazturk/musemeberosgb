import { useMemo, useState } from "react";

import photo from "@/assets/field-day.webp";
import { monthlyReport } from "./data/report";
import {
  SCREENINGS_SETTINGS_KEY,
  defaultScreeningsSettings,
  loadSettings,
} from "@/features/settings/data/settings-data";
import { ChartPie, ChevronRight, Sheet } from "lucide-react";

import { CompanyLogo } from "@/features/companies/components/CompanyLogo";
import {
  coveragePercent,
  loadCompanies,
} from "@/features/companies/data/companies-data";
import { cardClass } from "@/features/dashboard/dashboard.styles";
import { loadScreenings } from "@/features/screenings/data/screenings-data";
import { SpreadsheetPage } from "@/features/spreadsheet/SpreadsheetPage";
import { readStorage, writeStorage } from "@/lib/storage";
import { cn } from "@/lib/utils";

type RangeKey = "6A" | "12A";

const rangeKeys: RangeKey[] = ["6A", "12A"];

const statusColors = ["#2563eb", "#818cf8", "#a1a1aa", "#3f3f46"];

type StatisticsView = "charts" | "spreadsheet";

const STATISTICS_VIEW_KEY = "osgbhub-statistics-view";

const statisticsTabs: {
  id: StatisticsView;
  label: string;
  icon: typeof ChartPie;
}[] = [
  { id: "charts", label: "Grafikler", icon: ChartPie },
  { id: "spreadsheet", label: "Hesap Tablosu", icon: Sheet },
];

export function StatisticsPage({
  onOpenCompany,
}: {
  onOpenCompany?: (companyId: number) => void;
} = {}) {
  const [companies] = useState(loadCompanies);
  const [screenings] = useState(loadScreenings);
  const [range, setRange] = useState<RangeKey>(
    () =>
      loadSettings(SCREENINGS_SETTINGS_KEY, defaultScreeningsSettings)
        .statsRange ?? "6A",
  );
  const [month, setMonth] = useState("");
  const [view, setView] = useState<StatisticsView>(() =>
    readStorage(STATISTICS_VIEW_KEY) === "spreadsheet"
      ? "spreadsheet"
      : "charts",
  );

  function changeView(next: StatisticsView) {
    setView(next);
    writeStorage(STATISTICS_VIEW_KEY, next);
  }
  const { series, peak, items } = useMemo(
    () => monthlyReport(screenings, range),
    [screenings, range],
  );
  const selected = series.find((m) => m.key === month);
  const period = selected?.items ?? items;
  const done = period.filter((r) => r.status === "tamamlandi");
  const participants = done.reduce((sum, r) => sum + r.employeeCount, 0);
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
      count: period.filter((item) => item.status === status).length,
    }));
  }, [period]);

  const donutBackground = useMemo(() => {
    if (!period.length) return "#94a3b833";
    const total = period.length;
    let cumulative = 0;
    const segments = statusRows.map((row, index) => {
      const start = Math.round((cumulative / total) * 360);
      cumulative += row.count;
      const end = Math.round((cumulative / total) * 360);
      return `${statusColors[index]} ${start}deg ${end}deg`;
    });
    return `conic-gradient(from -90deg, ${segments.join(", ")})`;
  }, [statusRows, period.length]);

  const topCompanies = useMemo(
    () =>
      [...companies]
        .sort((a, b) => coveragePercent(b) - coveragePercent(a))
        .slice(0, 5),
    [companies],
  );

  return (
    <div className="animate-in fade-in slide-in-from-bottom-3 flex flex-col gap-3 duration-500 lg:min-h-0 lg:flex-1">
      <div className="flex shrink-0 flex-wrap items-center gap-3">
        <div
          role="tablist"
          aria-label="İstatistik görünümü"
          className="inline-flex rounded-xl bg-neutral-200/70 p-1 dark:bg-white/[0.06]"
        >
          {statisticsTabs.map((tab) => {
            const Icon = tab.icon;
            const active = view === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => changeView(tab.id)}
                className={cn(
                  "inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:focus-visible:ring-blue-400/60",
                  active
                    ? "bg-blue-600 text-white shadow-lg shadow-blue-600/25"
                    : "text-neutral-600 hover:text-blue-700 dark:text-neutral-300 dark:hover:text-blue-300",
                )}
              >
                <Icon className="size-4" />
                {tab.label}
              </button>
            );
          })}
        </div>
        <p className="text-xs text-neutral-400 dark:text-neutral-500">
          {view === "charts"
            ? "Uygulama verilerinden otomatik hesaplanır"
            : "Kendi tablolarınızı oluşturun; veriler tarayıcıda saklanır"}
        </p>
      </div>

      {view === "charts" ? (
        <>
          <header className="relative isolate flex shrink-0 flex-wrap items-center justify-between gap-3 overflow-hidden rounded-3xl bg-neutral-950 px-5 py-3 text-white">
            <img
              alt=""
              src={photo}
              className="absolute inset-y-0 right-0 -z-20 h-full w-2/3 object-cover"
            />
            <div className="absolute inset-0 -z-10 bg-gradient-to-r from-neutral-950 via-neutral-950/90 to-blue-950/30" />
            <div>
              <h1 className="text-xl font-extrabold tracking-tight">
                İstatistikler
              </h1>
              <div className="mt-1 flex flex-wrap gap-x-5 gap-y-1 text-xs text-blue-100">
                {[
                  ["Tarama", period.length],
                  ["Tamamlanan", done.length],
                  ["Tamamlanan taramalardaki kişi", participants],
                ].map(([label, n]) => (
                  <span key={label} className="flex items-center gap-1.5">
                    <strong className="text-lg tabular-nums text-white">
                      {n.toLocaleString("tr-TR")}
                    </strong>
                    {label}
                  </span>
                ))}
              </div>
            </div>
            <div className="flex rounded-xl bg-black/70 p-1">
              {rangeKeys.map((k) => (
                <button
                  type="button"
                  key={k}
                  aria-pressed={k === range}
                  className="rounded-lg px-3 py-2 text-xs font-bold hover:bg-white/10 aria-pressed:bg-blue-600"
                  onClick={() => {
                    setRange(k);
                    setMonth("");
                  }}
                >
                  Son {k.slice(0, -1)} ay
                </button>
              ))}
            </div>
          </header>
          <div className="grid gap-3 lg:min-h-0 lg:flex-1 lg:grid-cols-[minmax(0,1.65fr)_minmax(300px,1fr)]">
            <section
              className={cn(
                cardClass,
                "flex min-h-52 min-w-0 flex-col p-4 lg:min-h-0 lg:overflow-auto",
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-[15px] font-bold">Aylık taramalar</h2>
                <button
                  className="rounded-lg bg-blue-600/10 px-2 py-1 text-xs font-semibold text-blue-700 dark:text-blue-300 disabled:text-neutral-500 dark:disabled:text-neutral-400"
                  disabled={!selected}
                  onClick={() => setMonth("")}
                >
                  {selected ? selected.month + " ×" : "Ay seçerek filtrele"}
                </button>
              </div>
              <div className="mt-2 flex min-h-24 flex-1 items-stretch gap-1">
                {series.map((m) => (
                  <button
                    key={m.key}
                    type="button"
                    title={m.month + " · " + m.count + " tarama"}
                    aria-label={m.month + ", " + m.count + " tarama"}
                    aria-pressed={month === m.key}
                    onClick={() => setMonth(month === m.key ? "" : m.key)}
                    className="group flex min-w-0 flex-1 flex-col items-center rounded-lg py-1 text-xs transition hover:bg-blue-500/10 aria-pressed:bg-blue-500/10"
                  >
                    <span className="flex w-full flex-1 flex-col items-center justify-end pt-5">
                      <strong className="-mt-5 mb-1 tabular-nums">
                        {m.count}
                      </strong>
                      <span
                        className={cn(
                          "w-3/5 max-w-14 rounded-t-md transition-all",
                          m.key === month || (!month && m.count === peak)
                            ? "bg-gradient-to-t from-blue-700 to-blue-400"
                            : "bg-blue-400/50 group-hover:bg-blue-500",
                        )}
                        style={{
                          height: (m.count / Math.max(1, peak)) * 100 + "%",
                        }}
                      />
                    </span>
                    <span className="mt-1 text-[10px] font-semibold text-neutral-500 dark:text-neutral-400">
                      {m.label}
                    </span>
                  </button>
                ))}
              </div>
              <div className="mt-2 flex justify-between gap-2 border-t border-neutral-200 pt-2 text-xs text-neutral-500 dark:border-white/10 dark:text-neutral-400">
                <span>
                  {series[0].month} – {series.at(-1)?.month}
                </span>
                <strong>
                  {peak ? "Zirve · " + peak + " tarama" : "Kayıt yok"}
                </strong>
              </div>
            </section>
            <section
              className={cn(
                cardClass,
                "flex min-w-0 flex-col overflow-auto p-4",
              )}
            >
              <h2 className="text-[15px] font-bold">Tarama durumları</h2>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                {selected?.month ?? "Seçili dönem"} · İptaller dahil
              </p>
              <div className="mt-2 flex flex-1 items-center gap-3">
                <div className="relative size-28 shrink-0">
                  <div
                    className="size-28 rounded-full"
                    style={{ background: donutBackground }}
                  />
                  <div className="absolute inset-0 m-auto flex size-20 flex-col items-center justify-center rounded-full bg-white dark:bg-neutral-900">
                    <span className="text-lg font-bold leading-none">
                      {period.length}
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
                      className="flex items-center gap-2 text-xs"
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

          <div className="grid gap-3 lg:grid-cols-2 lg:min-h-0 lg:flex-1">
            <section className={cn(cardClass, "min-w-0 overflow-y-auto p-4")}>
              <h2 className="text-[15px] font-semibold">Sektöre Göre Kapsam</h2>
              <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
                Güncel firma kayıtlarına göre taranan çalışan oranı
              </p>
              <ul className="mt-2 space-y-1">
                {!sectorRows.length && (
                  <li className="text-sm">Firma kaydı yok.</li>
                )}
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

            <section className={cn(cardClass, "min-w-0 overflow-y-auto p-4")}>
              <h2 className="text-[15px] font-semibold">
                En Yüksek Kapsamlı Firmalar
              </h2>
              <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
                Güncel kapsama göre ilk 5 firma
              </p>
              <ul className="mt-2 space-y-1">
                {!topCompanies.length && (
                  <li className="text-sm">Firma kaydı yok.</li>
                )}
                {topCompanies.map((company, index) => {
                  const coverage = coveragePercent(company);
                  return (
                    <li key={company.id}>
                      <button
                        type="button"
                        disabled={!onOpenCompany}
                        onClick={
                          onOpenCompany
                            ? () => onOpenCompany(company.id)
                            : undefined
                        }
                        title={onOpenCompany ? "Firma detayını aç" : undefined}
                        className={cn(
                          "flex w-full items-center gap-3 rounded-xl px-1 py-0.5 text-left",
                          onOpenCompany &&
                            "cursor-pointer transition hover:bg-neutral-50 dark:hover:bg-white/5",
                        )}
                      >
                        <CompanyLogo
                          name={company.name}
                          logo={company.logo}
                          index={index}
                          className="size-7 rounded-lg"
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
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          </div>
        </>
      ) : (
        <SpreadsheetPage embedded />
      )}
    </div>
  );
}
