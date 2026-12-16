import { useEffect, useState } from "react";

import { FileText, Moon, ShieldCheck, Stethoscope, Sun } from "lucide-react";
import { Toaster } from "sonner";

import { useTheme } from "@/app/providers/theme-context";
import { BackgroundDecor } from "@/components/layout/BackgroundDecor";
import { BrandName } from "@/components/layout/BrandName";
import { LoginFormCard } from "@/features/auth/LoginFormCard";
import { loadCompanies } from "@/features/companies/data/companies-data";
import { loadOffers } from "@/features/offers/data/offers-data";
import { loadScreenings } from "@/features/screenings/data/screenings-data";

const features = [
  {
    icon: Stethoscope,
    title: "Tarama Planlama",
    description: "Vardiyalı tarama programları ve saha takibi",
  },
  {
    icon: FileText,
    title: "Teklif ve PDF",
    description: "Fiyatlandırma, koşullar ve hazır belgeler",
  },
  {
    icon: ShieldCheck,
    title: "Yetki Yönetimi",
    description: "Personel bazlı bölüm yetkileri",
  },
];

export function LoginPage({
  onLogin,
}: {
  onLogin: (username: string, password: string, remember: boolean) => boolean;
}) {
  const { isDark, toggleTheme } = useTheme();

  useEffect(() => {
    document.title = "Giriş Yap | osgbhub";
  }, []);

  const [stats] = useState(() => ({
    companies: loadCompanies().length,
    screenings: loadScreenings().filter(
      (screening) =>
        screening.status === "planlandi" || screening.status === "devam",
    ).length,
    offers: loadOffers().filter((offer) => offer.status === "beklemede").length,
  }));

  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden bg-neutral-100 text-neutral-900 dark:bg-neutral-950 dark:text-white lg:h-dvh">
      <BackgroundDecor />

      <button
        type="button"
        onClick={toggleTheme}
        aria-label={isDark ? "Aydınlık moda geç" : "Karanlık moda geç"}
        title={isDark ? "Aydınlık moda geç" : "Karanlık moda geç"}
        className="absolute right-4 top-4 z-20 flex size-10 items-center justify-center rounded-full border border-neutral-300 bg-white/70 text-neutral-700 shadow-sm backdrop-blur transition hover:bg-neutral-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:border-white/10 dark:bg-white/5 dark:text-neutral-200 dark:hover:bg-white/10 dark:focus-visible:ring-blue-300/60"
      >
        {isDark ? (
          <Sun className="size-[18px]" />
        ) : (
          <Moon className="size-[18px]" />
        )}
      </button>

      <main className="relative z-10 flex flex-1 items-center justify-center overflow-y-auto p-4 sm:p-6">
        <div className="animate-in fade-in zoom-in-95 slide-in-from-bottom-4 grid w-full max-w-5xl overflow-hidden rounded-[28px] border border-neutral-200 bg-white shadow-2xl shadow-neutral-900/10 duration-500 dark:border-white/10 dark:bg-neutral-900 lg:grid-cols-[1.05fr_1fr]">
          {/* Sol: marka paneli */}
          <section className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-blue-700 via-blue-600 to-indigo-700 p-8 text-white lg:flex">
            <div
              aria-hidden="true"
              className="login-grid-bg absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_90%_80%_at_20%_10%,black,transparent)]"
            />
            <div
              aria-hidden="true"
              className="animate-float pointer-events-none absolute -right-16 -top-20 size-64 rounded-full bg-white/10 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="animate-float-delayed pointer-events-none absolute -bottom-24 -left-10 size-56 rounded-full bg-indigo-300/25 blur-3xl"
            />

            <div className="relative">
              <div className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-xl bg-white/15 shadow-lg backdrop-blur">
                  <ShieldCheck className="size-6 text-white" />
                </span>
                <span className="text-lg font-bold tracking-tight">
                  <span className="text-white">osgb</span>
                  <span className="text-blue-300">hub</span>
                </span>
              </div>

              <span className="mt-10 inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-widest text-blue-100 backdrop-blur">
                İş Sağlığı ve Güvenliği Platformu
              </span>
              <h1 className="mt-4 text-4xl font-bold leading-[1.08] tracking-tight">
                Sahanın nabzı,{" "}
                <span className="bg-gradient-to-r from-white to-blue-200 bg-clip-text text-transparent">
                  tek ekranda.
                </span>
              </h1>
              <p className="mt-3 max-w-md text-sm leading-6 text-blue-100/90">
                Mobil sağlık taramalarınızı, tekliflerinizi ve ekibinizi tek
                panelden, eksiksiz ve izlenebilir şekilde yönetin.
              </p>

              <ul className="mt-7 space-y-3.5">
                {features.map((feature) => (
                  <li key={feature.title} className="flex items-center gap-3">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-white/12 backdrop-blur">
                      <feature.icon className="size-4.5" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold leading-tight">
                        {feature.title}
                      </span>
                      <span className="block truncate text-xs text-blue-100/80">
                        {feature.description}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="relative mt-10 grid grid-cols-3 gap-2 border-t border-white/15 pt-5">
              {[
                { value: stats.companies, label: "Firma" },
                { value: stats.screenings, label: "Aktif Tarama" },
                { value: stats.offers, label: "Bekleyen Teklif" },
              ].map((stat) => (
                <div key={stat.label}>
                  <p className="text-xl font-bold tabular-nums">{stat.value}</p>
                  <p className="text-[11px] text-blue-100/80">{stat.label}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Sağ: form */}
          <section className="relative flex flex-col justify-center p-6 sm:p-9">
            <div className="mb-6 flex items-center gap-3 lg:hidden">
              <span className="flex size-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 shadow-lg shadow-blue-600/30">
                <ShieldCheck className="size-6 text-white" />
              </span>
              <span className="min-w-0">
                <BrandName className="text-lg" />
                <span className="block text-[11px] text-neutral-500 dark:text-neutral-400">
                  İş Sağlığı ve Güvenliği Platformu
                </span>
              </span>
            </div>

            <LoginFormCard onLogin={onLogin} />
          </section>
        </div>
      </main>

      <footer className="relative z-10 shrink-0 pb-4 pt-1 text-center text-[11px] text-neutral-500 dark:text-neutral-500">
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
