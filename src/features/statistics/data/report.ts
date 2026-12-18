import type { Screening } from "@/features/screenings/data/screenings-data";

export function monthlyReport(
  records: Screening[],
  range: "6A" | "12A",
  now = new Date(),
) {
  const count = range === "6A" ? 6 : 12;
  const series = Array.from({ length: count }, (_, i) => {
    const date = new Date(now.getFullYear(), now.getMonth() - count + i + 1, 1);
    const key =
      date.getFullYear() + "-" + String(date.getMonth() + 1).padStart(2, "0");
    const items = records.filter((record) => record.date.startsWith(key));
    return {
      key,
      label: date.toLocaleDateString("tr-TR", { month: "short" }),
      month: date.toLocaleDateString("tr-TR", {
        month: "long",
        year: "numeric",
      }),
      items,
      count: items.length,
    };
  });
  return {
    series,
    peak: Math.max(...series.map((m) => m.count)),
    items: series.flatMap((m) => m.items),
  };
}
