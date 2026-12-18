import photo from "@/assets/audiometry.webp";
import { useMemo, useState } from "react";

import { Package, Search } from "lucide-react";

import { SelectionCheckbox } from "@/components/data-list/SelectionCheckbox";
import { ModalShell } from "@/components/layout/ModalShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { ScreeningTest } from "@/features/tests/data/tests-data";
import type {
  TestPackage,
  TestPackageItem,
} from "@/features/tests/data/test-packages-data";
import {
  settingsInputClass,
  settingsTextareaClass,
} from "@/features/settings/components/SettingsControls";
import { formatMoney } from "@/lib/format";
import { cn } from "@/lib/utils";

export type TestPackageFormValues = {
  name: string;
  description: string;
  items: TestPackageItem[];
};

type DraftItem = {
  testId: number;
  name: string;
  category: string;
  price: number;
  qty: string;
  selected: boolean;
};

export function TestPackageFormModal({
  initialPackage,
  tests,
  onClose,
  onSave,
}: {
  initialPackage: TestPackage | null;
  tests: ScreeningTest[];
  onClose: () => void;
  onSave: (values: TestPackageFormValues) => void;
}) {
  const [name, setName] = useState(initialPackage?.name ?? "");
  const [description, setDescription] = useState(
    initialPackage?.description ?? "",
  );
  const [search, setSearch] = useState("");
  const [nameError, setNameError] = useState<string | null>(null);
  const [itemsError, setItemsError] = useState<string | null>(null);
  const [draftItems, setDraftItems] = useState<DraftItem[]>(() => {
    const initialById = new Map(
      (initialPackage?.items ?? []).map((item) => [item.testId, item]),
    );
    const fromCatalog = tests.map((test) => {
      const existing = initialById.get(test.id);
      return {
        testId: test.id,
        name: test.name,
        category: test.category,
        price: test.price,
        qty: String(existing?.qty ?? 1),
        selected: existing !== undefined,
      };
    });
    const orphanItems = (initialPackage?.items ?? [])
      .filter((item) => !tests.some((test) => test.id === item.testId))
      .map((item) => ({
        testId: item.testId,
        name: item.name,
        category: "Paket kaydı",
        price: item.price,
        qty: String(item.qty),
        selected: true,
      }));
    return [...fromCatalog, ...orphanItems];
  });

  const query = search.trim().toLocaleLowerCase("tr-TR");
  const visibleItems = useMemo(
    () =>
      draftItems.filter(
        (item) =>
          query === "" ||
          `${item.name} ${item.category}`
            .toLocaleLowerCase("tr-TR")
            .includes(query),
      ),
    [draftItems, query],
  );

  const selectedItems = draftItems.filter((item) => item.selected);
  const totalPrice = selectedItems.reduce((sum, item) => {
    const qty = Number.parseInt(item.qty, 10) || 0;
    return sum + qty * item.price;
  }, 0);

  function updateItem(testId: number, patch: Partial<DraftItem>) {
    setDraftItems((current) =>
      current.map((item) =>
        item.testId === testId ? { ...item, ...patch } : item,
      ),
    );
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!name.trim()) {
      setNameError("Paket adı zorunludur.");
      return;
    }
    setNameError(null);
    if (
      selectedItems.some(
        (item) =>
          !/^\d+$/.test(item.qty) ||
          Number(item.qty) < 1 ||
          Number(item.qty) > 9999,
      )
    ) {
      setItemsError("Her test için 1 ile 9999 arasında tam sayı girin.");
      return;
    }
    const items = selectedItems
      .map((item) => ({
        testId: item.testId,
        name: item.name,
        qty: Number(item.qty),
        price: item.price,
      }))
      .filter((item) => item.qty > 0);
    if (items.length === 0) {
      setItemsError("Pakete en az bir test ekleyin.");
      return;
    }
    setItemsError(null);
    onSave({ name: name.trim(), description: description.trim(), items });
  }

  return (
    <ModalShell
      image={photo}
      title={initialPackage ? "Test Paketini Düzenle" : "Yeni Test Paketi"}
      description="Testleri seçin ve paket içindeki adetlerini belirleyin."
      onClose={onClose}
      wide
      className="max-w-3xl"
    >
      <form onSubmit={handleSubmit} noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block sm:col-span-2">
            <span className="text-[13px] font-medium text-neutral-700 dark:text-neutral-200">
              Paket adı
            </span>
            <Input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Örn: Kapsamlı Periyodik Panel"
              aria-label="Paket adı"
              className={cn(settingsInputClass, "mt-1.5 h-9")}
            />
            {nameError ? (
              <span className="mt-1.5 block text-xs text-red-600 dark:text-red-300">
                {nameError}
              </span>
            ) : null}
          </label>

          <label className="block sm:col-span-2">
            <span className="text-[13px] font-medium text-neutral-700 dark:text-neutral-200">
              Açıklama
            </span>
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Paketin amacı ve kapsamı hakkında kısa bilgi (isteğe bağlı)"
              rows={2}
              aria-label="Paket açıklaması"
              className={cn(settingsTextareaClass, "mt-1.5 resize-none")}
            />
          </label>
        </div>

        <div className="mt-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="flex items-center gap-2 text-sm font-semibold">
              <Package className="size-4 text-blue-700 dark:text-blue-300" />
              Pakete Dahil Testler
              <span className="rounded-full bg-blue-600/10 px-2 py-0.5 text-[10px] font-bold text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                {selectedItems.length} kalem
              </span>
            </p>
            <div className="relative w-full max-w-56">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-neutral-400" />
              <Input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Test ara..."
                aria-label="Paket testi ara"
                className="h-8 rounded-full pl-9 text-xs"
              />
            </div>
          </div>

          <div className="mt-2.5 max-h-80 divide-y divide-neutral-100 overflow-y-auto overscroll-contain rounded-xl border border-neutral-200 dark:border-white/10 dark:divide-white/5">
            {visibleItems.length > 0 ? (
              visibleItems.map((item) => (
                <div
                  key={item.testId}
                  className={cn(
                    "flex items-center gap-3 px-3.5 py-2.5 transition",
                    item.selected &&
                      "bg-blue-600/[0.04] dark:bg-blue-400/[0.05]",
                  )}
                >
                  <SelectionCheckbox
                    checked={item.selected}
                    onToggle={() =>
                      updateItem(item.testId, { selected: !item.selected })
                    }
                    label={`${item.name} pakete ekle`}
                    className="shrink-0"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] font-medium">
                      {item.name}
                    </span>
                    <span className="block truncate text-[11px] text-neutral-500 dark:text-neutral-400">
                      {item.category} • {formatMoney(item.price)}
                    </span>
                  </span>
                  <Input
                    type="number"
                    min={1}
                    max={9999}
                    step="1"
                    inputMode="numeric"
                    disabled={!item.selected}
                    value={item.qty}
                    onChange={(event) =>
                      updateItem(item.testId, { qty: event.target.value })
                    }
                    aria-label={`${item.name} miktarı`}
                    className={cn(
                      settingsInputClass,
                      "h-8 w-16 shrink-0 rounded-lg px-1.5 text-center text-[13px] [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none",
                    )}
                  />
                </div>
              ))
            ) : (
              <p className="px-4 py-8 text-center text-sm text-neutral-500 dark:text-neutral-400">
                Aramanıza uygun test bulunamadı.
              </p>
            )}
          </div>

          {itemsError ? (
            <p className="mt-1.5 text-xs text-red-600 dark:text-red-300">
              {itemsError}
            </p>
          ) : null}

          <p className="mt-2 text-xs text-neutral-500 dark:text-neutral-400">
            <span className="font-semibold text-neutral-800 dark:text-neutral-100">
              {selectedItems.length} kalem
            </span>{" "}
            • Toplam {formatMoney(totalPrice)}
          </p>
        </div>

        <div className="mt-5 flex justify-end gap-2.5">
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
            {initialPackage ? "Değişiklikleri Kaydet" : "Paketi Oluştur"}
          </Button>
        </div>
      </form>
    </ModalShell>
  );
}
