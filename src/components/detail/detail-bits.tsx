import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

export function InfoItem({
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
      className={cn(
        "rounded-xl bg-neutral-50 px-3 py-2.5 dark:bg-white/5",
        className,
      )}
    >
      <p className="text-[10px] font-medium uppercase tracking-wide text-neutral-500 dark:text-neutral-400">
        {label}
      </p>
      <p className="mt-0.5 truncate text-sm font-medium">{value}</p>
    </div>
  );
}

export function MetricCard({
  icon: Icon,
  label,
  value,
  sub,
  highlight = false,
  danger = false,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  sub?: string;
  highlight?: boolean;
  danger?: boolean;
}) {
  return (
    <div
      className={cn(
        "rounded-2xl border p-3 transition duration-300",
        highlight
          ? "border-transparent bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-600/25"
          : "border-neutral-200 bg-white shadow-sm shadow-neutral-900/[0.03] hover:-translate-y-0.5 hover:shadow-lg hover:shadow-neutral-900/5 dark:border-white/10 dark:bg-neutral-900 dark:shadow-none dark:hover:shadow-black/30",
      )}
    >
      <div className="flex items-center gap-2">
        <span
          className={cn(
            "flex size-8 shrink-0 items-center justify-center rounded-lg",
            highlight
              ? "bg-white/20 text-white"
              : danger
                ? "bg-red-600/10 text-red-600 dark:bg-red-400/15 dark:text-red-300"
                : "bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300",
          )}
        >
          <Icon className="size-4" />
        </span>
        <p
          className={cn(
            "truncate text-[11px] font-medium",
            highlight
              ? "text-white/80"
              : "text-neutral-500 dark:text-neutral-400",
          )}
        >
          {label}
        </p>
      </div>
      <p className="mt-2 truncate text-base font-bold tracking-tight">
        {value}
      </p>
      {sub ? (
        <p
          className={cn(
            "mt-0.5 truncate text-[11px]",
            highlight
              ? "text-white/75"
              : danger
                ? "font-medium text-red-600 dark:text-red-300"
                : "text-neutral-500 dark:text-neutral-400",
          )}
        >
          {sub}
        </p>
      ) : null}
    </div>
  );
}

export function BreakdownRow({
  label,
  value,
  bold = false,
}: {
  label: string;
  value: string;
  bold?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex items-center justify-between gap-3 py-1.5 text-sm",
        bold &&
          "border-t border-neutral-200 pt-2.5 text-base dark:border-white/10",
      )}
    >
      <span className="text-neutral-500 dark:text-neutral-400">{label}</span>
      <span className={bold ? "font-bold" : "font-medium"}>{value}</span>
    </div>
  );
}
