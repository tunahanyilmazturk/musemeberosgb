import { useState, type ReactNode } from "react";

import {
  Building2,
  FileText,
  Mail,
  PenLine,
  Phone,
  Trash2,
  Upload,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  SettingsField,
  settingsInputClass,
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

const MAX_LOGO_BYTES = 5 * 1024 * 1024;
const MAX_LOGO_DIMENSION = 320;
const ALLOWED_LOGO_TYPES = ["image/png", "image/jpeg", "image/webp"];

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Dosya okunamadı."));
    reader.readAsDataURL(file);
  });
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Görsel okunamadı."));
    image.src = src;
  });
}

async function processLogoFile(file: File): Promise<string> {
  if (!ALLOWED_LOGO_TYPES.includes(file.type)) {
    throw new Error("Yalnızca PNG, JPG veya WebP dosyaları desteklenir.");
  }
  if (file.size > MAX_LOGO_BYTES) {
    throw new Error("Logo dosyası 5 MB'tan büyük olamaz.");
  }
  const dataUrl = await readFileAsDataUrl(file);
  let image: HTMLImageElement;
  try {
    image = await loadImageElement(dataUrl);
  } catch {
    throw new Error("Görsel okunamadı. Lütfen başka bir dosya deneyin.");
  }
  const scale = Math.min(
    1,
    MAX_LOGO_DIMENSION / Math.max(image.naturalWidth, image.naturalHeight),
  );
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error("Görsel işlenemedi.");
  }
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/png");
}

function SectionCard({
  icon,
  title,
  description,
  children,
  className,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        "rounded-2xl border border-neutral-200 p-3.5 dark:border-white/10",
        className,
      )}
    >
      <div className="flex items-center gap-2">
        <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
          {icon}
        </span>
        <div className="min-w-0">
          <h3 className="truncate text-[13px] font-semibold leading-tight">
            {title}
          </h3>
          <p className="truncate text-[11px] text-neutral-500 dark:text-neutral-400">
            {description}
          </p>
        </div>
      </div>
      <div className="mt-3">{children}</div>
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
      description: "OSGB bilgileri teklif ve tarama PDF'lerinde kullanılacak.",
    });
  }

  const [isDraggingLogo, setIsDraggingLogo] = useState(false);

  async function handleLogoFile(file: File | undefined) {
    if (!file) {
      return;
    }
    try {
      const dataUrl = await processLogoFile(file);
      if (dataUrl.length > 900_000) {
        throw new Error(
          "Logo işlendikten sonra çok büyük kaldı; daha küçük bir görsel deneyin.",
        );
      }
      update("logo", dataUrl);
      toast.success("Logo eklendi", {
        description: "Kaydettiğinizde PDF'lerde görünecek.",
      });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Logo yüklenemedi.");
    }
  }

  const pdfInfo = organizationPdfInfo(form);
  const signatureLine = [pdfInfo.authorizedName, pdfInfo.authorizedTitle]
    .filter(Boolean)
    .join(" • ");

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="shrink-0">
        <h2 className="text-lg font-semibold">Kurum Bilgileri</h2>
        <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
          OSGB'nizin belge ve iletişim bilgileri; teklif ve tarama PDF'lerinin
          üstbilgisinde, imza bloğunda ve altbilgisinde kullanılır.
        </p>
      </div>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          handleSave();
        }}
        className="mt-4 flex min-h-0 flex-1 flex-col"
      >
        <div className="grid min-h-0 flex-1 content-start gap-3 lg:grid-cols-3">
          <div className="flex flex-col gap-3">
            <SectionCard
              icon={<Building2 className="size-4" />}
              title="OSGB Kimliği"
              description="Resmî belgelerde görünen unvan ve belge bilgileri"
            >
              <div
                onDragOver={(event) => {
                  event.preventDefault();
                  setIsDraggingLogo(true);
                }}
                onDragLeave={() => setIsDraggingLogo(false)}
                onDrop={(event) => {
                  event.preventDefault();
                  setIsDraggingLogo(false);
                  void handleLogoFile(event.dataTransfer.files?.[0]);
                }}
                className={cn(
                  "flex items-center gap-3 rounded-xl border border-dashed p-2.5 transition",
                  isDraggingLogo
                    ? "border-blue-600 bg-blue-600/5 dark:border-blue-400 dark:bg-blue-400/10"
                    : "border-neutral-300 dark:border-white/15",
                )}
              >
                <span className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-neutral-200 bg-white dark:border-white/10 dark:bg-white/5">
                  {form.logo ? (
                    <img
                      src={form.logo}
                      alt="Kurum logosu"
                      className="max-h-full max-w-full object-contain p-1"
                    />
                  ) : (
                    <Building2 className="size-6 text-neutral-300 dark:text-neutral-600" />
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-xs font-semibold">
                    Kurum Logosu
                  </span>
                  <span className="block truncate text-[11px] text-neutral-400 dark:text-neutral-500">
                    PNG, JPG veya WebP • en fazla 5 MB • buraya sürükleyip
                    bırakın
                  </span>
                </span>
                <label className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-3 text-xs font-semibold text-white shadow-lg shadow-blue-600/25 transition hover:from-blue-500 hover:to-indigo-500">
                  <Upload className="size-4" />
                  Logo Yükle
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="hidden"
                    aria-label="Kurum logosu yükle"
                    onChange={(event) => {
                      void handleLogoFile(event.target.files?.[0]);
                      event.target.value = "";
                    }}
                  />
                </label>
                {form.logo ? (
                  <button
                    type="button"
                    onClick={() => update("logo", "")}
                    aria-label="Logoyu kaldır"
                    title="Logoyu kaldır"
                    className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-neutral-300 bg-white text-neutral-500 transition hover:border-red-400 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/40 dark:border-white/10 dark:bg-white/5 dark:text-neutral-300 dark:hover:text-red-300"
                  >
                    <Trash2 className="size-4" />
                  </button>
                ) : null}
              </div>

              <div className="grid gap-3">
                <SettingsField label="OSGB adı" htmlFor="settings-company">
                  <Input
                    id="settings-company"
                    value={form.company}
                    onChange={(event) => update("company", event.target.value)}
                    placeholder="Örn: Demo OSGB"
                    className={cn(settingsInputClass, "h-9")}
                  />
                </SettingsField>

                <div className="grid grid-cols-2 gap-3">
                  <SettingsField
                    label="Yetki belge no"
                    htmlFor="settings-yetki-no"
                  >
                    <Input
                      id="settings-yetki-no"
                      value={form.yetkiNo}
                      onChange={(event) =>
                        update("yetkiNo", event.target.value)
                      }
                      placeholder="Belge no"
                      className={cn(settingsInputClass, "h-9")}
                    />
                  </SettingsField>
                  <SettingsField
                    label="Hizmet bölgesi"
                    htmlFor="settings-sector"
                  >
                    <Input
                      id="settings-sector"
                      value={form.sector}
                      onChange={(event) => update("sector", event.target.value)}
                      placeholder="Örn: Marmara Bölgesi"
                      className={cn(settingsInputClass, "h-9")}
                    />
                  </SettingsField>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <SettingsField
                    label="Vergi dairesi"
                    htmlFor="settings-tax-office"
                  >
                    <Input
                      id="settings-tax-office"
                      value={form.taxOffice}
                      onChange={(event) =>
                        update("taxOffice", event.target.value)
                      }
                      placeholder="Örn: Kadıköy"
                      className={cn(settingsInputClass, "h-9")}
                    />
                  </SettingsField>
                  <SettingsField label="Vergi no" htmlFor="settings-tax-no">
                    <Input
                      id="settings-tax-no"
                      inputMode="numeric"
                      value={form.taxNo}
                      onChange={(event) => update("taxNo", event.target.value)}
                      placeholder="10 haneli"
                      className={cn(settingsInputClass, "h-9")}
                    />
                  </SettingsField>
                </div>
              </div>
            </SectionCard>
          </div>

          <SectionCard
            icon={<Phone className="size-4" />}
            title="İletişim Bilgileri"
            description="PDF altbilgisinde ve iletişim satırında görünür"
          >
            <div className="grid gap-3">
              <SettingsField label="Telefon" htmlFor="settings-phone">
                <Input
                  id="settings-phone"
                  type="tel"
                  value={form.phone}
                  onChange={(event) => update("phone", event.target.value)}
                  placeholder="0216 000 00 00"
                  className={cn(settingsInputClass, "h-9")}
                />
              </SettingsField>

              <SettingsField label="E-posta" htmlFor="settings-email">
                <Input
                  id="settings-email"
                  type="email"
                  value={form.email}
                  onChange={(event) => update("email", event.target.value)}
                  placeholder="info@osgb.example"
                  className={cn(settingsInputClass, "h-9")}
                />
              </SettingsField>

              <div className="grid grid-cols-2 gap-3">
                <SettingsField label="Web sitesi" htmlFor="settings-website">
                  <Input
                    id="settings-website"
                    value={form.website}
                    onChange={(event) => update("website", event.target.value)}
                    placeholder="www.osgb.example"
                    className={cn(settingsInputClass, "h-9")}
                  />
                </SettingsField>
                <SettingsField
                  label="Personel sayısı"
                  htmlFor="settings-employees"
                >
                  <Input
                    id="settings-employees"
                    inputMode="numeric"
                    value={form.employeeCount}
                    onChange={(event) =>
                      update("employeeCount", event.target.value)
                    }
                    placeholder="48"
                    className={cn(settingsInputClass, "h-9")}
                  />
                </SettingsField>
              </div>

              <SettingsField label="Adres" htmlFor="settings-address">
                <textarea
                  id="settings-address"
                  rows={2}
                  value={form.address}
                  onChange={(event) => update("address", event.target.value)}
                  placeholder="OSGB'nin açık adresi"
                  className={cn(settingsTextareaClass, "resize-none")}
                />
              </SettingsField>
            </div>
          </SectionCard>

          <div className="flex flex-col gap-3">
            <SectionCard
              icon={<PenLine className="size-4" />}
              title="Sorumlu Müdür / İmza"
              description="PDF imza bloğunda görünen yetkili bilgisi"
            >
              <div className="grid gap-3">
                <SettingsField
                  label="Sorumlu müdür"
                  htmlFor="settings-authorized-name"
                >
                  <Input
                    id="settings-authorized-name"
                    value={form.authorizedName}
                    onChange={(event) =>
                      update("authorizedName", event.target.value)
                    }
                    placeholder="Örn: Dr. Ayşe Yılmaz"
                    className={cn(settingsInputClass, "h-9")}
                  />
                </SettingsField>
                <SettingsField
                  label="Unvan"
                  htmlFor="settings-authorized-title"
                >
                  <Input
                    id="settings-authorized-title"
                    value={form.authorizedTitle}
                    onChange={(event) =>
                      update("authorizedTitle", event.target.value)
                    }
                    placeholder="Örn: İşyeri Hekimi / OSGB Müdürü"
                    className={cn(settingsInputClass, "h-9")}
                  />
                </SettingsField>
              </div>
            </SectionCard>

            <SectionCard
              icon={<FileText className="size-4" />}
              title="PDF Önizleme"
              description="Belgelerinizde görünecek canlı görünüm"
            >
              <div className="overflow-hidden rounded-xl border border-neutral-200 dark:border-white/10">
                <div className="flex items-center gap-3 bg-[#172554] px-3.5 py-2.5">
                  {pdfInfo.logo ? (
                    <img
                      src={pdfInfo.logo}
                      alt="Kurum logosu"
                      className="h-9 w-auto max-w-28 shrink-0 rounded-md bg-white/10 object-contain p-0.5"
                    />
                  ) : null}
                  <div className="min-w-0">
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
                </div>
                <div className="flex items-end justify-between gap-3 bg-neutral-50 px-3.5 py-2.5 dark:bg-white/5">
                  <div className="min-w-0">
                    <div className="h-px w-28 bg-neutral-300 dark:bg-white/20" />
                    <p className="mt-1.5 truncate text-xs font-semibold">
                      {pdfInfo.name}
                    </p>
                    <p className="truncate text-[10px] text-neutral-500 dark:text-neutral-400">
                      {signatureLine || "Sorumlu Müdür / İmza"}
                    </p>
                  </div>
                  <p
                    className="flex min-w-0 shrink-0 items-center gap-1 text-[10px] text-neutral-400"
                    title={pdfInfo.taxLine}
                  >
                    <Mail className="size-3 shrink-0" />
                    <span className="truncate">
                      {pdfInfo.taxLine || "osgbhub üzerinden oluşturulur"}
                    </span>
                  </p>
                </div>
              </div>
            </SectionCard>
          </div>
        </div>

        <div className="mt-3 flex shrink-0 flex-wrap items-center justify-between gap-2">
          <p className="text-[11px] text-neutral-400 dark:text-neutral-500">
            Bilgiler kaydedildiğinde teklif ve tarama PDF'lerine yansır.
          </p>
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
