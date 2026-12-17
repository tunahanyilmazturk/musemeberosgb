import { loadCalendarMode, saveCalendarMode } from "../data/calendar-settings";
import {
  loadOverviewChart,
  saveOverviewChart,
} from "../data/overview-settings";
import { Check, Eye, Monitor, Moon, Sun, Type } from "lucide-react";

import { useTheme } from "@/app/providers/theme-context";
import { ToggleSwitch } from "@/features/settings/components/SettingsControls";
import {
  accentPresets,
  type FontSizePreference,
  type PageSizePreference,
  type SidebarWidthPreference,
  type ThemeMode,
} from "@/features/settings/data/settings-data";
import { cn } from "@/lib/utils";

function ThemePreview({ dark }: { dark: boolean }) {
  const barClass = dark ? "bg-white/15" : "bg-neutral-200";
  const trackClass = dark
    ? "border-white/10 bg-neutral-900"
    : "border-neutral-200 bg-white";
  const railClass = dark
    ? "border-white/10 bg-white/5"
    : "border-neutral-200 bg-neutral-100";

  return (
    <div
      aria-hidden="true"
      className={cn("flex h-20 overflow-hidden rounded-xl border", trackClass)}
    >
      <div className={cn("w-1/3 border-r p-2", railClass)}>
        <div className="size-4 rounded-md bg-gradient-to-br from-blue-600 to-indigo-700" />
        <div className="mt-2.5 h-2 w-4/5 rounded-full bg-blue-600" />
        <div className={cn("mt-1.5 h-2 w-3/5 rounded-full", barClass)} />
        <div className={cn("mt-1.5 h-2 w-2/3 rounded-full", barClass)} />
      </div>
      <div className="flex-1 space-y-1.5 p-2">
        <div className={cn("h-2 w-1/2 rounded-full", barClass)} />
        <div className="flex gap-1.5">
          <div className={cn("h-6 flex-1 rounded-md", barClass)} />
          <div className={cn("h-6 flex-1 rounded-md", barClass)} />
          <div className="h-6 flex-1 rounded-md bg-gradient-to-r from-blue-600 to-indigo-500" />
        </div>
        <div className={cn("h-8 rounded-md", barClass)} />
      </div>
    </div>
  );
}

const themeOptions: {
  id: ThemeMode;
  label: string;
  description: string;
  dark: boolean;
  icon: typeof Sun;
}[] = [
  {
    id: "light",
    label: "Aydınlık",
    description: "Her zaman açık tema",
    dark: false,
    icon: Sun,
  },
  {
    id: "dark",
    label: "Koyu",
    description: "Her zaman koyu tema",
    dark: true,
    icon: Moon,
  },
  {
    id: "system",
    label: "Sistem",
    description: "Cihazınızın temasını izler",
    dark: false,
    icon: Monitor,
  },
];

const fontSizeOptions: {
  id: FontSizePreference;
  label: string;
  sampleClass: string;
}[] = [
  { id: "s", label: "Küçük", sampleClass: "text-xs" },
  { id: "m", label: "Orta", sampleClass: "text-base" },
  { id: "l", label: "Büyük", sampleClass: "text-xl" },
  { id: "xl", label: "Çok Büyük", sampleClass: "text-2xl" },
];

const sidebarWidthOptions: {
  id: SidebarWidthPreference;
  label: string;
}[] = [
  { id: "genis", label: "Geniş (240px)" },
  { id: "dar", label: "Dar (200px)" },
];

const pageSizeOptions: { id: PageSizePreference; label: string }[] = [
  { id: "auto", label: "Otomatik" },
  { id: 6, label: "6" },
  { id: 9, label: "9" },
  { id: 12, label: "12" },
  { id: 20, label: "20" },
];

export function AppearanceSettings() {
  const {
    themeMode,
    setThemeMode,
    fontSize,
    setFontSize,
    reducedMotion,
    setReducedMotion,
    sidebarCollapsedDefault,
    setSidebarCollapsedDefault,
    sidebarWidth,
    setSidebarWidth,
    defaultPageSize,
    setDefaultPageSize,
    accentColor,
    setAccentColor,
  } = useTheme();

  return (
    <div>
      <h2 className="text-lg font-semibold">Görünüm</h2>
      <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
        Tema, yazı boyutu ve arayüz davranışlarını anında uygulanan tercihlerle
        yönetin; hepsi bu cihazda saklanır.
      </p>

      <div className="mt-5 flex flex-col gap-4">
        <label className="flex flex-wrap items-center justify-between gap-2 text-sm font-semibold">
          Genel Bakış açılış grafiği
          <select
            className="rounded-xl border border-neutral-200 bg-white px-3 py-2 text-sm dark:border-white/15 dark:bg-neutral-900"
            defaultValue={loadOverviewChart()}
            onChange={(event) => saveOverviewChart(event.target.value)}
          >
            <option value="activity">Tarama aktivitesi</option>
            <option value="coverage">Tarama kapsamı</option>
          </select>
        </label>
        <label className="flex flex-wrap items-center justify-between gap-2 text-sm font-semibold">
          Takvim açılış görünümü
          <select
            className="rounded-xl border border-neutral-200 bg-white px-3 py-2 text-sm dark:border-white/15 dark:bg-neutral-900"
            defaultValue={loadCalendarMode()}
            onChange={(e) => saveCalendarMode(e.target.value)}
          >
            <option value="month">Aylık</option>
            <option value="week">Haftalık</option>
          </select>
        </label>
        <section>
          <h3 className="text-sm font-semibold">Tema</h3>
          <div className="mt-2.5 grid max-w-3xl gap-3 sm:grid-cols-3">
            {themeOptions.map((option) => {
              const isActive = themeMode === option.id;
              const OptionIcon = option.icon;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setThemeMode(option.id)}
                  aria-pressed={isActive}
                  className={cn(
                    "rounded-2xl border p-3 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:focus-visible:ring-blue-300/60",
                    isActive
                      ? "border-blue-600 ring-2 ring-blue-600/25 dark:border-blue-400 dark:ring-blue-400/25"
                      : "border-neutral-200 hover:border-neutral-300 dark:border-white/10 dark:hover:border-white/20",
                  )}
                >
                  <ThemePreview dark={option.dark} />
                  <span className="mt-2.5 flex items-center gap-2">
                    <OptionIcon className="size-4 text-blue-600 dark:text-blue-400" />
                    <span className="text-sm font-medium">{option.label}</span>
                    {isActive ? (
                      <Check className="ml-auto size-4 text-blue-600 dark:text-blue-400" />
                    ) : null}
                  </span>
                  <span className="mt-0.5 block text-[11px] text-neutral-500 dark:text-neutral-400">
                    {option.description}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <section>
          <h3 className="text-sm font-semibold">Vurgu Rengi</h3>
          <p className="mt-1 text-[11px] text-neutral-500 dark:text-neutral-400">
            Butonlar, bağlantılar ve vurgu öğeleri bu renkle görüntülenir.
          </p>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {accentPresets.map((preset) => {
              const isActive = accentColor === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => setAccentColor(preset.id)}
                  aria-pressed={isActive}
                  title={preset.label}
                  className={cn(
                    "flex w-[4.5rem] flex-col items-center gap-1.5 rounded-2xl border px-2 py-2.5 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:focus-visible:ring-blue-300/60",
                    isActive
                      ? "border-blue-600 ring-2 ring-blue-600/25 dark:border-blue-400 dark:ring-blue-400/25"
                      : "border-neutral-200 hover:border-neutral-300 dark:border-white/10 dark:hover:border-white/20",
                  )}
                >
                  <span
                    className="flex size-9 items-center justify-center rounded-full shadow-md"
                    style={{
                      background: `linear-gradient(135deg, ${preset.from}, ${preset.to})`,
                    }}
                  >
                    {isActive ? <Check className="size-4 text-white" /> : null}
                  </span>
                  <span className="text-[11px] font-medium">
                    {preset.label}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <div className="grid gap-4 lg:grid-cols-2">
          <section className="rounded-2xl border border-neutral-200 p-4 dark:border-white/10">
            <h3 className="flex items-center gap-2 text-sm font-semibold">
              <span className="flex size-7 items-center justify-center rounded-lg bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                <Type className="size-4" />
              </span>
              Yazı Boyutu
            </h3>
            <p className="mt-1 text-[11px] text-neutral-500 dark:text-neutral-400">
              Uygulamanın genel yazı ölçeğini belirler.
            </p>
            <div
              className="mt-3 grid grid-cols-4 gap-1 rounded-full border border-neutral-300 bg-white p-1 dark:border-white/10 dark:bg-white/5"
              role="group"
              aria-label="Yazı boyutu"
            >
              {fontSizeOptions.map((option) => {
                const isActive = fontSize === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setFontSize(option.id)}
                    aria-pressed={isActive}
                    className={cn(
                      "flex h-9 items-center justify-center gap-1.5 rounded-full text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:focus-visible:ring-blue-300/60",
                      isActive
                        ? "bg-blue-600 text-white shadow-md shadow-blue-600/25"
                        : "text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white",
                    )}
                  >
                    <span className={option.sampleClass}>Aa</span>
                    {option.label}
                  </button>
                );
              })}
            </div>
          </section>

          <section className="rounded-2xl border border-neutral-200 p-4 dark:border-white/10">
            <h3 className="text-sm font-semibold">Hareket ve Arayüz</h3>
            <div className="mt-2 divide-y divide-neutral-100 dark:divide-white/5">
              <div className="flex items-center justify-between gap-3 py-2.5">
                <div className="min-w-0">
                  <p className="text-[13px] font-medium">Azaltılmış hareket</p>
                  <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                    Animasyon ve geçiş efektlerini kapatır.
                  </p>
                </div>
                <ToggleSwitch
                  label="Azaltılmış hareket"
                  checked={reducedMotion}
                  onChange={setReducedMotion}
                />
              </div>
              <div className="flex items-center justify-between gap-3 py-2.5">
                <div className="min-w-0">
                  <p className="text-[13px] font-medium">
                    Daraltılmış kenar çubuğu ile başla
                  </p>
                  <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                    Panel her açılışta simge modunda başlar.
                  </p>
                </div>
                <ToggleSwitch
                  label="Daraltılmış kenar çubuğu ile başla"
                  checked={sidebarCollapsedDefault}
                  onChange={setSidebarCollapsedDefault}
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                <div className="min-w-0">
                  <p className="text-[13px] font-medium">
                    Kenar çubuğu genişliği
                  </p>
                  <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                    Geniş moddaki panel genişliği.
                  </p>
                </div>
                <div
                  className="flex shrink-0 gap-1 rounded-full border border-neutral-300 bg-white p-1 dark:border-white/10 dark:bg-white/5"
                  role="group"
                  aria-label="Kenar çubuğu genişliği"
                >
                  {sidebarWidthOptions.map((option) => {
                    const isActive = sidebarWidth === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => setSidebarWidth(option.id)}
                        aria-pressed={isActive}
                        className={cn(
                          "h-7 rounded-full px-2.5 text-[11px] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:focus-visible:ring-blue-300/60",
                          isActive
                            ? "bg-blue-600 text-white shadow-md shadow-blue-600/25"
                            : "text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white",
                        )}
                      >
                        {option.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                <div className="min-w-0">
                  <p className="text-[13px] font-medium">
                    Sayfa başına kayıt varsayılanı
                  </p>
                  <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                    Listelerde açılışta gösterilecek kayıt sayısı. Otomatik,
                    ekrana sığan kayıt sayısını kullanır.
                  </p>
                </div>
                <div
                  className="flex shrink-0 flex-wrap gap-1 rounded-full border border-neutral-300 bg-white p-1 dark:border-white/10 dark:bg-white/5"
                  role="group"
                  aria-label="Sayfa başına kayıt varsayılanı"
                >
                  {pageSizeOptions.map((option) => {
                    const isActive = defaultPageSize === option.id;
                    return (
                      <button
                        key={String(option.id)}
                        type="button"
                        onClick={() => setDefaultPageSize(option.id)}
                        aria-pressed={isActive}
                        className={cn(
                          "h-7 rounded-full px-2.5 text-[11px] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:focus-visible:ring-blue-300/60",
                          isActive
                            ? "bg-blue-600 text-white shadow-md shadow-blue-600/25"
                            : "text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white",
                        )}
                      >
                        {option.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>
        </div>

        <section>
          <h3 className="flex items-center gap-2 text-sm font-semibold">
            <Eye className="size-4 text-blue-700 dark:text-blue-300" />
            Canlı Önizleme
          </h3>
          <div className="mt-2.5 flex flex-wrap items-center gap-3 rounded-2xl border border-neutral-200 bg-white p-4 dark:border-white/10 dark:bg-neutral-900">
            <div className="min-w-40 flex-1">
              <p className="text-base font-semibold">Tarama Özeti</p>
              <p className="mt-0.5 text-sm text-neutral-500 dark:text-neutral-400">
                Bu metin, seçtiğiniz yazı boyutu ve temayla görünür.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-600/10 px-2.5 py-1 text-[11px] font-semibold text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
              Planlandı
            </span>
            <button
              type="button"
              className="h-9 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-4 text-sm font-semibold text-white shadow-lg shadow-blue-600/25"
              tabIndex={-1}
            >
              Birincil Düğme
            </button>
            <button
              type="button"
              className="h-9 rounded-xl border border-neutral-300 bg-white px-4 text-sm font-medium text-neutral-700 dark:border-white/10 dark:bg-white/5 dark:text-neutral-200"
              tabIndex={-1}
            >
              İkincil
            </button>
          </div>
        </section>
      </div>

      <p className="mt-4 text-xs leading-5 text-neutral-500 dark:text-neutral-400">
        Tercihleriniz giriş sayfasında da geçerlidir ve sayfayı yenileseniz bile
        korunur. Sistem teması, cihazınızın açık/koyu ayarını otomatik izler.
      </p>
    </div>
  );
}
