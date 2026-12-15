import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export function SettingsField({
  label,
  htmlFor,
  className,
  children,
}: {
  label: string;
  htmlFor: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={className}>
      <label
        htmlFor={htmlFor}
        className="text-[13px] font-medium text-neutral-700 dark:text-neutral-200"
      >
        {label}
      </label>
      <div className="mt-1.5">{children}</div>
    </div>
  );
}

export function ToggleSwitch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative h-6 w-11 shrink-0 rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:focus-visible:ring-blue-300/60",
        checked ? "bg-blue-600" : "bg-neutral-300 dark:bg-neutral-600",
      )}
    >
      <span
        className={cn(
          "absolute top-0.5 size-5 rounded-full bg-white shadow transition-all",
          checked ? "left-[22px]" : "left-0.5",
        )}
      />
    </button>
  );
}

export function SettingsRow({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-neutral-100 py-3 last:border-b-0 dark:border-white/5">
      <div className="min-w-0">
        <p className="text-sm font-medium">{title}</p>
        <p className="mt-0.5 text-xs leading-5 text-neutral-500 dark:text-neutral-400">
          {description}
        </p>
      </div>
      {children}
    </div>
  );
}

export const settingsInputClass =
  "h-10 rounded-xl border-neutral-300 bg-white px-3.5 text-sm text-neutral-900 shadow-sm placeholder:text-neutral-400 hover:border-neutral-400 focus-visible:border-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/25 dark:border-white/10 dark:bg-white/5 dark:text-white dark:shadow-none dark:placeholder:text-neutral-500 dark:hover:border-white/25 dark:focus-visible:border-blue-400 dark:focus-visible:ring-blue-400/30";

export const settingsTextareaClass =
  "w-full resize-none rounded-xl border border-neutral-300 bg-white px-3.5 py-2.5 text-sm text-neutral-900 shadow-sm placeholder:text-neutral-400 hover:border-neutral-400 focus-visible:border-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/25 dark:border-white/10 dark:bg-white/5 dark:text-white dark:shadow-none dark:placeholder:text-neutral-500 dark:hover:border-white/25 dark:focus-visible:border-blue-400 dark:focus-visible:ring-blue-400/30";

export const settingsSelectClass =
  "h-10 w-full rounded-xl border border-neutral-300 bg-white px-3 text-sm text-neutral-900 shadow-sm focus-visible:border-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/25 dark:border-white/10 dark:bg-neutral-900 dark:text-white dark:shadow-none dark:focus-visible:border-blue-400 dark:focus-visible:ring-blue-400/30";
