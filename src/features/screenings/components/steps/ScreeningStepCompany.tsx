import { CalendarCheck, UserPlus, type LucideIcon } from "lucide-react";

import { FormField } from "@/components/layout/FormField";
import { Input } from "@/components/ui/input";
import { CompanyLogo } from "@/features/companies/components/CompanyLogo";
import type { Company } from "@/features/companies/data/companies-data";
import type { ScreeningFormValues } from "@/features/screenings/components/ScreeningFormModal";
import type { ScreeningType } from "@/features/screenings/data/screenings-data";
import {
  settingsInputClass,
  settingsSelectClass,
} from "@/features/settings/components/SettingsControls";
import { cn } from "@/lib/utils";

const screeningTypeOptions: {
  id: ScreeningType;
  label: string;
  description: string;
  icon: LucideIcon;
}[] = [
  {
    id: "ise-giris",
    label: "İşe Giriş",
    description: "Yeni başlayan çalışanın işe uygunluk muayenesi",
    icon: UserPlus,
  },
  {
    id: "periyodik",
    label: "Periyodik Muayene",
    description: "Çalışanların düzenli aralıklı sağlık takibi",
    icon: CalendarCheck,
  },
];

export function ScreeningStepCompany({
  companies,
  values,
  selectedCompany,
  coverage,
  onCompanyChange,
  onTitleChange,
  onTypeChange,
}: {
  companies: Company[];
  values: ScreeningFormValues;
  selectedCompany: Company | undefined;
  coverage: number;
  onCompanyChange: (name: string) => void;
  onTitleChange: (title: string) => void;
  onTypeChange: (type: ScreeningType) => void;
}) {
  return (
    <div>
      <h2 className="text-[15px] font-semibold">Firma Bilgileri</h2>
      <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400 [@media(max-height:1000px)]:hidden">
        Taramayı yapacağınız firmayı seçin; çalışan sayısı ve tarama kapsamı
        firmadan otomatik gelir.
      </p>

      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <FormField label="Firma" htmlFor="screening-create-company">
          <select
            id="screening-create-company"
            value={values.companyName}
            onChange={(event) => onCompanyChange(event.target.value)}
            className={cn(settingsSelectClass, "h-9")}
          >
            {companies.map((company) => (
              <option key={company.id} value={company.name}>
                {company.name} ({company.employeeCount.toLocaleString("tr-TR")}{" "}
                çalışan)
              </option>
            ))}
          </select>
        </FormField>
        <FormField
          label="Tarama başlığı"
          htmlFor="screening-create-title"
          error={values.title.trim() === "" ? "Başlık zorunludur." : undefined}
        >
          <Input
            id="screening-create-title"
            value={values.title}
            onChange={(event) => onTitleChange(event.target.value)}
            placeholder="Örn: Atlas İnşaat A.Ş. İşe Giriş Taraması (15 Ara 2026)"
            className={cn(settingsInputClass, "h-9")}
          />
        </FormField>
      </div>

      <div className="mt-3">
        <p className="text-xs font-medium text-neutral-600 dark:text-neutral-300">
          Tarama türü
        </p>
        <div
          className="mt-1.5 grid grid-cols-2 gap-2.5"
          role="group"
          aria-label="Tarama türü"
        >
          {screeningTypeOptions.map((option) => {
            const isActiveOption = (values.type ?? "ise-giris") === option.id;
            const OptionIcon = option.icon;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => onTypeChange(option.id)}
                aria-pressed={isActiveOption}
                className={cn(
                  "flex flex-col items-center justify-center gap-0.5 rounded-xl border px-3 py-2 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:focus-visible:ring-blue-300/60",
                  isActiveOption
                    ? "border-blue-600 bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-600/25"
                    : "border-neutral-300 bg-white text-neutral-600 hover:border-blue-600/40 hover:text-blue-700 dark:border-white/10 dark:bg-white/5 dark:text-neutral-300 dark:hover:text-blue-300",
                )}
              >
                <span className="flex items-center gap-2 text-sm font-medium">
                  <OptionIcon className="size-4 shrink-0" />
                  <span className="truncate">{option.label}</span>
                </span>
                <span
                  className={cn(
                    "truncate text-[10px] leading-tight",
                    isActiveOption
                      ? "text-white/75"
                      : "text-neutral-400 dark:text-neutral-500",
                  )}
                >
                  {option.description}
                </span>
              </button>
            );
          })}
        </div>
        <p className="mt-1.5 text-[11px] text-neutral-500 dark:text-neutral-400 [@media(max-height:1000px)]:hidden">
          Başlık; firma, tarama türü ve başlangıç tarihine göre otomatik oluşur.
          Değiştirirseniz otomatik güncelleme durur.
        </p>
      </div>

      {selectedCompany ? (
        <div className="mt-3 rounded-2xl border border-blue-200 bg-gradient-to-r from-blue-50 to-white p-4 dark:border-white/10 dark:from-blue-500/10 dark:to-neutral-900">
          <div className="flex items-center gap-3">
            <CompanyLogo
              name={selectedCompany.name}
              logo={selectedCompany.logo}
              index={selectedCompany.id}
              className="size-10 rounded-2xl shadow-lg shadow-blue-600/20"
              textClassName="text-sm font-bold"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">
                {selectedCompany.name}
              </p>
              <p className="truncate text-xs text-neutral-500 dark:text-neutral-400">
                {selectedCompany.sector} • {selectedCompany.city} •{" "}
                {selectedCompany.employeeCount.toLocaleString("tr-TR")} çalışan
              </p>
            </div>
            <div className="hidden shrink-0 flex-col items-end gap-1 sm:flex">
              <span className="text-sm font-bold">%{coverage} kapsama</span>
              <span className="h-1.5 w-32 overflow-hidden rounded-full bg-neutral-200 dark:bg-white/10">
                <span
                  style={{ width: `${coverage}%` }}
                  className="block h-full rounded-full bg-gradient-to-r from-blue-600 to-indigo-500"
                />
              </span>
            </div>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 border-t border-neutral-100 pt-3 dark:border-white/5 sm:grid-cols-5">
            {[
              {
                label: "Çalışan",
                value: selectedCompany.employeeCount.toLocaleString("tr-TR"),
              },
              {
                label: "Taranan",
                value:
                  selectedCompany.screenedEmployees.toLocaleString("tr-TR"),
              },
              {
                label: "Kapsama",
                value: `%${coverage}`,
              },
              {
                label: "Yetkili",
                value: selectedCompany.contactName || "—",
              },
              {
                label: "Son Tarama",
                value: selectedCompany.lastScreening || "—",
              },
            ].map((stat) => (
              <div key={stat.label} className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-neutral-400 dark:text-neutral-500">
                  {stat.label}
                </p>
                <p className="truncate text-xs font-semibold tabular-nums">
                  {stat.value}
                </p>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      <p className="mt-3 rounded-xl border border-dashed border-neutral-300 bg-neutral-50/60 px-3 py-2 text-[11px] leading-4 text-neutral-500 dark:border-white/10 dark:bg-white/[0.03] dark:text-neutral-400">
        Tarama tarihi ve saatleri{" "}
        <strong className="font-semibold">Planlama</strong> adımında belirlenir;
        başlık, seçeceğiniz başlangıç tarihini otomatik içerir.
      </p>
    </div>
  );
}
