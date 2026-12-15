import { Moon, ShieldCheck, Sun } from "lucide-react";
import { Toaster } from "sonner";

import { useTheme } from "@/app/providers/theme-context";
import { BackgroundDecor } from "@/components/layout/BackgroundDecor";
import { BrandName } from "@/components/layout/BrandName";
import { LoginFormCard } from "@/features/auth/LoginFormCard";
import { LoginPreview } from "@/features/auth/LoginPreview";

export function LoginPage({
  onLogin,
}: {
  onLogin: (username: string, password: string, remember: boolean) => boolean;
}) {
  const { isDark, toggleTheme } = useTheme();

  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden bg-neutral-100 text-neutral-900 dark:bg-neutral-950 dark:text-white lg:h-dvh lg:min-h-[42rem]">
      <BackgroundDecor />

      {/* Üst bar */}
      <header className="relative z-20 shrink-0">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-6 py-5 sm:px-10 lg:px-12 lg:py-4">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 shadow-lg shadow-blue-600/30">
              <ShieldCheck className="size-6 text-white" />
            </div>
            <BrandName className="text-lg" />
          </div>

          <div className="flex items-center gap-2.5">
            <div className="hidden items-center gap-2.5 rounded-full border border-neutral-200 bg-white/70 px-4 py-2 text-xs font-medium text-neutral-600 backdrop-blur dark:border-white/10 dark:bg-white/5 dark:text-neutral-300 sm:flex">
              <span className="relative flex size-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-blue-500 opacity-60" />
                <span className="relative inline-flex size-2 rounded-full bg-blue-600 dark:bg-blue-400" />
              </span>
              Tüm sistemler çalışıyor
            </div>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? "Aydınlık moda geç" : "Karanlık moda geç"}
              title={isDark ? "Aydınlık moda geç" : "Karanlık moda geç"}
              className="flex size-10 items-center justify-center rounded-full border border-neutral-300 bg-white/70 text-neutral-700 shadow-sm backdrop-blur transition hover:bg-neutral-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:border-white/10 dark:bg-white/5 dark:text-neutral-200 dark:hover:bg-white/10 dark:focus-visible:ring-blue-300/60"
            >
              {isDark ? (
                <Sun className="size-[18px]" />
              ) : (
                <Moon className="size-[18px]" />
              )}
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto grid w-full max-w-7xl flex-1 items-center gap-10 px-6 py-8 sm:px-10 lg:min-h-0 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:px-12 lg:py-4">
        {/* Sol: ürün hikayesi + panel önizlemesi */}
        <section className="animate-in fade-in slide-in-from-bottom-6 relative duration-700">
          <span className="inline-flex items-center gap-2 rounded-full border border-blue-600/20 bg-blue-600/5 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-blue-700 dark:border-blue-400/20 dark:bg-blue-400/10 dark:text-blue-300">
            <ShieldCheck className="size-3.5" />
            İş Sağlığı ve Güvenliği Platformu
          </span>

          <h1 className="mt-5 max-w-xl text-4xl font-bold leading-[1.08] tracking-tight sm:text-5xl">
            Sahanın nabzı,{" "}
            <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-500 bg-clip-text text-transparent dark:from-blue-400 dark:via-indigo-400 dark:to-blue-300">
              tek ekranda.
            </span>
          </h1>

          <p className="mt-4 max-w-xl text-base leading-7 text-neutral-600 dark:text-neutral-400">
            Denetimlerden çalışan eğitimlerine, risk analizinden doküman
            arşivine kadar tüm süreçlerinizi tek panelden, eksiksiz ve
            izlenebilir şekilde yönetin.
          </p>

          <LoginPreview />
        </section>

        <LoginFormCard onLogin={onLogin} />
      </main>

      <footer className="relative z-10 shrink-0 pb-5 pt-1 text-center text-xs text-neutral-500 dark:text-neutral-500 lg:pb-4">
        © {new Date().getFullYear()} <BrandName className="text-xs" />. Tüm
        hakları saklıdır.
      </footer>

      <Toaster
        richColors
        position="top-center"
        theme={isDark ? "dark" : "light"}
      />
    </div>
  );
}
