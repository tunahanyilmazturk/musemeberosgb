import { Building2, ChevronRight, Mail, Phone } from "lucide-react";

import { InfoItem } from "@/components/detail/detail-bits";
import { CompanyLogo } from "@/features/companies/components/CompanyLogo";
import {
  coveragePercent,
  type Company,
} from "@/features/companies/data/companies-data";
import { cardClass } from "@/features/dashboard/dashboard.styles";
import { cn } from "@/lib/utils";

export function ScreeningCompanyTab({
  company,
  onOpenCompany,
}: {
  company: Company | null;
  onOpenCompany?: () => void;
}) {
  const coverage = company ? coveragePercent(company) : 0;

  return (
    <section
      role="tabpanel"
      className={cn(cardClass, "min-h-0 flex-1 overflow-y-auto p-4")}
    >
      <h2 className="text-[15px] font-semibold">Firma Bilgileri</h2>
      {company ? (
        <div className="mt-3.5 flex flex-col gap-4">
          {onOpenCompany ? (
            <button
              type="button"
              onClick={onOpenCompany}
              title="Firma detayını aç"
              className="group flex w-full items-center gap-3 rounded-2xl text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:focus-visible:ring-blue-300/60"
            >
              <CompanyLogo
                name={company.name}
                logo={company.logo}
                index={company.id}
                className="size-11 shrink-0 rounded-2xl shadow-lg shadow-blue-600/20"
                textClassName="text-sm font-bold"
              />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[15px] font-semibold transition group-hover:text-blue-700 dark:group-hover:text-blue-300">
                  {company.name}
                </span>
                <span className="block truncate text-xs text-neutral-500 dark:text-neutral-400">
                  {company.sector} • {company.city}
                </span>
              </span>
              <ChevronRight className="size-4 shrink-0 text-neutral-300 transition group-hover:translate-x-0.5 group-hover:text-blue-600 dark:text-neutral-600 dark:group-hover:text-blue-300" />
            </button>
          ) : (
            <div className="flex items-center gap-3">
              <CompanyLogo
                name={company.name}
                logo={company.logo}
                index={company.id}
                className="size-11 rounded-2xl shadow-lg shadow-blue-600/20"
                textClassName="text-sm font-bold"
              />
              <div className="min-w-0">
                <p className="truncate text-[15px] font-semibold">
                  {company.name}
                </p>
                <p className="truncate text-xs text-neutral-500 dark:text-neutral-400">
                  {company.sector} • {company.city}
                </p>
              </div>
            </div>
          )}
          <div>
            <div className="flex items-center justify-between text-[11px] text-neutral-500 dark:text-neutral-400">
              <span>Tarama kapsamı</span>
              <span className="font-semibold text-neutral-700 dark:text-neutral-200">
                %{coverage}
              </span>
            </div>
            <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-neutral-200 dark:bg-white/10">
              <div
                style={{ width: `${coverage}%` }}
                className="h-full rounded-full bg-gradient-to-r from-blue-600 to-indigo-500"
              />
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <InfoItem label="Yetkili kişi" value={company.contactName || "—"} />
            <InfoItem label="Telefon" value={company.phone || "—"} />
            <InfoItem
              label="E-posta"
              value={company.email || "—"}
              className="sm:col-span-2"
            />
            <InfoItem
              label="Çalışan"
              value={company.employeeCount.toLocaleString("tr-TR")}
            />
            <InfoItem
              label="Taranan çalışan"
              value={company.screenedEmployees.toLocaleString("tr-TR")}
            />
            <InfoItem
              label="Kalan çalışan"
              value={Math.max(
                0,
                company.employeeCount - company.screenedEmployees,
              ).toLocaleString("tr-TR")}
            />
            <InfoItem
              label="Toplam tarama"
              value={String(company.screeningCount)}
            />
            <InfoItem label="Son tarama" value={company.lastScreening || "—"} />
            <InfoItem label="Şehir" value={company.city || "—"} />
          </div>
          {company.phone || company.email ? (
            <div className="flex flex-wrap gap-2">
              {company.phone ? (
                <a
                  href={`tel:${company.phone.replace(/\s/g, "")}`}
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-neutral-300 bg-white px-3.5 text-xs font-semibold text-neutral-700 transition hover:border-blue-600/40 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:border-white/10 dark:bg-white/5 dark:text-neutral-200 dark:hover:text-blue-300"
                >
                  <Phone className="size-3.5" />
                  Hemen Ara
                </a>
              ) : null}
              {company.email ? (
                <a
                  href={`mailto:${company.email}`}
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-neutral-300 bg-white px-3.5 text-xs font-semibold text-neutral-700 transition hover:border-blue-600/40 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:border-white/10 dark:bg-white/5 dark:text-neutral-200 dark:hover:text-blue-300"
                >
                  <Mail className="size-3.5" />
                  E-posta Gönder
                </a>
              ) : null}
            </div>
          ) : null}
        </div>
      ) : (
        <div className="mt-3 flex flex-col items-center gap-2 rounded-xl border border-dashed border-neutral-300 p-6 text-center dark:border-white/15">
          <Building2 className="size-8 text-neutral-300 dark:text-neutral-600" />
          <p className="text-sm text-neutral-500 dark:text-neutral-400">
            Bu taramaya ait firma kaydı bulunamadı.
          </p>
        </div>
      )}
    </section>
  );
}
