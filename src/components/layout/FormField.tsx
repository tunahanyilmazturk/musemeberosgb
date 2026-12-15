import type { ReactNode } from "react";

import { SettingsField } from "@/features/settings/components/SettingsControls";
import { cn } from "@/lib/utils";

export function FormField({
  label,
  htmlFor,
  error,
  className,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <SettingsField label={label} htmlFor={htmlFor} className={className}>
      {children}
      {error ? (
        <p
          role="alert"
          className="mt-1.5 text-xs text-red-600 dark:text-red-300"
        >
          {error}
        </p>
      ) : null}
    </SettingsField>
  );
}

export function SummaryRow({
  label,
  value,
  bold = false,
  compact = false,
}: {
  label: string;
  value: ReactNode;
  bold?: boolean;
  compact?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex items-center justify-between gap-3 text-sm",
        compact ? "py-1" : "py-1.5",
        bold && "text-base",
      )}
    >
      <span className="shrink-0 text-neutral-500 dark:text-neutral-400">
        {label}
      </span>
      <span
        className={cn("min-w-0 text-right", bold ? "font-bold" : "font-medium")}
      >
        {value}
      </span>
    </div>
  );
}
