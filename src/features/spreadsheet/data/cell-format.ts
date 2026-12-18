import type { CellFormat } from "./spreadsheet-data";

/**
 * Türkçe sayı çözümleme: "1.234,56" → 1234.56, "45.000" → 45000,
 * "12,5" → 12.5, "1.5" → 1.5 (nokta ondalığı da kabul edilir).
 */
export function parseNumberTr(input: string): number | null {
  const trimmed = input.trim().replace(/\s+/g, "");
  if (!trimmed) {
    return null;
  }
  const hasDot = trimmed.includes(".");
  const hasComma = trimmed.includes(",");
  let normalized: string;
  if (hasDot && hasComma) {
    // Türkçe biçim: nokta binlik, virgül ondalık.
    normalized = trimmed.replace(/\./g, "").replace(",", ".");
  } else if (hasComma) {
    normalized = trimmed.replace(",", ".");
  } else if (hasDot && /^-?\d{1,3}(\.\d{3})+$/.test(trimmed)) {
    // Yalnızca nokta ve binlik grupları: "45.000" → 45000.
    normalized = trimmed.replace(/\./g, "");
  } else {
    normalized = trimmed;
  }
  const value = Number(normalized);
  return Number.isFinite(value) ? value : null;
}

const generalNumberFormat = new Intl.NumberFormat("tr-TR", {
  minimumFractionDigits: 0,
  maximumFractionDigits: 10,
});

const plainNumberFormat = new Intl.NumberFormat("tr-TR", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const currencyFormat = new Intl.NumberFormat("tr-TR", {
  style: "currency",
  currency: "TRY",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const percentFormat = new Intl.NumberFormat("tr-TR", {
  style: "percent",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const dateFormat = new Intl.DateTimeFormat("tr-TR", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

export function parseDateValue(input: string): Date | null {
  const trimmed = input.trim();
  const iso = /^(\d{4})-(\d{2})-(\d{2})/.exec(trimmed);
  if (iso) {
    const date = new Date(Number(iso[1]), Number(iso[2]) - 1, Number(iso[3]));
    return Number.isNaN(date.getTime()) ? null : date;
  }
  const tr = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(trimmed);
  if (tr) {
    const date = new Date(Number(tr[3]), Number(tr[2]) - 1, Number(tr[1]));
    return Number.isNaN(date.getTime()) ? null : date;
  }
  return null;
}

/** Hesaplanan değeri hücrenin biçimine göre gösterime çevirir. */
export function formatDisplayValue(
  value: number | string | boolean,
  format: CellFormat | undefined,
): string {
  const fmt = format ?? "general";
  if (fmt === "text") {
    return String(value);
  }
  if (fmt === "date") {
    const date = typeof value === "string" ? parseDateValue(value) : null;
    return date ? dateFormat.format(date) : String(value);
  }
  if (typeof value !== "number") {
    return String(value);
  }
  switch (fmt) {
    case "currency":
      return currencyFormat.format(value);
    case "percent":
      return percentFormat.format(value);
    case "number":
      return plainNumberFormat.format(value);
    default:
      return generalNumberFormat.format(value);
  }
}

/** Formül sonuçlarındaki sayıları argümansız gösterime hazırlar. */
export function formatGeneralNumber(value: number): string {
  return generalNumberFormat.format(value);
}
