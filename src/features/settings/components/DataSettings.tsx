import { useState } from "react";

import { Download } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { PASSWORD_STORAGE_KEY } from "@/features/auth/auth.constants";
import { COMPANIES_STORAGE_KEY } from "@/features/companies/data/companies-data";
import {
  DASHBOARD_TASKS_RESET_EVENT,
  DASHBOARD_TASKS_STORAGE_KEY,
} from "@/features/dashboard/data/dashboard-data";
import { EQUIPMENT_STORAGE_KEY } from "@/features/equipment/data/equipment-data";
import { OFFERS_STORAGE_KEY } from "@/features/offers/data/offers-data";
import { SCREENINGS_STORAGE_KEY } from "@/features/screenings/data/screenings-data";
import { TEAM_STORAGE_KEY } from "@/features/team/data/team-data";
import { TESTS_STORAGE_KEY } from "@/features/tests/data/tests-data";
import {
  COMPANIES_SETTINGS_KEY,
  EQUIPMENT_SETTINGS_KEY,
  NOTIFICATIONS_STORAGE_KEY,
  OFFERS_SETTINGS_KEY,
  ORGANIZATION_STORAGE_KEY,
  PROFILE_STORAGE_KEY,
  SCREENINGS_SETTINGS_KEY,
  SECURITY_STORAGE_KEY,
} from "@/features/settings/data/settings-data";
import { removeStorage } from "@/lib/storage";
import { cn } from "@/lib/utils";

const storageRows = [
  {
    label: "Belgeler",
    value: "42 GB",
    width: "w-[42%]",
    barClass: "bg-blue-500",
  },
  {
    label: "Yedekler",
    value: "18 GB",
    width: "w-[18%]",
    barClass: "bg-indigo-400",
  },
  {
    label: "Medya",
    value: "8 GB",
    width: "w-[8%]",
    barClass: "bg-neutral-400",
  },
];

export function DataSettings() {
  const [confirmReset, setConfirmReset] = useState(false);

  function handleExport() {
    toast.info("Dışa aktarma yakında", {
      description: "Backend olmadığı için bu demo sürümde dışa aktarma kapalı.",
    });
  }

  function handleReset() {
    if (!confirmReset) {
      setConfirmReset(true);
      window.setTimeout(() => setConfirmReset(false), 4000);
      return;
    }

    removeStorage(PROFILE_STORAGE_KEY);
    removeStorage(ORGANIZATION_STORAGE_KEY);
    removeStorage(NOTIFICATIONS_STORAGE_KEY);
    removeStorage(SECURITY_STORAGE_KEY);
    removeStorage(COMPANIES_SETTINGS_KEY);
    removeStorage(COMPANIES_STORAGE_KEY);
    removeStorage(OFFERS_SETTINGS_KEY);
    removeStorage(OFFERS_STORAGE_KEY);
    removeStorage(SCREENINGS_SETTINGS_KEY);
    removeStorage(SCREENINGS_STORAGE_KEY);
    removeStorage(EQUIPMENT_SETTINGS_KEY);
    removeStorage(EQUIPMENT_STORAGE_KEY);
    removeStorage(TEAM_STORAGE_KEY);
    removeStorage(TESTS_STORAGE_KEY);
    removeStorage(DASHBOARD_TASKS_STORAGE_KEY);
    window.dispatchEvent(new Event(DASHBOARD_TASKS_RESET_EVENT));
    removeStorage(PASSWORD_STORAGE_KEY);
    setConfirmReset(false);
    toast.success("Demo verileri sıfırlandı", {
      description:
        "Ayarlar ve şifre varsayılanlara döndü. Oturumunuz açık kaldı.",
    });
  }

  return (
    <div>
      <h2 className="text-lg font-semibold">Veri ve Depolama</h2>
      <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
        Depolama kullanımınızı inceleyin ve demo verilerinizi yönetin.
      </p>

      <div className="mt-6 rounded-2xl border border-neutral-200 p-4 dark:border-white/10">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-medium">Depolama kullanımı</p>
          <span className="text-sm font-bold text-blue-700 dark:text-blue-300">
            %68
          </span>
        </div>
        <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-neutral-200 dark:bg-white/10">
          <div className="h-full w-[68%] rounded-full bg-gradient-to-r from-blue-600 to-indigo-500" />
        </div>
        <p className="mt-2 text-xs text-neutral-500 dark:text-neutral-400">
          68 GB / 100 GB kullanılıyor (demo)
        </p>

        <ul className="mt-4 space-y-2.5">
          {storageRows.map((row) => (
            <li key={row.label} className="flex items-center gap-3">
              <span className="w-20 shrink-0 text-xs text-neutral-500 dark:text-neutral-400">
                {row.label}
              </span>
              <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-neutral-200 dark:bg-white/10">
                <span
                  className={cn(
                    "block h-full rounded-full",
                    row.width,
                    row.barClass,
                  )}
                />
              </span>
              <span className="w-12 shrink-0 text-right text-xs font-medium">
                {row.value}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-neutral-200 p-4 dark:border-white/10">
        <div className="min-w-0">
          <p className="text-sm font-medium">Verileri dışa aktar</p>
          <p className="mt-0.5 text-xs leading-5 text-neutral-500 dark:text-neutral-400">
            Tüm panel verilerini CSV dosyası olarak indirin (demo).
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={handleExport}
          className="h-10 shrink-0 rounded-xl"
        >
          <Download />
          Dışa Aktar
        </Button>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50/60 p-4 dark:border-red-400/20 dark:bg-red-500/5">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-red-700 dark:text-red-300">
            Tehlikeli bölge
          </p>
          <p className="mt-0.5 max-w-md text-xs leading-5 text-red-600/90 dark:text-red-300/80">
            Profil, organizasyon, bildirim ve güvenlik tercihleriniz ile
            değiştirilen demo şifresi varsayılanlara döner.
          </p>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className={cn(
            "h-10 shrink-0 rounded-xl border px-4 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/40",
            confirmReset
              ? "border-red-600 bg-red-600 text-white hover:bg-red-700"
              : "border-red-300 bg-white/70 text-red-700 hover:bg-red-600 hover:text-white dark:border-red-400/30 dark:bg-transparent dark:text-red-300 dark:hover:bg-red-600 dark:hover:text-white",
          )}
        >
          {confirmReset ? "Emin misiniz? Tekrar tıklayın" : "Verileri Sıfırla"}
        </button>
      </div>
    </div>
  );
}
