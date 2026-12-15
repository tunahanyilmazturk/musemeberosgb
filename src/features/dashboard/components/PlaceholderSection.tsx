import { ArrowRight, LayoutDashboard } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { Section } from "@/features/dashboard/data/dashboard-data";

export function PlaceholderSection({
  section,
  onBack,
}: {
  section: Section;
  onBack: () => void;
}) {
  const Icon = section.icon;

  return (
    <div className="animate-in fade-in slide-in-from-bottom-3 flex min-h-[320px] flex-col items-center justify-center rounded-3xl border border-dashed border-neutral-300 px-6 py-16 text-center duration-500 dark:border-white/15 lg:min-h-0 lg:flex-1">
      <span className="flex size-14 items-center justify-center rounded-2xl bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
        <Icon className="size-7" />
      </span>
      <h2 className="mt-5 text-xl font-semibold tracking-tight">
        {section.label} modülü
      </h2>
      <p className="mt-2 max-w-md text-sm leading-6 text-neutral-500 dark:text-neutral-400">
        Bu bölüm bir sonraki adımda eklenecek. Şimdilik yalnızca{" "}
        <strong>Genel Bakış</strong> dashboard'ı aktif.
      </p>
      <Button
        type="button"
        onClick={onBack}
        className="mt-6 h-9 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 shadow-lg shadow-blue-600/25 hover:from-blue-500 hover:to-indigo-500"
      >
        <LayoutDashboard />
        Genel Bakışa Dön
        <ArrowRight />
      </Button>
    </div>
  );
}
