import { cardClass } from "@/features/dashboard/dashboard.styles";
import { riskLegend } from "@/features/dashboard/data/dashboard-data";
import { cn } from "@/lib/utils";

export function RiskDonut() {
  return (
    <section
      className={cn(cardClass, "flex flex-col overflow-hidden p-3.5 sm:p-4")}
    >
      <h2 className="text-[15px] font-semibold">Risk Dağılımı</h2>
      <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
        Tesis genelindeki mevcut riskler
      </p>

      <div className="mt-4 flex flex-1 items-center gap-4">
        <div className="relative size-28 shrink-0">
          <div
            className="size-28 rounded-full"
            style={{
              background:
                "conic-gradient(from -90deg, #2563eb 0deg 209deg, #818cf8 209deg 306deg, #a1a1aa 306deg 342deg, #3f3f46 342deg 360deg)",
            }}
          />
          <div className="absolute inset-0 m-auto flex size-[4.5rem] flex-col items-center justify-center rounded-full bg-white dark:bg-neutral-900">
            <span className="text-lg font-bold leading-none">%58</span>
            <span className="mt-1 text-[10px] text-neutral-500 dark:text-neutral-400">
              Düşük risk
            </span>
          </div>
        </div>

        <ul className="flex-1 space-y-2">
          {riskLegend.map((item) => (
            <li
              key={item.label}
              className="flex items-center gap-2.5 text-[13px]"
            >
              <span
                className={cn("size-2.5 shrink-0 rounded-full", item.dotClass)}
              />
              <span className="flex-1 text-neutral-600 dark:text-neutral-300">
                {item.label}
              </span>
              <span className="font-semibold">{item.value}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
