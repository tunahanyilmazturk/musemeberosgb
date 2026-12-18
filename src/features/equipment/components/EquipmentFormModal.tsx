import photo from "@/assets/mobile-clinic.webp";
import { useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ModalShell } from "@/components/layout/ModalShell";
import {
  loadEquipment,
  loadEquipmentCategories,
  type Equipment,
  type EquipmentStatus,
} from "@/features/equipment/data/equipment-data";
import {
  SettingsField,
  settingsInputClass,
  settingsSelectClass,
} from "@/features/settings/components/SettingsControls";
import { todayIso } from "@/lib/format";
import { cn } from "@/lib/utils";

export type EquipmentFormValues = {
  name: string;
  category: string;
  brandModel: string;
  serialNo: string;
  location: string;
  status: EquipmentStatus;
  nextCalibration: string;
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

export function EquipmentFormModal({
  initialEquipment,
  onClose,
  onSave,
  onDelete,
}: {
  initialEquipment: Equipment | null;
  onClose: () => void;
  onSave: (values: EquipmentFormValues) => void;
  onDelete?: (equipment: Equipment) => void;
}) {
  const loadedCategories = loadEquipmentCategories();
  const categoryOptions =
    initialEquipment?.category &&
    !loadedCategories.includes(initialEquipment.category)
      ? [initialEquipment.category, ...loadedCategories]
      : loadedCategories;
  const [values, setValues] = useState<EquipmentFormValues>({
    name: initialEquipment?.name ?? "",
    category: initialEquipment?.category ?? loadedCategories[0],
    brandModel: initialEquipment?.brandModel ?? "",
    serialNo: initialEquipment?.serialNo ?? "",
    location: initialEquipment?.location ?? "",
    status: initialEquipment?.status ?? "calisir",
    nextCalibration: initialEquipment?.nextCalibration ?? todayIso(),
  });
  const [serialError, setSerialError] = useState<string | null>(null);
  const [nameError, setNameError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const isEditing = initialEquipment !== null;

  function update<K extends keyof EquipmentFormValues>(
    key: K,
    value: EquipmentFormValues[K],
  ) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();

    if (values.name.trim().length < 2) {
      setNameError("Cihaz adı gerekli (en az 2 karakter).");
      return;
    }
    setNameError(null);

    const serialNo = values.serialNo.trim();
    if (
      serialNo &&
      loadEquipment().some(
        (x) =>
          x.id !== initialEquipment?.id &&
          x.serialNo.trim().toUpperCase() === serialNo.toUpperCase(),
      )
    ) {
      setSerialError("Bu seri numarası başka bir ekipmana ait.");
      return;
    }
    setSerialError(null);
    onSave({ ...values, serialNo, name: values.name.trim() });
  }

  function handleDelete() {
    if (!initialEquipment || !onDelete) {
      return;
    }
    if (!confirmDelete) {
      setConfirmDelete(true);
      window.setTimeout(() => setConfirmDelete(false), 4000);
      return;
    }
    onDelete(initialEquipment);
  }

  return (
    <ModalShell
      image={photo}
      title={isEditing ? "Ekipmanı Düzenle" : "Yeni Ekipman"}
      description="Cihaz bilgilerini ve kalibrasyon tarihini girin."
      onClose={onClose}
    >
      <form onSubmit={handleSubmit}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Cihaz adı"
            htmlFor="equipment-name"
            error={nameError ?? undefined}
            className="sm:col-span-2"
          >
            <Input
              id="equipment-name"
              value={values.name}
              onChange={(event) => update("name", event.target.value)}
              placeholder="Mobil Röntgen Cihazı"
              className={settingsInputClass}
            />
          </Field>

          <Field label="Kategori" htmlFor="equipment-category">
            <select
              id="equipment-category"
              value={values.category}
              onChange={(event) => update("category", event.target.value)}
              className={settingsSelectClass}
            >
              {categoryOptions.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Durum" htmlFor="equipment-status">
            <select
              id="equipment-status"
              value={values.status}
              onChange={(event) =>
                update("status", event.target.value as EquipmentStatus)
              }
              className={settingsSelectClass}
            >
              <option value="calisir">Çalışır Durumda</option>
              <option value="bakimda">Bakımda</option>
              <option value="kalibrasyon">Kalibrasyon Bekliyor</option>
            </select>
          </Field>

          <Field label="Marka / Model" htmlFor="equipment-brand-model">
            <Input
              id="equipment-brand-model"
              value={values.brandModel}
              onChange={(event) => update("brandModel", event.target.value)}
              placeholder="Marka Model"
              className={settingsInputClass}
            />
          </Field>

          <Field
            error={serialError ?? undefined}
            label="Seri no"
            htmlFor="equipment-serial"
          >
            <Input
              id="equipment-serial"
              value={values.serialNo}
              onChange={(event) => update("serialNo", event.target.value)}
              placeholder="SN-0000"
              className={settingsInputClass}
            />
          </Field>

          <Field label="Konum" htmlFor="equipment-location">
            <Input
              id="equipment-location"
              value={values.location}
              onChange={(event) => update("location", event.target.value)}
              placeholder="Mobil tarama aracı 1"
              className={settingsInputClass}
            />
          </Field>

          <Field label="Sonraki kalibrasyon" htmlFor="equipment-calibration">
            <Input
              id="equipment-calibration"
              type="date"
              required
              value={values.nextCalibration}
              onChange={(event) =>
                update("nextCalibration", event.target.value)
              }
              className={cn(settingsInputClass, "dark:[color-scheme:dark]")}
            />
          </Field>
        </div>

        <div className="mt-5 flex flex-wrap border-t border-neutral-200 pt-4 dark:border-white/10 items-center gap-2.5">
          {isEditing && onDelete ? (
            <button
              type="button"
              onClick={handleDelete}
              className={cn(
                "h-10 rounded-xl border px-4 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/40",
                confirmDelete
                  ? "border-red-600 bg-red-600 text-white shadow-lg shadow-red-600/25"
                  : "border-red-300 bg-white text-red-700 hover:bg-red-600 hover:text-white dark:border-red-400/30 dark:bg-transparent dark:text-red-300 dark:hover:bg-red-600 dark:hover:text-white",
              )}
            >
              {confirmDelete ? "Emin misiniz? Tekrar tıklayın" : "Ekipmanı Sil"}
            </button>
          ) : null}
          <div className="ml-auto flex gap-2.5">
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
              {isEditing ? "Değişiklikleri Kaydet" : "Ekipmanı Kaydet"}
            </Button>
          </div>
        </div>
      </form>
    </ModalShell>
  );
}
