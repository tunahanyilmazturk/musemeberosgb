import { InfoItem } from "@/components/detail/detail-bits";
import { CompanyLogo } from "@/features/companies/components/CompanyLogo";
import {
  coveragePercent,
  type Company,
} from "@/features/companies/data/companies-data";
import { cardClass } from "@/features/dashboard/dashboard.styles";
import { cn } from "@/lib/utils";

export function ScreeningCompanyTab({ company }: { company: Company | null }) {
  const coverage = company ? coveragePercent(company) : 0;

  return (
    <section
      role="tabpanel"
      className={cn(cardClass, "min-h-0 flex-1 overflow-y-auto p-4")}
    >
      <h2 className="text-[15px] font-semibold">Firma Bilgileri</h2>
      {company ? (
        <div className="mt-3.5 flex flex-col gap-4">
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
              label="Toplam tarama"
              value={String(company.screeningCount)}
            />
            <InfoItem label="Son tarama" value={company.lastScreening || "—"} />
          </div>
        </div>
      ) : (
        <p className="mt-3 rounded-xl bg-neutral-50 p-3.5 text-sm text-neutral-500 dark:bg-white/5 dark:text-neutral-400">
          Bu taramaya ait firma kaydı bulunamadı.
        </p>
      )}
    </section>
  );
}
