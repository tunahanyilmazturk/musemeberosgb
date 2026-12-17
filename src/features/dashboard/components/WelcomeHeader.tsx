import { useState } from "react";

import {
  CalendarDays,
  GripVertical,
  Plus,
  ShieldCheck,
  Stethoscope,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { loadOffers } from "@/features/offers/data/offers-data";
import { loadScreenings } from "@/features/screenings/data/screenings-data";

export function WelcomeHeader({
  username,
  onAddInspection,
  onNavigate,
  layoutEditMode = false,
  onToggleLayout,
}: {
  username: string;
  onAddInspection: () => void;
  onNavigate?: (id: string) => void;
  layoutEditMode?: boolean;
  onToggleLayout?: () => void;
}) {
  const [screenings] = useState(loadScreenings);
  const [offers] = useState(loadOffers);

  const now = new Date();
  const hour = now.getHours();
  const greeting =
    hour < 12 ? "Günaydın" : hour < 18 ? "İyi günler" : "İyi akşamlar";
  const dateRaw = now.toLocaleDateString("tr-TR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const dateText = dateRaw.charAt(0).toUpperCase() + dateRaw.slice(1);

  const activeScreenings = screenings.filter(
    (screening) =>
      screening.status === "planlandi" || screening.status === "devam",
  ).length;
  const pendingOffers = offers.filter(
    (offer) => offer.status === "beklemede",
  ).length;
  const summaryText =
    activeScreenings > 0 || pendingOffers > 0
      ? `${activeScreenings} aktif tarama, ${pendingOffers} bekleyen teklif sizi bekliyor.`
      : "Her şey yolunda görünüyor.";

  return (
    <section className="relative shrink-0 overflow-hidden rounded-3xl bg-gradient-to-br from-blue-700 via-blue-600 to-indigo-700 px-5 py-5 text-white shadow-xl shadow-blue-600/20 sm:px-7">
      {/* Dekoratif ışık topları ve desen */}
      <div
        aria-hidden="true"
        className="animate-float pointer-events-none absolute -right-14 -top-24 size-64 rounded-full bg-white/10 blur-2xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-28 right-44 size-56 rounded-full bg-indigo-300/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 [background-image:linear-gradient(to_right,rgba(255,255,255,0.055)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.055)_1px,transparent_1px)] [background-size:36px_36px] [mask-image:linear-gradient(to_left,black,transparent_65%)]"
      />
      <ShieldCheck
        aria-hidden="true"
        className="pointer-events-none absolute -right-5 top-1/2 hidden size-44 -translate-y-1/2 rotate-12 text-white/10 lg:block"
      />

      <div className="relative flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
        <div className="min-w-0">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-blue-50 backdrop-blur">
            <CalendarDays className="size-3.5" />
            {dateText}
          </span>
          <h1 className="mt-3 text-2xl font-bold leading-tight tracking-tight sm:text-[28px]">
            {greeting},{" "}
            <span className="bg-gradient-to-r from-white to-blue-200 bg-clip-text text-transparent">
              {username}
            </span>
          </h1>
          <p className="mt-1.5 max-w-xl text-sm text-blue-100/90">
            {summaryText} İşte bugünün özeti.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {onToggleLayout ? (
            <button
              type="button"
              onClick={onToggleLayout}
              aria-pressed={layoutEditMode}
              aria-label="Kart düzenleme modu"
              title={
                layoutEditMode
                  ? "Düzenlemeyi bitir"
                  : "Kartları yeniden düzenle"
              }
              className={
                layoutEditMode
                  ? "flex size-10 items-center justify-center rounded-full bg-white text-blue-700 shadow-lg shadow-blue-900/25 transition hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
                  : "flex size-10 items-center justify-center rounded-full border border-white/35 bg-white/10 text-white backdrop-blur transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
              }
            >
              <GripVertical className="size-5" />
            </button>
          ) : null}
          <Button
            type="button"
            variant="outline"
            onClick={() => onNavigate?.("screenings")}
            className="h-10 rounded-full border-white/35 bg-white/10 px-4 text-white shadow-none backdrop-blur hover:bg-white/20 hover:text-white dark:border-white/35 dark:bg-white/10 dark:text-white dark:hover:bg-white/20"
          >
            <Stethoscope />
            Yeni Tarama
          </Button>
          <Button
            type="button"
            onClick={onAddInspection}
            className="h-10 rounded-full bg-white px-4 font-semibold text-blue-700 shadow-lg shadow-blue-900/25 hover:bg-blue-50"
          >
            <Plus />
            Yeni Denetim
          </Button>
        </div>
      </div>
    </section>
  );
}
