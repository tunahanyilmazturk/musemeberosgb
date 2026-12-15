import {
  CalendarDays,
  FileText,
  Mail,
  Pencil,
  Phone,
  User,
  Users,
} from "lucide-react";

import { SelectionCheckbox } from "@/components/data-list/SelectionCheckbox";
import { Button } from "@/components/ui/button";
import { cardClass } from "@/features/dashboard/dashboard.styles";
import {
  companyAvatarGradients,
  companyInitials,
  coveragePercent,
  statusMeta,
  type Company,
} from "@/features/companies/data/companies-data";
import { cn } from "@/lib/utils";

const actionButtonClass =
  "flex size-9 shrink-0 items-center justify-center rounded-xl border border-neutral-300 bg-white text-neutral-600 transition hover:border-blue-600 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:border-white/10 dark:bg-white/5 dark:text-neutral-300 dark:hover:border-blue-400 dark:hover:text-blue-300";

export function CompanyCard({
  company,
  index,
  selected = false,
  onToggleSelect,
  onView,
  onEdit,
  onOffer,
}: {
  company: Company;
  index: number;
  selected?: boolean;
  onToggleSelect?: (company: Company) => void;
  onView: (company: Company) => void;
  onEdit: (company: Company) => void;
  onOffer: (company: Company) => void;
}) {
  const meta = statusMeta[company.status];
  const coverage = coveragePercent(company);

  return (
    <article
      className={cn(
        cardClass,
        "relative flex flex-col p-4 transition duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-neutral-900/5 dark:hover:shadow-black/30",
        selected &&
          "border-blue-600 ring-2 ring-blue-600/30 dark:border-blue-400 dark:ring-blue-400/30",
      )}
    >
      {onToggleSelect ? (
        <SelectionCheckbox
          checked={selected}
          onToggle={() => onToggleSelect(company)}
          label={`Firmayı seç: ${company.name}`}
          className="absolute -left-1.5 -top-1.5 z-10 size-6 shadow-md"
        />
      ) : null}
      <div className="flex items-start gap-3">
        <span
          className={cn(
            "flex size-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-sm font-bold text-white shadow-lg shadow-blue-600/20",
            companyAvatarGradients[index % companyAvatarGradients.length],
          )}
        >
          {companyInitials(company.name)}
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="truncate">
            <button
              type="button"
              onClick={() => onView(company)}
              title="Detayı görüntüle"
              className="block w-full truncate rounded text-left text-[15px] font-semibold transition hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:hover:text-blue-300 dark:focus-visible:ring-blue-300/60"
            >
              {company.name}
            </button>
          </h3>
          <p className="mt-0.5 truncate text-xs text-neutral-500 dark:text-neutral-400">
            {company.sector} • {company.city}
          </p>
        </div>
        <span
          className={cn(
            "inline-flex shrink-0 items-center gap-1.5 rounded-full px-2 py-1 text-[10px] font-semibold",
            meta.chipClass,
          )}
        >
          <span className={cn("size-1.5 rounded-full", meta.dotClass)} />
          {meta.label}
        </span>
      </div>

      <div className="mt-3.5 space-y-1.5 text-xs text-neutral-500 dark:text-neutral-400">
        <p className="flex items-center gap-1.5">
          <User className="size-3.5 shrink-0" />
          <span className="truncate">{company.contactName}</span>
        </p>
        <p className="flex items-center gap-1.5">
          <Phone className="size-3.5 shrink-0" />
          <span className="truncate">{company.phone}</span>
        </p>
        <p className="flex items-center gap-1.5">
          <Mail className="size-3.5 shrink-0" />
          <span className="truncate">{company.email}</span>
        </p>
      </div>

      <div className="mt-3.5">
        <div className="flex items-center justify-between text-[11px] text-neutral-500 dark:text-neutral-400">
          <span>Tarama kapsamı</span>
          <span className="font-semibold text-neutral-700 dark:text-neutral-200">
            %{coverage}
          </span>
        </div>
        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-neutral-200 dark:bg-white/10">
          <div
            style={{ width: `${coverage}%` }}
            className="h-full rounded-full bg-gradient-to-r from-blue-600 to-indigo-500"
          />
        </div>
      </div>

      <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-neutral-100 pt-3 text-[11px] text-neutral-500 dark:border-white/5 dark:text-neutral-400">
        <span className="inline-flex items-center gap-1.5">
          <Users className="size-3.5" />
          {company.employeeCount.toLocaleString("tr-TR")} çalışan
        </span>
        <span className="inline-flex items-center gap-1.5">
          <CalendarDays className="size-3.5" />
          Son tarama: {company.lastScreening}
        </span>
      </div>

      <div className="mt-3 flex gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={() => onView(company)}
          className="h-9 flex-1 rounded-xl text-[13px]"
        >
          Görüntüle
        </Button>
        <button
          type="button"
          onClick={() => onEdit(company)}
          aria-label="Firmayı düzenle"
          title="Düzenle"
          className={actionButtonClass}
        >
          <Pencil className="size-4" />
        </button>
        <button
          type="button"
          onClick={() => onOffer(company)}
          aria-label="Teklif ver"
          title="Teklif ver"
          className={actionButtonClass}
        >
          <FileText className="size-4" />
        </button>
      </div>
    </article>
  );
}
