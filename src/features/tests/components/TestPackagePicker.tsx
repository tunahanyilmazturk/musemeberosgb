import { useState } from "react";

import { Package, Plus } from "lucide-react";

import {
  packageItemCount,
  packageTotalPrice,
  type TestPackage,
} from "@/features/tests/data/test-packages-data";
import { settingsSelectClass } from "@/features/settings/components/SettingsControls";
import { formatMoney } from "@/lib/format";
import { cn } from "@/lib/utils";

export function TestPackagePicker({
  currency,
  packages,
  onApplyPackage,
}: {
  currency?: string;
  packages: TestPackage[];
  onApplyPackage: (pkg: TestPackage) => void;
}) {
  const [selectedId, setSelectedId] = useState<string>(
    packages[0] ? String(packages[0].id) : "",
  );
  const selectedPackage =
    packages.find((pkg) => String(pkg.id) === selectedId) ?? packages[0];

  if (packages.length === 0) {
    return null;
  }

  return (
    <div className="mt-3 flex shrink-0 flex-wrap items-center gap-2">
      <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-600 dark:text-neutral-300">
        <Package className="size-4 text-blue-700 dark:text-blue-300" />
        Test Paketi
      </span>
      <select
        value={selectedPackage ? String(selectedPackage.id) : ""}
        onChange={(event) => setSelectedId(event.target.value)}
        aria-label="Eklenecek test paketi"
        className={cn(
          settingsSelectClass,
          "h-9 min-w-0 w-full max-w-64 flex-1 sm:flex-none",
        )}
      >
        {packages.map((pkg) => (
          <option key={pkg.id} value={pkg.id}>
            {pkg.name} ({packageItemCount(pkg)} kalem •{" "}
            {formatMoney(packageTotalPrice(pkg), currency)})
          </option>
        ))}
      </select>
      <button
        type="button"
        disabled={!selectedPackage}
        onClick={() => selectedPackage && onApplyPackage(selectedPackage)}
        className="flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-blue-600/40 bg-blue-600/5 px-3 text-xs font-semibold text-blue-700 transition hover:bg-blue-600 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 disabled:cursor-not-allowed disabled:opacity-40 dark:border-blue-400/40 dark:bg-blue-400/10 dark:text-blue-300 dark:hover:bg-blue-500 dark:hover:text-white dark:focus-visible:ring-blue-300/60"
      >
        <Plus className="size-3.5" />
        Paketi Ekle
      </button>
      {selectedPackage?.description ? (
        <span
          className="hidden sm:block min-w-0 flex-1 truncate text-[11px] text-neutral-400 dark:text-neutral-500"
          title={selectedPackage.description}
        >
          {selectedPackage.description}
        </span>
      ) : null}
    </div>
  );
}
