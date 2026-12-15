import { Eye, FileText, Pencil } from "lucide-react";

import { CheckboxVisual } from "@/components/data-list/SelectionCheckbox";

import {
  companyAvatarGradients,
  companyInitials,
  coveragePercent,
  statusMeta,
  type Company,
} from "@/features/companies/data/companies-data";
import { cardClass } from "@/features/dashboard/dashboard.styles";
import { cn } from "@/lib/utils";

const rowActionClass =
  "flex size-8 shrink-0 items-center justify-center rounded-lg border border-neutral-300 bg-white text-neutral-600 transition hover:border-blue-600 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:border-white/10 dark:bg-white/5 dark:text-neutral-300 dark:hover:border-blue-400 dark:hover:text-blue-300";

const headerCellClass =
  "px-4 py-3 text-left text-[11px] font-medium uppercase tracking-wide text-neutral-500 dark:text-neutral-400";

export function CompanyTable({
  companies,
  selectedIds,
  allPageSelected,
  onToggleSelect,
  onToggleSelectPage,
  onView,
  onEdit,
  onOffer,
}: {
  companies: Company[];
  selectedIds: Set<number>;
  allPageSelected: boolean;
  onToggleSelect: (company: Company) => void;
  onToggleSelectPage: () => void;
  onView: (company: Company) => void;
  onEdit: (company: Company) => void;
  onOffer: (company: Company) => void;
}) {
  return (
    <div className={cn(cardClass, "overflow-x-auto [scrollbar-width:none]")}>
      <table className="w-full min-w-[760px] text-left text-[13px]">
        <thead>
          <tr className="border-b border-neutral-200 dark:border-white/10">
            <th scope="col" className="w-12 px-4 py-3">
              <button
                type="button"
                onClick={onToggleSelectPage}
                aria-pressed={allPageSelected}
                aria-label="Sayfadaki tüm firmaları seç"
                className="flex items-center justify-center rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/50"
              >
                <CheckboxVisual checked={allPageSelected} />
              </button>
            </th>
            <th scope="col" className={headerCellClass}>
              Firma
            </th>
            <th scope="col" className={headerCellClass}>
              Şehir
            </th>
            <th scope="col" className={headerCellClass}>
              Yetkili
            </th>
            <th scope="col" className={headerCellClass}>
              Çalışan
            </th>
            <th scope="col" className={headerCellClass}>
              Tarama Kapsamı
            </th>
            <th scope="col" className={headerCellClass}>
              Son Tarama
            </th>
            <th scope="col" className={headerCellClass}>
              Durum
            </th>
            <th scope="col" className={cn(headerCellClass, "text-right")}>
              <span className="sr-only">İşlemler</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-neutral-100 dark:divide-white/5">
          {companies.map((company, index) => {
            const meta = statusMeta[company.status];
            const coverage = coveragePercent(company);
            return (
              <tr
                key={company.id}
                className={cn(
                  "transition hover:bg-neutral-50 dark:hover:bg-white/5",
                  selectedIds.has(company.id) &&
                    "bg-blue-600/5 dark:bg-blue-400/5",
                )}
              >
                <td className="w-12 px-4 py-3">
                  <button
                    type="button"
                    onClick={() => onToggleSelect(company)}
                    aria-pressed={selectedIds.has(company.id)}
                    aria-label={`Firmayı seç: ${company.name}`}
                    className="flex items-center justify-center rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/50"
                  >
                    <CheckboxVisual checked={selectedIds.has(company.id)} />
                  </button>
                </td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => onView(company)}
                    title="Detayı görüntüle"
                    className="group flex w-full items-center gap-3 rounded-xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/50 dark:focus-visible:ring-blue-300/60"
                  >
                    <span
                      className={cn(
                        "flex size-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-xs font-bold text-white",
                        companyAvatarGradients[
                          index % companyAvatarGradients.length
                        ],
                      )}
                    >
                      {companyInitials(company.name)}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate font-semibold transition group-hover:text-blue-700 dark:group-hover:text-blue-300">
                        {company.name}
                      </span>
                      <span className="block truncate text-[11px] text-neutral-500 dark:text-neutral-400">
                        {company.sector}
                      </span>
                    </span>
                  </button>
                </td>
                <td className="px-4 py-3 text-neutral-600 dark:text-neutral-300">
                  {company.city || "—"}
                </td>
                <td className="max-w-[160px] truncate px-4 py-3 text-neutral-600 dark:text-neutral-300">
                  {company.contactName || "—"}
                </td>
                <td className="px-4 py-3 font-medium">
                  {company.employeeCount.toLocaleString("tr-TR")}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <span className="h-1.5 w-20 shrink-0 overflow-hidden rounded-full bg-neutral-200 dark:bg-white/10">
                      <span
                        style={{ width: `${coverage}%` }}
                        className="block h-full rounded-full bg-gradient-to-r from-blue-600 to-indigo-500"
                      />
                    </span>
                    <span className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
                      %{coverage}
                    </span>
                  </div>
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-neutral-600 dark:text-neutral-300">
                  {company.lastScreening}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-[10px] font-semibold",
                      meta.chipClass,
                    )}
                  >
                    <span
                      className={cn("size-1.5 rounded-full", meta.dotClass)}
                    />
                    {meta.label}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-1.5">
                    <button
                      type="button"
                      onClick={() => onView(company)}
                      aria-label="Görüntüle"
                      title="Görüntüle"
                      className={rowActionClass}
                    >
                      <Eye className="size-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onEdit(company)}
                      aria-label="Firmayı düzenle"
                      title="Düzenle"
                      className={rowActionClass}
                    >
                      <Pencil className="size-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onOffer(company)}
                      aria-label="Teklif ver"
                      title="Teklif ver"
                      className={rowActionClass}
                    >
                      <FileText className="size-4" />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
