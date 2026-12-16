import { Check } from "lucide-react";

import { cn } from "@/lib/utils";

export function CheckboxVisual({ checked }: { checked: boolean }) {
  return (
    <span
      className={cn(
        "flex size-[18px] shrink-0 items-center justify-center rounded-md border transition",
        checked
          ? "border-blue-600 bg-blue-600 text-white"
          : "border-neutral-300 bg-white text-transparent dark:border-white/20 dark:bg-white/5",
      )}
    >
      <Check className="size-3" />
    </span>
  );
}

export function SelectionCheckbox({
  checked,
  onToggle,
  label,
  className,
  disabled = false,
}: {
  checked: boolean;
  onToggle: () => void;
  label: string;
  className?: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      disabled={disabled}
      aria-pressed={checked}
      aria-label={label}
      className={cn(
        "flex items-center justify-center rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/50 disabled:cursor-not-allowed disabled:opacity-40",
        className,
      )}
    >
      <CheckboxVisual checked={checked} />
    </button>
  );
}
