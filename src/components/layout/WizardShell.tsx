import { ArrowLeft, ArrowRight, Check, type LucideIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cardClass } from "@/features/dashboard/dashboard.styles";
import { cn } from "@/lib/utils";

export type WizardStep = {
  id: string;
  label: string;
  description: string;
  icon: LucideIcon;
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
          className="shrink-0 border-b border-neutral-200 bg-neutral-50/70 p-3 dark:border-white/10 dark:bg-white/[0.03] lg:border-b-0 lg:border-r"
          aria-label="Oluşturma adımları"
        >
          <nav
            aria-label="Adımlar"
            className="flex gap-1.5 overflow-x-auto [scrollbar-width:none] lg:flex-col lg:gap-0 lg:overflow-visible"
          >
            {steps.map((step, index) => {
              const isCompleted = index < currentStep;
              const isActive = index === currentStep;
              const StepIcon = step.icon;
              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => onSelectStep(index)}
                  disabled={index > currentStep}
                  aria-current={isActive ? "step" : undefined}
                  className={cn(
                    "group relative flex shrink-0 items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 lg:w-full dark:focus-visible:ring-blue-300/60",
                    isActive && "bg-blue-600/10 dark:bg-blue-400/10",
                    index < currentStep &&
                      "hover:bg-neutral-100 dark:hover:bg-white/5",
                    index > currentStep && "cursor-not-allowed opacity-60",
                  )}
                >
                  {/* Bağlantı çizgisi */}
                  {index < steps.length - 1 ? (
                    <span
                      aria-hidden="true"
                      className={cn(
                        "absolute left-[26px] top-[42px] hidden h-[calc(100%-38px)] w-px lg:block",
                        isCompleted
                          ? "bg-blue-600 dark:bg-blue-400"
                          : "bg-neutral-200 dark:bg-white/10",
                      )}
                    />
                  ) : null}
                  <span
                    className={cn(
                      "flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-bold transition",
                      isCompleted &&
                        "bg-blue-600 text-white shadow-lg shadow-blue-600/25 dark:bg-blue-500",
                      isActive &&
                        "bg-blue-600 text-white shadow-lg shadow-blue-600/25 ring-4 ring-blue-600/15 dark:bg-blue-500 dark:ring-blue-400/15",
                      !isCompleted &&
                        !isActive &&
                        "border border-neutral-300 bg-white text-neutral-500 dark:border-white/15 dark:bg-white/5 dark:text-neutral-400",
                    )}
                  >
                    {isCompleted ? (
                      <Check className="size-4" />
                    ) : (
                      <StepIcon className="size-4" />
                    )}
                  </span>
                  <span className="min-w-0">
                    <span
                      className={cn(
                        "block truncate text-[13px] font-semibold",
                        isActive && "text-blue-700 dark:text-blue-300",
                      )}
                    >
                      {step.label}
                    </span>
                    <span className="hidden truncate text-[11px] text-neutral-500 dark:text-neutral-400 lg:block">
                      {step.description}
                    </span>
                  </span>
                </button>
              );
            })}
          </nav>

          <p className="mt-3 hidden border-t border-neutral-200 pt-3 text-[11px] leading-5 text-neutral-500 dark:border-white/10 dark:text-neutral-400 lg:block">
            Adım {currentStep + 1} / {steps.length} — tamamladığınız adımlara
            tıklayarak geri dönebilirsiniz.
          </p>
        </aside>

        {/* Sağ: içerik + alt gezinme */}
        <div className="flex min-w-0 flex-col lg:min-h-0">
          <div className="p-4 sm:p-5 lg:min-h-0 lg:flex-1 lg:overflow-y-auto lg:[scrollbar-width:none]">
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
