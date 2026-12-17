import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronRight,
  type LucideIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { cardClass } from "@/features/dashboard/dashboard.styles";
import { cn } from "@/lib/utils";

export type WizardStep = {
  id: string;
  label: string;
  description: string;
  icon: LucideIcon;
  valid?: boolean;
};

export function WizardShell({
  title,
  description,
  backLabel,
  steps,
  currentStep,
  onSelectStep,
  onBack,
  onCancel,
  onPrevious,
  onNext,
  nextLabel,
  nextDisabled = false,
  nextIcon: NextIcon = ArrowRight,
  children,
}: {
  title: string;
  description: string;
  backLabel: string;
  steps: WizardStep[];
  currentStep: number;
  onSelectStep: (index: number) => void;
  onBack: () => void;
  onCancel: () => void;
  onPrevious?: () => void;
  onNext: () => void;
  nextLabel: string;
  nextDisabled?: boolean;
  nextIcon?: LucideIcon;
  children: React.ReactNode;
}) {
  const isFirstStep = currentStep === 0;
  const validCount = steps.filter(
    (step, index) => step.valid ?? index < currentStep,
  ).length;
  const progressPercent =
    steps.length > 0 ? Math.round((validCount / steps.length) * 100) : 0;

  return (
    <div className="animate-in fade-in slide-in-from-right-3 flex flex-col gap-4 duration-500 lg:min-h-0 lg:flex-1">
      {/* Başlık */}
      <div className="flex shrink-0 flex-wrap items-center gap-4">
        <Button
          type="button"
          variant="outline"
          onClick={onBack}
          className="h-9 rounded-xl"
        >
          <ArrowLeft />
          <span className="hidden sm:inline">{backLabel}</span>
        </Button>
        <div className="min-w-0">
          <h1 className="truncate text-xl font-bold tracking-tight">{title}</h1>
          <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400 sm:text-sm">
            {description}
          </p>
        </div>
      </div>

      {/* Birleşik kart: adımlar + içerik */}
      <div
        className={cn(
          cardClass,
          "flex min-h-0 flex-1 flex-col overflow-hidden p-0 lg:grid lg:grid-cols-[224px_minmax(0,1fr)]",
        )}
      >
        {/* Sol: dar adım çubuğu */}
        <aside
          className="shrink-0 border-b border-neutral-200 bg-neutral-50/70 p-3 dark:border-white/10 dark:bg-white/[0.03] lg:min-h-0 lg:overflow-y-auto lg:border-b-0 lg:border-r"
          aria-label="Oluşturma adımları"
        >
          <div className="mb-3 hidden lg:block">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-semibold uppercase tracking-wide text-neutral-500 dark:text-neutral-400">
                Tamamlanan
              </span>
              <span className="font-medium text-neutral-500 dark:text-neutral-400">
                {validCount}/{steps.length} adım
              </span>
            </div>
            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-neutral-200 dark:bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 transition-all duration-500"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          <nav
            aria-label="Adımlar"
            className="flex gap-1.5 overflow-x-auto lg:flex-col lg:gap-1 lg:overflow-visible"
          >
            {steps.map((step, index) => {
              const isCompleted = step.valid ?? index < currentStep;
              const isActive = index === currentStep;
              const StepIcon = step.icon;
              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => onSelectStep(index)}
                  aria-current={isActive ? "step" : undefined}
                  aria-label={`Adım ${index + 1}: ${step.label}${isCompleted ? " (tamamlandı)" : ""}`}
                  className={cn(
                    "group relative flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 lg:w-full dark:focus-visible:ring-blue-300/60",
                    isActive
                      ? "bg-blue-600/10 ring-1 ring-blue-600/20 dark:bg-blue-400/10 dark:ring-blue-400/20"
                      : "hover:bg-neutral-100 dark:hover:bg-white/5",
                  )}
                >
                  {/* Bağlantı çizgisi */}
                  {index < steps.length - 1 ? (
                    <span
                      aria-hidden="true"
                      className={cn(
                        "absolute left-[29px] top-[46px] hidden h-[calc(100%-36px)] w-px lg:block",
                        isCompleted
                          ? "bg-blue-600 dark:bg-blue-400"
                          : "bg-neutral-200 dark:bg-white/10",
                      )}
                    />
                  ) : null}
                  <span
                    className={cn(
                      "relative z-10 flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-bold transition",
                      isCompleted &&
                        "bg-blue-600 text-white shadow-lg shadow-blue-600/25 dark:bg-blue-500",
                      isActive &&
                        "bg-blue-600 text-white shadow-lg shadow-blue-600/25 ring-4 ring-blue-600/15 dark:bg-blue-500 dark:ring-blue-400/15",
                      !isCompleted &&
                        !isActive &&
                        "border border-neutral-300 bg-white text-neutral-400 transition group-hover:border-blue-600/40 group-hover:text-blue-600 dark:border-white/15 dark:bg-white/5 dark:text-neutral-400 dark:group-hover:text-blue-300",
                    )}
                  >
                    {isCompleted ? (
                      <Check className="size-4" />
                    ) : (
                      <StepIcon className="size-[18px]" />
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span
                      className={cn(
                        "block truncate text-[13px] font-semibold",
                        isActive
                          ? "text-blue-700 dark:text-blue-300"
                          : "text-neutral-700 dark:text-neutral-200",
                      )}
                    >
                      {step.label}
                    </span>
                    <span className="hidden truncate text-[11px] text-neutral-500 dark:text-neutral-400 lg:block">
                      {step.description}
                    </span>
                  </span>
                  {isActive ? (
                    <ChevronRight className="size-4 shrink-0 text-blue-600 dark:text-blue-300" />
                  ) : null}
                </button>
              );
            })}
          </nav>

          <p className="mt-3 hidden border-t border-neutral-200 pt-3 text-[11px] leading-5 text-neutral-500 dark:border-white/10 dark:text-neutral-400 lg:block">
            Adım {currentStep + 1} / {steps.length} — tüm adımlara tıklayarak
            özgürce gezinebilirsiniz.
          </p>
        </aside>

        {/* Sağ: içerik + alt gezinme */}
        <div className="flex min-w-0 flex-col lg:min-h-0">
          <div className="p-4 sm:p-5 lg:min-h-0 lg:flex-1 lg:overflow-y-auto">
            {children}
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2.5 border-t border-neutral-200 px-4 py-3 dark:border-white/10">
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              className="h-10 rounded-xl px-4"
            >
              Vazgeç
            </Button>
            {isFirstStep ? null : (
              <Button
                type="button"
                variant="outline"
                onClick={onPrevious}
                className="h-10 rounded-xl px-4"
              >
                <ArrowLeft />
                Geri
              </Button>
            )}
            <Button
              type="button"
              onClick={onNext}
              disabled={nextDisabled}
              className="ml-auto h-10 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-5 shadow-lg shadow-blue-600/25 hover:from-blue-500 hover:to-indigo-500 disabled:opacity-50"
            >
              {nextLabel}
              <NextIcon className="size-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
