import { useState, type ReactNode } from "react";

import { Building2, FileText, Mail, PenLine, Phone } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  SettingsField,
  settingsInputClass,
  settingsSelectClass,
  settingsTextareaClass,
} from "@/features/settings/components/SettingsControls";
import {
  ORGANIZATION_STORAGE_KEY,
  defaultOrganization,
  loadSettings,
  organizationPdfInfo,
  saveSettings,
  type OrganizationSettings as OrganizationSettingsType,
} from "@/features/settings/data/settings-data";
import { cn } from "@/lib/utils";

const sectorOptions = [
  "İnşaat",
  "Üretim",
  "Sağlık",
  "Lojistik",
  "Perakende",
  "Diğer",
];

function SectionCard({
  icon,
  title,
  description,
  children,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-neutral-200 p-4 dark:border-white/10">
      <div className="flex items-center gap-2">
        <span className="flex size-8 items-center justify-center rounded-lg bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
          {icon}
        </span>
        <div className="min-w-0">
          <h3 className="text-sm font-semibold leading-tight">{title}</h3>
          <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
            {description}
          </p>
        </div>
      </div>
      <div className="mt-3.5">{children}</div>
    </section>
  );
}

export function OrganizationSettings() {
  const [form, setForm] = useState<OrganizationSettingsType>(() =>
    loadSettings(ORGANIZATION_STORAGE_KEY, defaultOrganization),
  );

  function update(key: keyof OrganizationSettingsType, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function handleSave() {
    saveSettings(ORGANIZATION_STORAGE_KEY, form);
    toast.success("Kurum bilgileri kaydedildi", {
      description: "Bilgiler teklif ve tarama PDF'lerinde kullanılacak.",
    });
  }

  const pdfInfo = organizationPdfInfo(form);
  const signatureLine = [pdfInfo.authorizedName, pdfInfo.authorizedTitle]
    .filter(Boolean)
    .join(" • ");

  return (
    <div>
      <h2 className="text-lg font-semibold">Kurum Bilgileri</h2>
      <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
        Kurumunuzun bilgilerini düzenleyin; bu bilgiler teklif ve tarama
        PDF'lerinin üstbilgisinde, imza bloğunda ve altbilgisinde kullanılır.
      </p>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          handleSave();
        }}
        className="mt-5 flex flex-col gap-4"
      >
        <SectionCard
          icon={<Building2 className="size-4" />}
          title="Kurum Kimliği"
          description="PDF üstbilgisinde ve resmî belgelerde görünen bilgiler"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <SettingsField label="Kurum adı" htmlFor="settings-company">
              <Input
                id="settings-company"
                value={form.company}
                onChange={(event) => update("company", event.target.value)}
                placeholder="Kurum unvanı"
                className={settingsInputClass}
              />
            </SettingsField>

            <SettingsField label="Sektör" htmlFor="settings-sector">
              <select
                id="settings-sector"
                value={form.sector}
                onChange={(event) => update("sector", event.target.value)}
                className={settingsSelectClass}
              >
                {sectorOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </SettingsField>

            <SettingsField label="Vergi dairesi" htmlFor="settings-tax-office">
              <Input
                id="settings-tax-office"
                value={form.taxOffice}
                onChange={(event) => update("taxOffice", event.target.value)}
                placeholder="Örn: Kadıköy"
                className={settingsInputClass}
              />
            </SettingsField>

            <SettingsField label="Vergi numarası" htmlFor="settings-tax-no">
              <Input
                id="settings-tax-no"
                inputMode="numeric"
                value={form.taxNo}
                onChange={(event) => update("taxNo", event.target.value)}
                placeholder="10 haneli vergi numarası"
                className={settingsInputClass}
              />
            </SettingsField>

            <SettingsField label="Çalışan sayısı" htmlFor="settings-employees">
              <Input
                id="settings-employees"
                inputMode="numeric"
                value={form.employeeCount}
                onChange={(event) =>
                  update("employeeCount", event.target.value)
                }
                placeholder="248"
                className={settingsInputClass}
              />
            </SettingsField>
          </div>
        </SectionCard>

        <SectionCard
          icon={<Phone className="size-4" />}
          title="İletişim Bilgileri"
          description="PDF altbilgisinde ve iletişim satırında görünür"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <SettingsField label="Telefon" htmlFor="settings-phone">
              <Input
                id="settings-phone"
                type="tel"
                value={form.phone}
                onChange={(event) => update("phone", event.target.value)}
                placeholder="0216 000 00 00"
                className={settingsInputClass}
              />
            </SettingsField>

            <SettingsField label="E-posta" htmlFor="settings-email">
              <Input
                id="settings-email"
                type="email"
                value={form.email}
                onChange={(event) => update("email", event.target.value)}
                placeholder="info@kurumunuz.com"
                className={settingsInputClass}
              />
            </SettingsField>

            <SettingsField label="Web sitesi" htmlFor="settings-website">
              <Input
                id="settings-website"
                value={form.website}
                onChange={(event) => update("website", event.target.value)}
                placeholder="www.kurumunuz.com"
                className={settingsInputClass}
              />
            </SettingsField>

            <SettingsField
              label="Şube adresi"
              htmlFor="settings-address"
              className="sm:col-span-2"
            >
              <textarea
                id="settings-address"
                rows={2}
                value={form.address}
                onChange={(event) => update("address", event.target.value)}
                placeholder="Kurumun açık adresi"
                className={cn(settingsTextareaClass, "resize-none")}
              />
            </SettingsField>
          </div>
        </SectionCard>

        <SectionCard
          icon={<PenLine className="size-4" />}
          title="Yetkili / İmza"
          description="PDF imza bloğunda görünen yetkili bilgisi"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <SettingsField
              label="Yetkili adı soyadı"
              htmlFor="settings-authorized-name"
            >
              <Input
                id="settings-authorized-name"
                value={form.authorizedName}
                onChange={(event) =>
                  update("authorizedName", event.target.value)
                }
                placeholder="Örn: Dr. Ayşe Yılmaz"
                className={settingsInputClass}
              />
            </SettingsField>

            <SettingsField
              label="Yetkili unvanı"
              htmlFor="settings-authorized-title"
            >
              <Input
                id="settings-authorized-title"
                value={form.authorizedTitle}
                onChange={(event) =>
                  update("authorizedTitle", event.target.value)
                }
                placeholder="Örn: İşyeri Hekimi / Müdür"
                className={settingsInputClass}
              />
            </SettingsField>
          </div>
        </SectionCard>

        <SectionCard
          icon={<FileText className="size-4" />}
          title="PDF Önizleme"
          description="Kaydettikçe belgelerinizde görünecek canlı önizleme"
        >
          <div className="overflow-hidden rounded-xl border border-neutral-200 dark:border-white/10">
            <div className="bg-[#172554] px-4 py-3">
              <p
                className={cn(
                  "truncate font-bold text-white",
                  pdfInfo.name.length > 22
                    ? "text-sm"
                    : pdfInfo.name.length > 14
                      ? "text-base"
                      : "text-lg",
                )}
                title={pdfInfo.name}
              >
                {pdfInfo.name}
              </p>
              <p
                className="mt-0.5 truncate text-[10px] font-semibold tracking-wide text-blue-200"
                title={pdfInfo.contactLine}
              >
                {pdfInfo.contactLine || "MOBİL SAĞLIK TARAMA ÇÖZÜMLERİ"}
              </p>
            </div>
            <div className="flex items-end justify-between gap-3 bg-neutral-50 px-4 py-3 dark:bg-white/5">
              <div className="min-w-0">
                <div className="h-px w-36 bg-neutral-300 dark:bg-white/20" />
                <p className="mt-1.5 truncate text-xs font-semibold">
                  {pdfInfo.name}
                </p>
                <p className="truncate text-[10px] text-neutral-500 dark:text-neutral-400">
                  {signatureLine || "Yetkili / İmza"}
                </p>
              </div>
              <p className="flex shrink-0 items-center gap-1 text-[10px] text-neutral-400">
                <Mail className="size-3" />
                {pdfInfo.taxLine || "osgbhub üzerinden oluşturulur"}
              </p>
            </div>
          </div>
        </SectionCard>

        <div className="flex justify-end">
          <Button
            type="submit"
            className="h-10 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-5 shadow-lg shadow-blue-600/25 hover:from-blue-500 hover:to-indigo-500"
          >
            Kaydet
          </Button>
        </div>
      </form>
    </div>
  );
}
