import { useState } from "react";

import {
  ArrowLeft,
  FlaskConical,
  NotebookPen,
  Pencil,
  Wallet,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { cardClass } from "@/features/dashboard/dashboard.styles";
import type { ScreeningTest } from "@/features/tests/data/tests-data";
import { formatMoney } from "@/lib/format";
import { cn } from "@/lib/utils";

type DetailTab = "genel" | "fiyat";

function InfoItem({
  label,
  value,
  className,
}: {
  label: string;
  value: string;
  className?: string;
}) {
  return (
    <div
      className={cn("rounded-xl bg-neutral-50 p-3 dark:bg-white/5", className)}
    >
      <p className="text-[10px] font-medium uppercase tracking-wide text-neutral-500 dark:text-neutral-400">
        {label}
      </p>
      <p className="mt-1 truncate text-sm font-medium">{value}</p>
    </div>
  );
}

function BreakdownRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3 py-2 text-sm">
      <span className="text-neutral-500 dark:text-neutral-400">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  );
}

export function TestDetailPage({
  test,
  onBack,
  onEdit,
  onDelete,
}: {
  test: ScreeningTest;
  onBack: () => void;
  onEdit: (test: ScreeningTest) => void;
  onDelete: (test: ScreeningTest) => void;
}) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [activeTab, setActiveTab] = useState<DetailTab>("genel");
  const isActive = test.status === "aktif";

  function handleDelete() {
    if (!confirmDelete) {
      setConfirmDelete(true);
      window.setTimeout(() => setConfirmDelete(false), 4000);
      return;
    }
    onDelete(test);
  }

  const tabs: { id: DetailTab; label: string; icon: typeof NotebookPen }[] = [
    { id: "genel", label: "Genel Bakış", icon: NotebookPen },
    { id: "fiyat", label: "Fiyatlandırma", icon: Wallet },
  ];

  return (
    <div className="animate-in fade-in slide-in-from-right-3 flex flex-col gap-4 duration-500 lg:min-h-0 lg:flex-1">
      {/* Geri düğmesi */}
      <div className="flex shrink-0 items-center">
        <Button
          type="button"
          variant="outline"
          onClick={onBack}
          className="h-9 rounded-xl"
        >
          <ArrowLeft />
          <span className="hidden sm:inline">Testlere Dön</span>
        </Button>
      </div>

      <div className="grid flex-1 gap-4 overflow-y-auto [scrollbar-width:none] lg:min-h-0 lg:grid-cols-[320px_minmax(0,1fr)]">
        {/* Sol: Profil kartı */}
        <aside
          className={cn(cardClass, "h-fit p-5 lg:sticky lg:top-0")}
          aria-label="Test profili"
        >
          <div className="flex flex-col items-center text-center">
            <span className="flex size-20 items-center justify-center rounded-3xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-600/25">
              <FlaskConical className="size-10" />
            </span>
            <h1 className="mt-3.5 w-full truncate text-lg font-bold tracking-tight">
              {test.name}
            </h1>
            <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
              {test.category}
            </p>
            <span
              className={cn(
                "mt-2.5 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold",
                isActive
                  ? "bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300"
                  : "bg-neutral-600/10 text-neutral-500 dark:bg-white/10 dark:text-neutral-400",
              )}
            >
              <span
                className={cn(
                  "size-1.5 rounded-full",
                  isActive
                    ? "bg-blue-600 dark:bg-blue-400"
                    : "bg-neutral-400 dark:bg-neutral-500",
                )}
              />
              {isActive ? "Aktif" : "Pasif"}
            </span>
          </div>

          {/* Birim ücret özeti */}
          <div className="mt-5 rounded-2xl bg-neutral-50 p-3.5 dark:bg-white/5">
            <p className="text-[11px] font-medium uppercase tracking-wide text-neutral-500 dark:text-neutral-400">
              Birim ücret
            </p>
            <p className="mt-1.5 text-xl font-bold leading-tight tracking-tight">
              {formatMoney(test.price)}
            </p>
            <p className="mt-1 text-[11px] text-neutral-500 dark:text-neutral-400">
              Kişi başına ücret
            </p>
          </div>

          {/* Hızlı istatistikler */}
          <div className="mt-3 grid grid-cols-2 gap-2.5">
            <InfoItem label="Kategori" value={test.category} />
            <InfoItem label="Durum" value={isActive ? "Aktif" : "Pasif"} />
          </div>

          {/* Aksiyonlar */}
          <div className="mt-5 flex flex-col gap-2.5">
            <Button
              type="button"
              onClick={() => onEdit(test)}
              className="h-10 w-full rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 shadow-lg shadow-blue-600/25 hover:from-blue-500 hover:to-indigo-500"
            >
              <Pencil />
              Düzenle
            </Button>
          </div>

          {/* Tehlikeli bölge */}
          <div className="mt-5 border-t border-red-200 pt-4 dark:border-red-400/20">
            <p className="text-xs font-semibold text-red-700 dark:text-red-300">
              Tehlikeli Bölge
            </p>
            <p className="mt-1 text-[11px] leading-5 text-red-600/90 dark:text-red-300/80">
              Testi silmek bu kaydı katalogdan kaldırır. Bu işlem geri alınamaz
              (demo).
            </p>
            <button
              type="button"
              onClick={handleDelete}
              className={cn(
                "mt-3 h-9 w-full rounded-xl border px-4 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/40",
                confirmDelete
                  ? "border-red-600 bg-red-600 text-white shadow-lg shadow-red-600/25"
                  : "border-red-300 bg-white text-red-700 hover:bg-red-600 hover:text-white dark:border-red-400/30 dark:bg-transparent dark:text-red-300 dark:hover:bg-red-600 dark:hover:text-white",
              )}
            >
              {confirmDelete ? "Emin misiniz? Tekrar tıklayın" : "Testi Sil"}
            </button>
          </div>
        </aside>

        {/* Sağ: Sekmeli içerik */}
        <div className="flex min-h-0 flex-col gap-4">
          <div
            role="tablist"
            aria-label="Test detay sekmeleri"
            className="flex shrink-0 gap-1.5 overflow-x-auto [scrollbar-width:none]"
          >
            {tabs.map((tab) => {
              const isActiveTab = tab.id === activeTab;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActiveTab}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "flex h-9 shrink-0 items-center gap-2 rounded-full px-4 text-[13px] font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:focus-visible:ring-blue-300/60",
                    isActiveTab
                      ? "bg-blue-600 text-white shadow-lg shadow-blue-600/25"
                      : "border border-neutral-300 bg-white text-neutral-600 hover:border-blue-600/40 hover:text-blue-700 dark:border-white/10 dark:bg-white/5 dark:text-neutral-300 dark:hover:text-blue-300",
                  )}
                >
                  <tab.icon className="size-4" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {activeTab === "genel" ? (
            <section role="tabpanel" className={cn(cardClass, "p-4 sm:p-5")}>
              <h2 className="text-[15px] font-semibold">Test Bilgileri</h2>
              <div className="mt-3.5 grid gap-3 sm:grid-cols-2">
                <InfoItem label="Test adı" value={test.name} />
                <InfoItem label="Kategori" value={test.category} />
                <InfoItem label="Birim ücret" value={formatMoney(test.price)} />
                <InfoItem label="Durum" value={isActive ? "Aktif" : "Pasif"} />
              </div>
              <p className="mt-4 rounded-xl bg-neutral-50 p-3.5 text-sm leading-6 text-neutral-600 dark:bg-white/5 dark:text-neutral-300">
                {isActive
                  ? "Bu test şu anda katalogda aktif olarak sunuluyor ve yeni tarama paketlerine eklenebilir."
                  : "Bu test pasif durumda; yeni tarama paketlerine eklenemez. Tekrar aktif etmek için Düzenle düğmesini kullanın."}
              </p>
            </section>
          ) : null}

          {activeTab === "fiyat" ? (
            <section role="tabpanel" className={cn(cardClass, "p-4 sm:p-5")}>
              <h2 className="text-[15px] font-semibold">Fiyatlandırma</h2>
              <div className="mt-3.5 rounded-2xl border border-neutral-200 p-4 dark:border-white/10">
                {[10, 50, 100].map((count) => (
                  <BreakdownRow
                    key={count}
                    label={`${count} kişi × ${formatMoney(test.price)}`}
                    value={formatMoney(test.price * count)}
                  />
                ))}
              </div>
              <p className="mt-3 text-xs leading-5 text-neutral-500 dark:text-neutral-400">
                Tutarlar KDV hariç örnek hesaplamalardır; teklif oluşturulurken
                KDV oranı ayrıca uygulanır.
              </p>
            </section>
          ) : null}
        </div>
      </div>
    </div>
  );
}
