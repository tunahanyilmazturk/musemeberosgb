import { describe, expect, it } from "vitest";

import {
  FormulaError,
  columnIndex,
  columnLabel,
  createResolver,
  formatCellRef,
  parseCellRef,
} from "./formula";
import type { CellData, SheetData, Workbook } from "./spreadsheet-data";
import { createEmptySheet, createSheetId } from "./spreadsheet-data";

function makeWorkbook(
  cells: Record<string, CellData>,
  extraSheets: SheetData[] = [],
): Workbook {
  const main: SheetData = {
    id: "main",
    name: "Sayfa1",
    cells,
    rows: 24,
    cols: 8,
  };
  return {
    sheets: [main, ...extraSheets],
    activeSheetId: "main",
  };
}

function valueOf(workbook: Workbook, sheetId: string, ref: string) {
  return createResolver(workbook).resolve(sheetId, ref);
}

function evalFormula(workbook: Workbook, sheetId: string, formula: string) {
  return createResolver(workbook).evaluate(sheetId, formula);
}

describe("sütun ve hücre başvuruları", () => {
  it("sütun harflerini karşılıklı çevirir", () => {
    expect(columnLabel(0)).toBe("A");
    expect(columnLabel(25)).toBe("Z");
    expect(columnLabel(26)).toBe("AA");
    expect(columnIndex("AA")).toBe(26);
    expect(columnIndex("ab")).toBe(27);
    expect(columnIndex("1")).toBe(-1);
  });

  it("hücre başvurusunu ayrıştırır ve biçimlendirir", () => {
    expect(parseCellRef("B12")).toEqual({ col: 1, row: 12 });
    expect(parseCellRef("$c$3")).toEqual({ col: 2, row: 3 });
    expect(parseCellRef("hello")).toBeNull();
    expect(formatCellRef(2, 7)).toBe("C7");
  });
});

describe("formül motoru", () => {
  it("temel aritmetik ve önceliği hesaplar", () => {
    const wb = makeWorkbook({});
    expect(evalFormula(wb, "main", "1+2*3")).toBe(7);
    expect(evalFormula(wb, "main", "(1+2)*3")).toBe(9);
    expect(evalFormula(wb, "main", "10/4")).toBe(2.5);
    expect(evalFormula(wb, "main", "-5+2")).toBe(-3);
    expect(evalFormula(wb, "main", "2^10")).toBe(1024);
  });

  it("hücre başvurularını çözer", () => {
    const wb = makeWorkbook({
      A1: { v: "10" },
      A2: { v: "32" },
      A3: { v: "=A1-A2" },
      B1: { v: "Merhaba" },
    });
    expect(valueOf(wb, "main", "A3")).toBe(-22);
    expect(valueOf(wb, "main", "B1")).toBe("Merhaba");
    expect(valueOf(wb, "main", "Z9")).toBeUndefined();
  });

  it("TOPLAM ve istatistik işlevlerini çalıştırır", () => {
    const wb = makeWorkbook({
      A1: { v: "5" },
      A2: { v: "15" },
      A3: { v: "10" },
      A4: { v: "metin" },
      B1: { v: "=SUM(A1:A3)" },
      B2: { v: "=AVERAGE(A1:A3)" },
      B3: { v: "=MIN(A1:A3)" },
      B4: { v: "=MAX(A1:A4)" },
      B5: { v: "=COUNT(A1:A4)" },
      B6: { v: "=COUNTA(A1:A4)" },
    });
    expect(valueOf(wb, "main", "B1")).toBe(30);
    expect(valueOf(wb, "main", "B2")).toBe(10);
    expect(valueOf(wb, "main", "B3")).toBe(5);
    expect(valueOf(wb, "main", "B4")).toBe(15);
    expect(valueOf(wb, "main", "B5")).toBe(3);
    expect(valueOf(wb, "main", "B6")).toBe(4);
  });

  it("Türkçe işlev adlarını ve noktalı virgül ayracını destekler", () => {
    const wb = makeWorkbook({
      A1: { v: "1,5" },
      A2: { v: "2,5" },
      B1: { v: "=TOPLA(A1;A2)" },
      B2: { v: '=EĞER(A1>1;"büyük";"küçük")' },
      B3: { v: "=ORTALAMA(A1;A2)" },
    });
    expect(valueOf(wb, "main", "B1")).toBe(4);
    expect(valueOf(wb, "main", "B2")).toBe("büyük");
    expect(valueOf(wb, "main", "B3")).toBe(2);
  });

  it("yüzde işlecini ve yüzde biçimli hücreyi çözer", () => {
    const wb = makeWorkbook({
      A1: { v: "%12,5", fmt: "percent" },
      B1: { v: "=50%" },
      B2: { v: "=A1*200" },
    });
    expect(valueOf(wb, "main", "A1")).toBeCloseTo(0.125);
    expect(valueOf(wb, "main", "B1")).toBe(0.5);
    expect(valueOf(wb, "main", "B2")).toBeCloseTo(25);
  });

  it("sayfalar arası başvuruları çözer", () => {
    const other: SheetData = {
      id: createSheetId(),
      name: "İkinci Sayfa",
      cells: { A1: { v: "41" } },
      rows: 24,
      cols: 8,
    };
    const wb = makeWorkbook(
      {
        A1: { v: "='İkinci Sayfa'!A1+1" },
        A2: { v: "=Sayfa1!A1" },
      },
      [other],
    );
    expect(valueOf(wb, "main", "A1")).toBe(42);
    expect(valueOf(wb, other.id, "A1")).toBe(41);
  });

  it("metin birleştirme ve karşılaştırmaları yapar", () => {
    const wb = makeWorkbook({
      A1: { v: "Toplam: " },
      A2: { v: "30" },
      B1: { v: "=A1&A2" },
      B2: { v: "=A2>=30" },
    });
    expect(valueOf(wb, "main", "B1")).toBe("Toplam: 30");
    expect(valueOf(wb, "main", "B2")).toBe(true);
  });

  it("sıfıra bölmede ve döngüde hata üretir", () => {
    const wb = makeWorkbook({
      A1: { v: "=1/0" },
      B1: { v: "=B2+1" },
      B2: { v: "=B1+1" },
      C1: { v: "=BİLİNMEYEN(1)" },
    });
    expect(() => valueOf(wb, "main", "A1")).toThrowError(
      expect.objectContaining<Partial<FormulaError>>({ code: "#SIFIR!" }),
    );
    expect(() => valueOf(wb, "main", "B1")).toThrowError(
      expect.objectContaining<Partial<FormulaError>>({ code: "#DÖNGÜ!" }),
    );
    expect(() => valueOf(wb, "main", "C1")).toThrowError(
      expect.objectContaining<Partial<FormulaError>>({ code: "#AD?" }),
    );
  });

  it("yUVARLA ve MUTLAK işlevlerini çalıştırır", () => {
    const wb = makeWorkbook({});
    expect(evalFormula(wb, "main", "ROUND(3.14159,2)")).toBeCloseTo(3.14);
    expect(evalFormula(wb, "main", "ABS(-7)")).toBe(7);
    expect(evalFormula(wb, "main", "YUVARLA(2,567;2)")).toBe(2.57);
  });
});

describe("createEmptySheet", () => {
  it("varsayılan boyutlarla boş sayfa oluşturur", () => {
    const sheet = createEmptySheet("Test");
    expect(sheet.name).toBe("Test");
    expect(sheet.rows).toBeGreaterThanOrEqual(20);
    expect(sheet.cols).toBeGreaterThanOrEqual(6);
    expect(sheet.cells).toEqual({});
  });
});
