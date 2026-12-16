import { CalendarCheck, UserPlus, type LucideIcon } from "lucide-react";

import { FormField } from "@/components/layout/FormField";
import { Input } from "@/components/ui/input";
import { CompanyLogo } from "@/features/companies/components/CompanyLogo";
import type { Company } from "@/features/companies/data/companies-data";
import type { ScreeningFormValues } from "@/features/screenings/components/ScreeningFormModal";
import { ScreeningSchedulePicker } from "@/features/screenings/components/steps/ScreeningSchedulePicker";
import type { ScreeningType } from "@/features/screenings/data/screenings-data";
import {
  settingsInputClass,
  settingsSelectClass,
} from "@/features/settings/components/SettingsControls";
import { cn } from "@/lib/utils";

const screeningTypeOptions: {
  id: ScreeningType;
  label: string;
  icon: LucideIcon;
}[] = [
  { id: "ise-giris", label: "İşe Giriş", icon: UserPlus },
  { id: "periyodik", label: "Periyodik Muayene", icon: CalendarCheck },
];

export function ScreeningStepCompany({
  companies,
  values,
  selectedCompany,
  coverage,
  durationNumber,
  onCompanyChange,
  onTitleChange,
  onTypeChange,
  onFieldChange,
}: {
  companies: Company[];
  values: ScreeningFormValues;
  selectedCompany: Company | undefined;
  coverage: number;
  durationNumber: number;
  onCompanyChange: (name: string) => void;
  onTitleChange: (title: string) => void;
  onTypeChange: (type: ScreeningType) => void;
  onFieldChange: <K extends keyof ScreeningFormValues>(
    key: K,
    value: ScreeningFormValues[K],
  ) => void;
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
                  "flex h-10 items-center justify-center gap-2 rounded-xl border px-3 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:focus-visible:ring-blue-300/60",
                  isActiveOption
                    ? "border-blue-600 bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-600/25"
                    : "border-neutral-300 bg-white text-neutral-600 hover:border-blue-600/40 hover:text-blue-700 dark:border-white/10 dark:bg-white/5 dark:text-neutral-300 dark:hover:text-blue-300",
                )}
              >
                <OptionIcon className="size-4 shrink-0" />
                <span className="truncate">{option.label}</span>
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
        <div className="mt-3 flex items-center gap-3 rounded-2xl border border-neutral-200 p-3 dark:border-white/10 [@media(max-height:1000px)]:hidden">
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
            <span className="text-[11px] text-neutral-500 dark:text-neutral-400">
              {selectedCompany.screenedEmployees.toLocaleString("tr-TR")}{" "}
              çalışan tarandı
            </span>
          </div>
        </div>
      ) : null}

      <ScreeningSchedulePicker
        values={values}
        durationNumber={durationNumber}
        idPrefix="screening-step1-schedule"
        onFieldChange={onFieldChange}
      />
    </div>
  );
}
