import { useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ModalShell } from "@/components/layout/ModalShell";
import { loadCompanies } from "@/features/companies/data/companies-data";
import type {
  DiscountType,
  Offer,
  OfferCondition,
  OfferStatus,
  OfferType,
} from "@/features/offers/data/offers-data";
import { offerTotals } from "@/features/offers/data/offers-data";
import {
  SettingsField,
  settingsInputClass,
  settingsSelectClass,
  settingsTextareaClass,
} from "@/features/settings/components/SettingsControls";
import {
  COMPANIES_SETTINGS_KEY,
  defaultCompaniesSettings,
  loadSettings,
} from "@/features/settings/data/settings-data";
import { loadTests } from "@/features/tests/data/tests-data";
import { addDaysIso, formatMoney, todayIso } from "@/lib/format";
import { cn } from "@/lib/utils";

export type OfferFormValues = {
  testItems?: Offer["testItems"];
  title?: string;
  companyName: string;
  packageName: string;
  employeeCount: string;
  unitPrice: string;
  vatRate: number;
  discountRate?: number;
  discountType?: DiscountType;
  discountAmount?: number;
  tests?: string[];
  offerType?: OfferType;
  offerDate?: string;
  coverLetter?: string;
  conditions?: OfferCondition[];
  validUntil: string;
  status: OfferStatus;
  notes: string;
};

function Field({
  label,
  htmlFor,
  error,
  className,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <SettingsField label={label} htmlFor={htmlFor} className={className}>
      {children}
      {error ? (
        <p
          role="alert"
          className="mt-1.5 text-xs text-red-600 dark:text-red-300"
        >
          {error}
        </p>
      ) : null}
    </SettingsField>
  );
}

export function OfferFormModal({
  initialOffer,
  defaultVatRate,
  currency,
  onClose,
  onSave,
}: {
  initialOffer: Offer | null;
  defaultVatRate: number;
  currency: string;
  onClose: () => void;
  onSave: (values: OfferFormValues) => void;
}) {
  const companies = loadCompanies();
  const testOptions = [
    "Genel Sağlık Taraması",
    "Kapsamlı Tarama Paketi",
    ...loadTests()
      .filter((test) => test.status === "aktif")
      .map((test) => test.name),
  ].filter((value, index, arr) => arr.indexOf(value) === index);

  const companiesPrefs = loadSettings(
    COMPANIES_SETTINGS_KEY,
    defaultCompaniesSettings,
  );
  const validityDays =
    Number.parseInt(companiesPrefs.offerValidityDays, 10) || 30;

  const [values, setValues] = useState<OfferFormValues>({
    title: initialOffer?.title ?? "",
    offerType: initialOffer?.offerType ?? "ise-giris",
    offerDate: initialOffer?.offerDate ?? todayIso(),
    coverLetter: initialOffer?.coverLetter ?? "",
    conditions: initialOffer?.conditions ?? [],
    companyName: initialOffer?.companyName ?? companies[0]?.name ?? "",
    packageName: initialOffer?.packageName ?? testOptions[0],
    employeeCount: initialOffer ? String(initialOffer.employeeCount) : "",
    unitPrice: initialOffer ? String(initialOffer.unitPrice) : "",
    vatRate: initialOffer?.vatRate ?? defaultVatRate,
    discountRate: initialOffer?.discountRate ?? 0,
    discountType: initialOffer?.discountType ?? "percent",
    discountAmount: initialOffer?.discountAmount ?? 0,
    tests: initialOffer?.tests ?? [],
    validUntil:
      initialOffer?.validUntil ?? addDaysIso(todayIso(), validityDays),
    status: initialOffer?.status ?? "taslak",
    notes: initialOffer?.notes ?? "",
  });
  const [countError, setCountError] = useState<string | null>(null);

  const isEditing = initialOffer !== null;

  function update<K extends keyof OfferFormValues>(
    key: K,
    value: OfferFormValues[K],
  ) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  const previewTotals = offerTotals({
    employeeCount: Number.parseInt(values.employeeCount, 10) || 0,
    unitPrice: Number.parseFloat(values.unitPrice.replace(",", ".")) || 0,
    vatRate: values.vatRate,
    discountRate: values.discountRate ?? 0,
    discountType: values.discountType,
    discountAmount: values.discountAmount ?? 0,
  });

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();

    const employees = Number.parseInt(values.employeeCount, 10) || 0;
    if (employees <= 0) {
      setCountError("Kişi sayısı 0'dan büyük olmalıdır.");
      return;
    }
    setCountError(null);

    onSave({ ...values, companyName: values.companyName.trim() });
  }

  return (
    <ModalShell
      title={isEditing ? "Teklifi Düzenle" : "Yeni Teklif"}
      description="Teklif tutarı kişi sayısı, birim fiyat ve KDV ile otomatik hesaplanır."
      onClose={onClose}
      wide
    >
      <form onSubmit={handleSubmit} noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Firma" htmlFor="offer-company">
            <select
              id="offer-company"
              value={values.companyName}
              onChange={(event) => update("companyName", event.target.value)}
              className={settingsSelectClass}
            >
              {companies.map((company) => (
                <option key={company.id} value={company.name}>
                  {company.name}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Paket / Test" htmlFor="offer-package">
            <select
              id="offer-package"
              value={values.packageName}
              onChange={(event) => update("packageName", event.target.value)}
              className={settingsSelectClass}
            >
              {testOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </Field>

          <Field
            label="Kişi sayısı"
            htmlFor="offer-employees"
            error={countError ?? undefined}
          >
            <Input
              id="offer-employees"
              type="number"
              min={0}
              inputMode="numeric"
              value={values.employeeCount}
              onChange={(event) => update("employeeCount", event.target.value)}
              placeholder="0"
              className={settingsInputClass}
            />
          </Field>

          <Field label="Birim fiyat (₺)" htmlFor="offer-unit-price">
            <Input
              id="offer-unit-price"
              type="number"
              min={0}
              step="0.01"
              inputMode="decimal"
              value={values.unitPrice}
              onChange={(event) => update("unitPrice", event.target.value)}
              placeholder="850"
              className={settingsInputClass}
            />
          </Field>

          <Field label="KDV oranı" htmlFor="offer-vat">
            <select
              id="offer-vat"
              value={values.vatRate}
              onChange={(event) =>
                update("vatRate", Number(event.target.value))
              }
              className={settingsSelectClass}
            >
              <option value={1}>%1</option>
              <option value={10}>%10</option>
              <option value={20}>%20</option>
            </select>
          </Field>

          <Field label="Geçerlilik tarihi" htmlFor="offer-valid-until">
            <Input
              id="offer-valid-until"
              required
              min={values.offerDate}
              type="date"
              value={values.validUntil}
              onChange={(event) => update("validUntil", event.target.value)}
              className={cn(settingsInputClass, "dark:[color-scheme:dark]")}
            />
          </Field>

          <Field label="Durum" htmlFor="offer-status">
            <select
              id="offer-status"
              value={values.status}
              onChange={(event) =>
                update("status", event.target.value as OfferStatus)
              }
              className={settingsSelectClass}
            >
              <option value="taslak">Taslak</option>
              <option value="beklemede">Beklemede</option>
              <option value="kabul">Kabul Edildi</option>
              <option value="reddedildi">Reddedildi</option>
            </select>
          </Field>

          <div className="rounded-2xl bg-neutral-50 p-3.5 text-xs dark:bg-white/5 sm:col-span-2">
            <div className="flex items-center justify-between text-neutral-500 dark:text-neutral-400">
              <span>Ara toplam</span>
              <span>{formatMoney(previewTotals.subtotal, currency)}</span>
            </div>
            {(
              (values.discountType ?? "percent") === "amount"
                ? (values.discountAmount ?? 0) > 0
                : (values.discountRate ?? 0) > 0
            ) ? (
              <div className="mt-1.5 flex items-center justify-between text-neutral-500 dark:text-neutral-400">
                <span>
                  İndirim
                  {(values.discountType ?? "percent") === "percent"
                    ? ` (%${values.discountRate ?? 0})`
                    : ""}
                </span>
                <span>
                  -{formatMoney(previewTotals.discountAmount, currency)}
                </span>
              </div>
            ) : null}
            <div className="mt-1.5 flex items-center justify-between text-neutral-500 dark:text-neutral-400">
              <span>KDV (%{values.vatRate})</span>
              <span>{formatMoney(previewTotals.vatAmount, currency)}</span>
            </div>
            <div className="mt-2 flex items-center justify-between border-t border-neutral-200 pt-2 text-sm font-bold dark:border-white/10">
              <span>Genel toplam</span>
              <span>{formatMoney(previewTotals.grandTotal, currency)}</span>
            </div>
          </div>

          <Field label="Notlar" htmlFor="offer-notes" className="sm:col-span-2">
            <textarea
              id="offer-notes"
              rows={2}
              value={values.notes}
              onChange={(event) => update("notes", event.target.value)}
              placeholder="İsteğe bağlı notlar"
              className={cn(settingsTextareaClass, "resize-none")}
            />
          </Field>
        </div>

        <div className="mt-6 flex justify-end gap-2.5">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            className="h-10 rounded-xl px-4"
          >
            Vazgeç
          </Button>
          <Button
            type="submit"
            className="h-10 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-5 shadow-lg shadow-blue-600/25 hover:from-blue-500 hover:to-indigo-500"
          >
            {isEditing ? "Değişiklikleri Kaydet" : "Teklifi Kaydet"}
          </Button>
        </div>
      </form>
    </ModalShell>
  );
}
