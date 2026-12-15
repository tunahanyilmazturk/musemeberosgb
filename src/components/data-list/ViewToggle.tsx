import { LayoutGrid, List } from "lucide-react";

import { cn } from "@/lib/utils";

export type ViewMode = "grid" | "list";

export function ViewToggle({
  view,
  onChange,
}: {
  view: ViewMode;
  onChange: (view: ViewMode) => void;
}) {
  const buttonClass = (active: boolean) =>
    cn(
      "flex size-7 items-center justify-center rounded-full transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40",
      active
        ? "bg-blue-600 text-white shadow"
        : "text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white",
    );

  return (
    <div className="flex shrink-0 items-center gap-1 rounded-full border border-neutral-300 bg-white p-1 dark:border-white/10 dark:bg-white/5">
      <button
        type="button"
        onClick={() => onChange("grid")}
        aria-label="Kart görünümü"
        aria-pressed={view === "grid"}
        className={buttonClass(view === "grid")}
      >
        <LayoutGrid className="size-4" />
      </button>
      <button
        type="button"
        onClick={() => onChange("list")}
        aria-label="Liste görünümü"
        aria-pressed={view === "list"}
        className={buttonClass(view === "list")}
      >
        <List className="size-4" />
      </button>
    </div>
  );
}
