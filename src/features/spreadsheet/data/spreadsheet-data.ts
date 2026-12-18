import { readStorage, writeStorage } from "@/lib/storage";

export const SPREADSHEET_STORAGE_KEY = "osgbhub-spreadsheet-v1";

export const MIN_SHEET_ROWS = 20;
export const MIN_SHEET_COLS = 6;
export const DEFAULT_SHEET_ROWS = 24;
export const DEFAULT_SHEET_COLS = 8;

export type CellFormat =
  "general" | "number" | "currency" | "percent" | "date" | "text";

export const cellFormatLabels: Record<CellFormat, string> = {
  general: "Genel",
  number: "Sayı",
  currency: "Para (₺)",
  percent: "Yüzde",
  date: "Tarih",
  text: "Metin",
};

export type CellData = {
  /** Hücreye yazılan ham değer; formüller "=" ile başlar. */
  v: string;
  fmt?: CellFormat;
};

export type SheetData = {
  id: string;
  name: string;
  cells: Record<string, CellData>;
  rows: number;
  cols: number;
};

export type Workbook = {
  sheets: SheetData[];
  activeSheetId: string;
};

export function createSheetId(): string {
  return `sheet-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function createEmptySheet(name: string): SheetData {
  return {
    id: createSheetId(),
    name,
    cells: {},
    rows: DEFAULT_SHEET_ROWS,
    cols: DEFAULT_SHEET_COLS,
  };
}

/** İlk açılışta görünen örnek çalışma kitabı: aylık gelir/gider özetleri. */
export function createSeedWorkbook(): Workbook {
  const cells: Record<string, CellData> = {
    A1: { v: "Ay" },
    B1: { v: "Gelir" },
    C1: { v: "Gider" },
    D1: { v: "Net" },
    A2: { v: "Ocak" },
    B2: { v: "45000", fmt: "currency" },
    C2: { v: "32000", fmt: "currency" },
    D2: { v: "=B2-C2", fmt: "currency" },
    A3: { v: "Şubat" },
    B3: { v: "45000", fmt: "currency" },
    C3: { v: "28500", fmt: "currency" },
    D3: { v: "=B3-C3", fmt: "currency" },
    A4: { v: "Mart" },
    B4: { v: "47500", fmt: "currency" },
    C4: { v: "30100", fmt: "currency" },
    D4: { v: "=B4-C4", fmt: "currency" },
    A5: { v: "Toplam" },
    B5: { v: "=SUM(B2:B4)", fmt: "currency" },
    C5: { v: "=SUM(C2:C4)", fmt: "currency" },
    D5: { v: "=SUM(D2:D4)", fmt: "currency" },
  };
  const sheet: SheetData = {
    id: createSheetId(),
    name: "Bütçe",
    cells,
    rows: DEFAULT_SHEET_ROWS,
    cols: DEFAULT_SHEET_COLS,
  };
  return { sheets: [sheet], activeSheetId: sheet.id };
}

function normalizeSheet(raw: unknown, index: number): SheetData | null {
  if (!raw || typeof raw !== "object") {
    return null;
  }
  const sheet = raw as Partial<SheetData>;
  const name =
    typeof sheet.name === "string" && sheet.name.trim()
      ? sheet.name.trim()
      : `Sayfa${index + 1}`;
  const cells: Record<string, CellData> = {};
  if (sheet.cells && typeof sheet.cells === "object") {
    Object.entries(sheet.cells).forEach(([ref, cell]) => {
      if (cell && typeof cell === "object" && "v" in cell) {
        const data = cell as CellData;
        cells[ref] = {
          v: String(data.v),
          ...(data.fmt ? { fmt: data.fmt } : {}),
        };
      }
    });
  }
  return {
    id: typeof sheet.id === "string" && sheet.id ? sheet.id : createSheetId(),
    name,
    cells,
    rows: Math.max(
      MIN_SHEET_ROWS,
      typeof sheet.rows === "number" ? sheet.rows : DEFAULT_SHEET_ROWS,
    ),
    cols: Math.max(
      MIN_SHEET_COLS,
      typeof sheet.cols === "number" ? sheet.cols : DEFAULT_SHEET_COLS,
    ),
  };
}

export function loadWorkbook(): Workbook {
  try {
    const raw = readStorage(SPREADSHEET_STORAGE_KEY);
    if (!raw) {
      return createSeedWorkbook();
    }
    const parsed = JSON.parse(raw) as Partial<Workbook>;
    const sheets = Array.isArray(parsed.sheets)
      ? parsed.sheets
          .map((sheet, index) => normalizeSheet(sheet, index))
          .filter((sheet): sheet is SheetData => sheet !== null)
      : [];
    if (sheets.length === 0) {
      return createSeedWorkbook();
    }
    const activeSheetId = sheets.some(
      (sheet) => sheet.id === parsed.activeSheetId,
    )
      ? (parsed.activeSheetId as string)
      : sheets[0].id;
    return { sheets, activeSheetId };
  } catch {
    return createSeedWorkbook();
  }
}

export function saveWorkbook(workbook: Workbook): void {
  writeStorage(SPREADSHEET_STORAGE_KEY, JSON.stringify(workbook));
}

export function cloneWorkbook(workbook: Workbook): Workbook {
  return JSON.parse(JSON.stringify(workbook)) as Workbook;
}

/** Excel'in izin vermediği karakterleri temizleyip 31 karaktere sınırlar. */
export function sanitizeSheetName(name: string, fallback: string): string {
  const cleaned = name
    .replace(/[\\/?*[\]:]/g, "")
    .trim()
    .slice(0, 31);
  return cleaned || fallback;
}

/** Aynı ada sahip sayfa varsa sonuna (2), (3)... ekleyerek benzersiz yapar. */
export function uniqueSheetName(
  sheets: SheetData[],
  desired: string,
  excludeId?: string,
): string {
  const base = sanitizeSheetName(desired, "Sayfa");
  const taken = new Set(
    sheets
      .filter((sheet) => sheet.id !== excludeId)
      .map((sheet) => sheet.name.toLocaleLowerCase("tr-TR")),
  );
  if (!taken.has(base.toLocaleLowerCase("tr-TR"))) {
    return base;
  }
  let suffix = 2;
  while (taken.has(`${base} (${suffix})`.toLocaleLowerCase("tr-TR"))) {
    suffix += 1;
  }
  return `${base} (${suffix})`;
}
