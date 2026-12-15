import { useState, type ReactNode } from "react";

import { X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  companySectors,
  type Company,
  type CompanyStatus,
} from "@/features/companies/data/companies-data";
import {
  settingsInputClass,
  settingsSelectClass,
  settingsTextareaClass,
} from "@/features/settings/components/SettingsControls";
import { cn } from "@/lib/utils";

export type CompanyFormValues = {
  name: string;
  sector: string;
  city: string;
  contactName: string;
  phone: string;
  email: string;
  employeeCount: string;
  screenedEmployees: string;
  status: CompanyStatus;
  notes: string;
};

function FormField({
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
    <div className={className}>
      <label
        htmlFor={htmlFor}
        className="text-[13px] font-medium text-neutral-700 dark:text-neutral-200"
      >
        {label}
      </label>
      <div className="mt-1.5">{children}</div>
      {error ? (
        <p
          role="alert"
          className="mt-1.5 text-xs text-red-600 dark:text-red-300"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function CompanyFormModal({
  initialCompany,
  defaultStatus,
  onClose,
  onSave,
}: {
  initialCompany: Company | null;
  defaultStatus: CompanyStatus;
  onClose: () => void;
  onSave: (values: CompanyFormValues) => void;
}) {
  const [values, setValues] = useState<CompanyFormValues>({
    name: initialCompany?.name ?? "",
    sector: initialCompany?.sector ?? companySectors[0],
    city: initialCompany?.city ?? "",
    contactName: initialCompany?.contactName ?? "",
    phone: initialCompany?.phone ?? "",
    email: initialCompany?.email ?? "",
    employeeCount: initialCompany ? String(initialCompany.employeeCount) : "",
    screenedEmployees: initialCompany
      ? String(initialCompany.screenedEmployees ?? "")
      : "",
    status: initialCompany?.status ?? defaultStatus,
    notes: initialCompany?.notes ?? "",
  });
  const [nameError, setNameError] = useState<string | null>(null);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [screenedError, setScreenedError] = useState<string | null>(null);

  const isEditing = initialCompany !== null;

  function update<K extends keyof CompanyFormValues>(
    key: K,
    value: CompanyFormValues[K],
  ) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();

    let valid = true;
    if (values.name.trim().length < 2) {
      setNameError("Firma adı gerekli (en az 2 karakter).");
      valid = false;
    } else {
      setNameError(null);
    }

    const email = values.email.trim();
    if (email && !/^\S+@\S+\.\S+$/.test(email)) {
      setEmailError("Geçerli bir e-posta adresi girin.");
      valid = false;
    } else {
      setEmailError(null);
    }

    const employees = Number.parseInt(values.employeeCount, 10) || 0;
    const screened = Number.parseInt(values.screenedEmployees, 10) || 0;
    if (screened < 0 || (employees > 0 && screened > employees)) {
      setScreenedError(
        "Taranan çalışan sayısı toplam çalışandan fazla olamaz.",
      );
      valid = false;
    } else {
      setScreenedError(null);
    }

    if (!valid) {
      return;
    }

    onSave({ ...values, name: values.name.trim(), email });
  }

  return (
    <div className="fixed inset-0 z-[60] grid place-items-center p-4">
      <button
        type="button"
        aria-label="Kapat"
        onClick={onClose}
        className="absolute inset-0 bg-neutral-950/50 backdrop-blur-sm"
      />
      <div className="animate-in fade-in zoom-in-95 slide-in-from-bottom-3 relative max-h-[92dvh] w-full max-w-xl overflow-y-auto rounded-[24px] border border-neutral-200 bg-white p-5 shadow-2xl duration-300 [scrollbar-width:none] dark:border-white/10 dark:bg-neutral-900 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold">
              {isEditing ? "Firmayı Düzenle" : "Yeni Firma Ekle"}
            </h2>
            <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
              Firma bilgilerini doldurun, değişiklikler anında listeye yansır.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Kapat"
            className="flex size-9 shrink-0 items-center justify-center rounded-lg text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:text-neutral-400 dark:hover:bg-white/10 dark:hover:text-white"
          >
            <X className="size-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              label="Firma adı"
              htmlFor="company-name"
              error={nameError ?? undefined}
              className="sm:col-span-2"
            >
              <Input
                id="company-name"
                value={values.name}
                onChange={(event) => update("name", event.target.value)}
                placeholder="Firma unvanı"
                className={settingsInputClass}
              />
            </FormField>

            <FormField label="Sektör" htmlFor="company-sector">
              <select
                id="company-sector"
                value={values.sector}
                onChange={(event) => update("sector", event.target.value)}
                className={settingsSelectClass}
              >
                {companySectors.map((sector) => (
                  <option key={sector} value={sector}>
                    {sector}
                  </option>
                ))}
              </select>
            </FormField>

            <FormField label="Şehir" htmlFor="company-city">
              <Input
                id="company-city"
                value={values.city}
                onChange={(event) => update("city", event.target.value)}
                placeholder="İstanbul"
                className={settingsInputClass}
              />
            </FormField>

            <FormField label="Yetkili kişi" htmlFor="company-contact">
              <Input
                id="company-contact"
                value={values.contactName}
                onChange={(event) => update("contactName", event.target.value)}
                placeholder="Ad Soyad"
                className={settingsInputClass}
              />
            </FormField>

            <FormField label="Telefon" htmlFor="company-phone">
              <Input
                id="company-phone"
                type="tel"
                value={values.phone}
                onChange={(event) => update("phone", event.target.value)}
                placeholder="0212 000 00 00"
                className={settingsInputClass}
              />
            </FormField>

            <FormField
              label="E-posta"
              htmlFor="company-email"
              error={emailError ?? undefined}
              className="sm:col-span-2"
            >
              <Input
                id="company-email"
                type="email"
                value={values.email}
                onChange={(event) => update("email", event.target.value)}
                placeholder="info@firma.com"
                className={settingsInputClass}
              />
            </FormField>

            <FormField label="Çalışan sayısı" htmlFor="company-employees">
              <Input
                id="company-employees"
                type="number"
                min={0}
                inputMode="numeric"
                value={values.employeeCount}
                onChange={(event) =>
                  update("employeeCount", event.target.value)
                }
                placeholder="0"
                className={settingsInputClass}
              />
            </FormField>

            <FormField
              label="Taranan çalışan"
              htmlFor="company-screened"
              error={screenedError ?? undefined}
            >
              <Input
                id="company-screened"
                type="number"
                min={0}
                inputMode="numeric"
                value={values.screenedEmployees}
                onChange={(event) =>
                  update("screenedEmployees", event.target.value)
                }
                placeholder="0"
                className={settingsInputClass}
              />
            </FormField>

            <FormField label="Durum" htmlFor="company-status">
              <select
                id="company-status"
                value={values.status}
                onChange={(event) =>
                  update("status", event.target.value as CompanyStatus)
                }
                className={settingsSelectClass}
              >
                <option value="aktif">Aktif</option>
                <option value="teklif">Teklif Aşamasında</option>
                <option value="pasif">Pasif</option>
              </select>
            </FormField>

            <FormField
              label="Notlar"
              htmlFor="company-notes"
              className="sm:col-span-2"
            >
              <textarea
                id="company-notes"
                rows={2}
                value={values.notes}
                onChange={(event) => update("notes", event.target.value)}
                placeholder="İsteğe bağlı notlar"
                className={cn(settingsTextareaClass, "resize-none")}
              />
            </FormField>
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
              {isEditing ? "Değişiklikleri Kaydet" : "Firmayı Kaydet"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
