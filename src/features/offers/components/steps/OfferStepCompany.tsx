import { CalendarCheck, UserPlus } from "lucide-react";

import { FormField } from "@/components/layout/FormField";
import { Input } from "@/components/ui/input";
import { CompanyLogo } from "@/features/companies/components/CompanyLogo";
import type { Company } from "@/features/companies/data/companies-data";
import type { OfferFormValues } from "@/features/offers/components/OfferFormModal";
import {
  offerTypeLabels,
  type OfferType,
} from "@/features/offers/data/offers-data";
import {
  settingsInputClass,
  settingsSelectClass,
} from "@/features/settings/components/SettingsControls";
import { cn } from "@/lib/utils";

const offerTypeOptions: {
  id: OfferType;
  label: string;
  icon: typeof UserPlus;
}[] = [
  { id: "ise-giris", label: offerTypeLabels["ise-giris"], icon: UserPlus },
  { id: "periyodik", label: offerTypeLabels.periyodik, icon: CalendarCheck },
];

export function OfferStepCompany({
  companies,
  values,
  selectedCompany,
  coverage,
  employeeNumber,
  onCompanyChange,
  onOfferTypeChange,
  onOfferDateChange,
  onTitleChange,
  onFieldChange,
}: {
  companies: Company[];
  values: OfferFormValues;
  selectedCompany: Company | undefined;
  coverage: number;
  employeeNumber: number;
  onCompanyChange: (name: string) => void;
  onOfferTypeChange: (type: OfferType) => void;
  onOfferDateChange: (date: string) => void;
  onTitleChange: (title: string) => void;
  onFieldChange: <K extends keyof OfferFormValues>(
    key: K,
    value: OfferFormValues[K],
  ) => void;
}) {
  return (
    <div>
      <h2 className="text-[15px] font-semibold">Firma Bilgileri</h2>
      <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
        Teklifin verileceği firmayı seçin; çalışan sayısı ve tarama kapsamı
        firmadan otomatik gelir, dilerseniz değiştirebilirsiniz.
      </p>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <FormField label="Firma" htmlFor="offer-create-company">
          <select
            id="offer-create-company"
            value={values.companyName}
            onChange={(event) => onCompanyChange(event.target.value)}
            className={settingsSelectClass}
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
          label="Kişi sayısı"
          htmlFor="offer-create-employees"
          error={
            employeeNumber <= 0
              ? "Kişi sayısı 0'dan büyük olmalıdır."
              : undefined
          }
        >
          <Input
            id="offer-create-employees"
            type="number"
            min={0}
            inputMode="numeric"
            value={values.employeeCount}
            onChange={(event) =>
              onFieldChange("employeeCount", event.target.value)
            }
            placeholder="0"
            className={settingsInputClass}
          />
        </FormField>
      </div>

      <div className="mt-4">
        <p className="text-xs font-medium text-neutral-600 dark:text-neutral-300">
          Teklif türü
        </p>
        <div
          className="mt-2 grid grid-cols-2 gap-2.5"
          role="group"
          aria-label="Teklif türü"
        >
          {offerTypeOptions.map((option) => {
            const isActiveOption =
              (values.offerType ?? "ise-giris") === option.id;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => onOfferTypeChange(option.id)}
                aria-pressed={isActiveOption}
                className={cn(
                  "flex h-11 items-center justify-center gap-2 rounded-xl border px-3 text-[13px] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:focus-visible:ring-blue-300/60",
                  isActiveOption
                    ? "border-blue-600 bg-blue-600 text-white shadow-lg shadow-blue-600/25 dark:border-blue-500 dark:bg-blue-500"
                    : "border-neutral-300 bg-white text-neutral-600 hover:border-blue-600/40 hover:text-blue-700 dark:border-white/10 dark:bg-white/5 dark:text-neutral-300 dark:hover:text-blue-300",
                )}
              >
                <option.icon className="size-4" />
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <FormField label="Teklif tarihi" htmlFor="offer-create-date">
          <Input
            id="offer-create-date"
            type="date"
            value={values.offerDate ?? ""}
            onChange={(event) => onOfferDateChange(event.target.value)}
            className={cn(settingsInputClass, "dark:[color-scheme:dark]")}
          />
        </FormField>
        <FormField label="Geçerlilik tarihi" htmlFor="offer-create-valid-until">
          <Input
            id="offer-create-valid-until"
            type="date"
            value={values.validUntil}
            onChange={(event) =>
              onFieldChange("validUntil", event.target.value)
            }
            className={cn(settingsInputClass, "dark:[color-scheme:dark]")}
          />
        </FormField>
      </div>

      <div className="mt-4">
        <FormField
          label="Teklif başlığı"
          htmlFor="offer-create-title"
          error={
            (values.title ?? "").trim() === ""
              ? "Teklif başlığı boş olamaz."
              : undefined
          }
        >
          <Input
            id="offer-create-title"
            value={values.title ?? ""}
            onChange={(event) => onTitleChange(event.target.value)}
            placeholder="Örn: Atlas İnşaat A.Ş. İşe Giriş Teklifi"
            className={settingsInputClass}
          />
        </FormField>
        <p className="mt-1.5 text-[11px] text-neutral-500 dark:text-neutral-400">
          Başlık; firma, teklif türü ve tarihe göre otomatik oluşur.
          Değiştirirseniz otomatik güncelleme durur.
        </p>
      </div>

      {selectedCompany ? (
        <div className="mt-4 flex items-center gap-3 rounded-2xl border border-neutral-200 p-4 dark:border-white/10">
          <CompanyLogo
            name={selectedCompany.name}
            logo={selectedCompany.logo}
            index={selectedCompany.id}
            className="size-11 rounded-2xl shadow-lg shadow-blue-600/20"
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
            <span className="h-1.5 w-28 overflow-hidden rounded-full bg-neutral-200 dark:bg-white/10">
              <span
                style={{ width: `${coverage}%` }}
                className="block h-full rounded-full bg-gradient-to-r from-blue-600 to-indigo-500"
              />
            </span>
            <span className="text-[11px] text-neutral-500 dark:text-neutral-400">
              Yetkili: {selectedCompany.contactName} • Son tarama:{" "}
              {selectedCompany.lastScreening}
            </span>
          </div>
        </div>
      ) : null}
    </div>
  );
}
