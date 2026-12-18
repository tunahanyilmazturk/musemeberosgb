import type { ReactNode } from "react";

import { X } from "lucide-react";

import { cn } from "@/lib/utils";

export function ModalShell({
  title,
  description,
  onClose,
  image,
  wide = false,
  className,
  children,
}: {
  title: string;
  description?: string;
  onClose: () => void;
  image?: string;
  wide?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className="fixed inset-0 z-[60] grid place-items-center p-3 sm:p-4">
      <button
        type="button"
        aria-label="Kapat"
        onClick={onClose}
        className="absolute inset-0 bg-neutral-950/50 backdrop-blur-sm"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onKeyDown={(e) => {
          if (e.key === "Escape") onClose();
        }}
        className={cn(
          "animate-in fade-in zoom-in-95 slide-in-from-bottom-3 relative max-h-[92dvh] w-full overflow-y-auto rounded-[24px] border border-neutral-200 bg-white shadow-2xl duration-300 dark:border-white/10 dark:bg-neutral-900",
          wide ? "max-w-xl" : "max-w-lg",
          className,
        )}
      >
        <div
          className={cn(
            "flex items-start justify-between gap-3 px-5 pt-5 sm:px-6",
            image &&
              "sticky top-0 z-10 bg-neutral-950 bg-cover bg-center py-4 text-white",
          )}
          style={
            image
              ? {
                  backgroundImage:
                    "linear-gradient(95deg,#080c16 15%,#080c16dd 58%,#102d6455),url(" +
                    image +
                    ")",
                }
              : undefined
          }
        >
          <div>
            <h2 className="text-lg font-semibold">{title}</h2>
            {description ? (
              <p
                className={cn(
                  "mt-1 text-xs",
                  image
                    ? "max-w-80 text-blue-100"
                    : "text-neutral-500 dark:text-neutral-400",
                )}
              >
                {description}
              </p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Kapat"
            className={cn(
              "flex size-9 shrink-0 items-center justify-center rounded-xl transition focus-visible:ring-2",
              image
                ? "bg-black/50 text-white hover:bg-blue-600"
                : "text-neutral-500 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-white/10",
            )}
          >
            <X className="size-5" />
          </button>
        </div>
        <div className="p-5 sm:p-6">{children}</div>
      </div>
    </div>
  );
}
