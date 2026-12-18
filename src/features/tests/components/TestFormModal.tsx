import photo from "@/assets/audiometry.webp";
import { useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ModalShell } from "@/components/layout/ModalShell";
import {
  SettingsField,
  settingsInputClass,
  settingsSelectClass,
} from "@/features/settings/components/SettingsControls";
import {
  loadTests,
  loadTestCategories,
  type ScreeningTest,
  type TestStatus,
} from "@/features/tests/data/tests-data";
import { cn } from "@/lib/utils";

export type TestFormValues = {
  name: string;
  category: string;
  price: string;
  status: TestStatus;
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

export function TestFormModal({
  initialTest,
  onClose,
  onSave,
  onDelete,
}: {
  initialTest: ScreeningTest | null;
  onClose: () => void;
  onSave: (values: TestFormValues) => void;
  onDelete?: (test: ScreeningTest) => void;
}) {
  const loadedCategories = loadTestCategories();
  const categoryOptions =
    initialTest?.category && !loadedCategories.includes(initialTest.category)
      ? [initialTest.category, ...loadedCategories]
      : loadedCategories;
  const [values, setValues] = useState<TestFormValues>({
    name: initialTest?.name ?? "",
    category: initialTest?.category ?? loadedCategories[0],
    price: initialTest ? String(initialTest.price) : "",
    status: initialTest?.status ?? "aktif",
  });
  const [priceError, setPriceError] = useState<string | null>(null);
  const [nameError, setNameError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const isEditing = initialTest !== null;

  function update<K extends keyof TestFormValues>(
    key: K,
    value: TestFormValues[K],
  ) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();

    if (values.name.trim().length < 2) {
      setNameError("Test adı gerekli (en az 2 karakter).");
      return;
    }
    if (
      loadTests().some(
        (test) =>
          test.id !== initialTest?.id &&
          test.name.trim().toLocaleLowerCase("tr-TR") ===
            values.name.trim().toLocaleLowerCase("tr-TR"),
      )
    ) {
      setNameError("Bu adla bir test zaten kayıtlı.");
      return;
    }
    setNameError(null);
    const price = Number(values.price.replace(",", "."));
    if (
      !values.price.trim() ||
      !Number.isFinite(price) ||
      price < 0 ||
      !/^\d+([.,]\d{1,2})?$/.test(values.price)
    ) {
      setPriceError(
        "Sıfır veya pozitif bir ücret girin. En fazla iki ondalık basamak kullanın.",
      );
      return;
    }
    setPriceError(null);
    onSave({ ...values, name: values.name.trim() });
  }

  function handleDelete() {
    if (!initialTest || !onDelete) {
      return;
    }
    if (!confirmDelete) {
      setConfirmDelete(true);
      window.setTimeout(() => setConfirmDelete(false), 4000);
      return;
    }
    onDelete(initialTest);
  }

  return (
    <ModalShell
      image={photo}
      title={isEditing ? "Testi Düzenle" : "Yeni Test"}
      description="Tarama paketlerinde kullanılacak test tanımını oluşturun."
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Test adı"
            htmlFor="test-name"
            error={nameError ?? undefined}
            className="sm:col-span-2"
          >
            <Input
              id="test-name"
              value={values.name}
              onChange={(event) => update("name", event.target.value)}
              placeholder="Akciğer Grafisi"
              className={settingsInputClass}
            />
          </Field>

          <Field label="Kategori" htmlFor="test-category">
            <select
              id="test-category"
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

          <Field label="Durum" htmlFor="test-status">
            <select
              id="test-status"
              value={values.status}
              onChange={(event) =>
                update("status", event.target.value as TestStatus)
              }
              className={settingsSelectClass}
            >
              <option value="aktif">Aktif</option>
              <option value="pasif">Pasif</option>
            </select>
          </Field>

          <Field
            label="Ücret (₺)"
            error={priceError ?? undefined}
            htmlFor="test-price"
            className="sm:col-span-2"
          >
            <Input
              id="test-price"
              type="number"
              min={0}
              step="0.01"
              inputMode="decimal"
              value={values.price}
              onChange={(event) => update("price", event.target.value)}
              placeholder="Örn: 40,50"
              className={settingsInputClass}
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
              {confirmDelete ? "Emin misiniz? Tekrar tıklayın" : "Testi Sil"}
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
              {isEditing ? "Değişiklikleri Kaydet" : "Testi Kaydet"}
            </Button>
          </div>
        </div>
      </form>
    </ModalShell>
  );
}
