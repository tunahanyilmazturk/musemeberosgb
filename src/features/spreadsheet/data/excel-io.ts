import type { CellObject, WorkBook } from "xlsx";

import { parseDateValue } from "./cell-format";
import { FormulaError, formatCellRef, type ValueResolver } from "./formula";
import {
  MIN_SHEET_COLS,
  MIN_SHEET_ROWS,
  createSheetId,
  sanitizeSheetName,
  type CellFormat,
  type SheetData,
  type Workbook,
} from "./spreadsheet-data";

const EXPORT_ROW_CAP = 500;
const EXPORT_COL_CAP = 52;

const NUMBER_FORMAT_BY_CELL_FORMAT: Partial<Record<CellFormat, string>> = {
  currency: '"₺"#,##0.00',
  percent: "0.00%",
  number: "#,##0.00",
  date: "dd.mm.yyyy",
};

/** Excel'e yazarken yinelenen/geçersiz sayfa adlarını benzersiz hale getirir. */
function excelSheetName(name: string, used: Set<string>): string {
  const base = sanitizeSheetName(name, "Sayfa");
  if (!used.has(base.toLocaleLowerCase("tr-TR"))) {
    used.add(base.toLocaleLowerCase("tr-TR"));
    return base;
  }
  let suffix = 2;
  let candidate = `${base} (${suffix})`;
  while (used.has(candidate.toLocaleLowerCase("tr-TR"))) {
    suffix += 1;
    candidate = `${base} (${suffix})`;
  }
  used.add(candidate.toLocaleLowerCase("tr-TR"));
  return candidate;
}

function safeResolve(resolver: ValueResolver, sheetId: string, ref: string) {
  try {
    return resolver.resolve(sheetId, ref);
  } catch (error) {
    if (error instanceof FormulaError) {
      return error.code;
    }
    return "#DEĞER!";
  }
}

function toIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Çalışma kitabını .xlsx dosyası olarak üretir. Formüllü hücreler formülüyle,
 * biçimler Excel sayı biçimi olarak yazılır; değerler önbellek olarak eklenir.
 */
export async function buildXlsxArrayBuffer(
  workbook: Workbook,
  resolver: ValueResolver,
): Promise<ArrayBuffer> {
  const XLSX = await import("xlsx");
  const book = XLSX.utils.book_new();
  const usedNames = new Set<string>();

  for (const sheet of workbook.sheets) {
    const rows: unknown[][] = [];
    for (let row = 1; row <= sheet.rows; row += 1) {
      const line: unknown[] = [];
      for (let col = 0; col < sheet.cols; col += 1) {
        const ref = formatCellRef(col, row);
        const cell = sheet.cells[ref];
        if (!cell) {
          line.push(null);
          continue;
        }
        const computed = safeResolve(resolver, sheet.id, ref);
        if (cell.fmt === "date" && typeof computed === "string") {
          const date = parseDateValue(computed);
          line.push(date ?? computed);
          continue;
        }
        line.push(computed ?? null);
      }
      rows.push(line);
    }

    const worksheet = XLSX.utils.aoa_to_sheet(rows);
    for (let row = 1; row <= sheet.rows; row += 1) {
      for (let col = 0; col < sheet.cols; col += 1) {
        const ref = formatCellRef(col, row);
        const cell = sheet.cells[ref];
        if (!cell) {
          continue;
        }
        const isFormula = cell.v.trim().startsWith("=");
        let xlsxCell = worksheet[ref] as CellObject | undefined;
        if (isFormula && !xlsxCell) {
          xlsxCell = { t: "s", v: "" };
          worksheet[ref] = xlsxCell;
        }
        if (!xlsxCell) {
          continue;
        }
        if (isFormula) {
          xlsxCell.f = cell.v.trim().slice(1);
        }
        if (cell.fmt === "text") {
          xlsxCell.t = "s";
          xlsxCell.v = String(safeResolve(resolver, sheet.id, ref) ?? "");
        } else if (cell.fmt && NUMBER_FORMAT_BY_CELL_FORMAT[cell.fmt]) {
          xlsxCell.z = NUMBER_FORMAT_BY_CELL_FORMAT[cell.fmt] as string;
        }
      }
    }
    worksheet["!cols"] = Array.from({ length: sheet.cols }, () => ({
      wch: 18,
    }));
    XLSX.utils.book_append_sheet(
      book,
      worksheet,
      excelSheetName(sheet.name, usedNames),
    );
  }

  const written = XLSX.write(book, {
    bookType: "xlsx",
    type: "array",
  }) as ArrayBuffer | Uint8Array | number[];
  let bytes: Uint8Array;
  if (ArrayBuffer.isView(written)) {
    bytes = new Uint8Array(
      written.buffer,
      written.byteOffset,
      written.byteLength,
    );
  } else if (
    written instanceof ArrayBuffer ||
    Object.prototype.toString.call(written) === "[object ArrayBuffer]"
  ) {
    bytes = new Uint8Array(written as ArrayBuffer);
  } else {
    bytes = Uint8Array.from(written as Iterable<number>);
  }
  return bytes.buffer.slice(
    bytes.byteOffset,
    bytes.byteOffset + bytes.byteLength,
  ) as ArrayBuffer;
}

/** Çalışma kitabını .xlsx dosyası olarak indirir. */
export async function downloadWorkbookXlsx(
  workbook: Workbook,
  resolver: ValueResolver,
  filename: string,
): Promise<void> {
  const buffer = await buildXlsxArrayBuffer(workbook, resolver);
  const blob = new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function guessCellFormat(cell: CellObject): CellFormat | undefined {
  if (cell.t === "d") {
    return "date";
  }
  const format = String(cell.z ?? "");
  if (format.includes("%")) {
    return "percent";
  }
  if (/₺|\$|€|TRY|USD|EUR/i.test(format)) {
    return "currency";
  }
  if (/yyyy|yy|dd/i.test(format) && /[-/.]/.test(format)) {
    return "date";
  }
  if (/#,##0|0\.00/.test(format)) {
    return "number";
  }
  return undefined;
}

/** .xlsx (veya .csv) içeriğini çalışma kitabına çevirir. */
export async function parseXlsxArrayBuffer(
  buffer: ArrayBuffer,
): Promise<Workbook> {
  const XLSX = await import("xlsx");
  if (buffer.byteLength === 0) {
    throw new Error("Dosya boş");
  }
  const book = XLSX.read(buffer, {
    type: "array",
    cellDates: true,
    cellFormula: true,
    cellStyles: true,
  }) as WorkBook;
  if (book.SheetNames.length === 0) {
    throw new Error("Dosyada sayfa bulunamadı");
  }

  const sheets: SheetData[] = book.SheetNames.map((name) => {
    const worksheet = book.Sheets[name];
    const range = worksheet["!ref"]
      ? XLSX.utils.decode_range(worksheet["!ref"])
      : null;
    const rows = range
      ? Math.min(EXPORT_ROW_CAP, Math.max(MIN_SHEET_ROWS, range.e.r + 1))
      : MIN_SHEET_ROWS;
    const cols = range
      ? Math.min(EXPORT_COL_CAP, Math.max(MIN_SHEET_COLS, range.e.c + 1))
      : MIN_SHEET_COLS;

    const cells: SheetData["cells"] = {};
    Object.entries(worksheet).forEach(([ref, rawCell]) => {
      if (!/^[A-Z]+\d+$/.test(ref)) {
        return;
      }
      const cell = rawCell as CellObject;
      const format = guessCellFormat(cell);
      let value: string;
      if (typeof cell.f === "string" && cell.f) {
        value = `=${cell.f.replace(/_xlfn\./g, "")}`;
      } else if (cell.t === "d" && cell.v instanceof Date) {
        value = toIsoDate(cell.v);
      } else if (format === "date" && typeof cell.v === "number") {
        const parsed = XLSX.SSF.parse_date_code(cell.v);
        value = parsed
          ? `${parsed.y}-${String(parsed.m).padStart(2, "0")}-${String(
              parsed.d,
            ).padStart(2, "0")}`
          : String(cell.v);
      } else if (cell.v === undefined || cell.v === null) {
        return;
      } else {
        value = String(cell.v);
      }
      cells[ref] = { v: value, ...(format ? { fmt: format } : {}) };
    });

    return {
      id: createSheetId(),
      name: sanitizeSheetName(name, "Sayfa"),
      cells,
      rows,
      cols,
    };
  });

  return { sheets, activeSheetId: sheets[0].id };
}
