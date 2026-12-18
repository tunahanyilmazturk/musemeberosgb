import { describe, expect, it } from "vitest";

import { createResolver } from "./formula";
import { buildXlsxArrayBuffer, parseXlsxArrayBuffer } from "./excel-io";
import type { Workbook } from "./spreadsheet-data";
import { createSheetId } from "./spreadsheet-data";

function sampleWorkbook(): Workbook {
  const mainId = createSheetId();
  const secondId = createSheetId();
  return {
    sheets: [
      {
        id: mainId,
        name: "Bütçe",
        rows: 6,
        cols: 4,
        cells: {
          A1: { v: "Ay" },
          B1: { v: "Tutar" },
          A2: { v: "Ocak" },
          B2: { v: "45000", fmt: "currency" },
          B3: { v: "55000", fmt: "currency" },
          B4: { v: "=SUM(B2:B3)", fmt: "currency" },
          C1: { v: "Oran" },
          C2: { v: "0,125", fmt: "percent" },
        },
      },
      {
        id: secondId,
        name: "Notlar",
        rows: 4,
        cols: 3,
        cells: { A1: { v: "Merhaba" } },
      },
    ],
    activeSheetId: mainId,
  };
}

describe("excel-io", () => {
  it("xlsx çıktısını geri okuyup formül ve biçimleri korur", async () => {
    const workbook = sampleWorkbook();
    const resolver = createResolver(workbook);
    const buffer = await buildXlsxArrayBuffer(workbook, resolver);
    expect(buffer.byteLength).toBeGreaterThan(1000);

    const parsed = await parseXlsxArrayBuffer(buffer);
    expect(parsed.sheets).toHaveLength(2);
    expect(parsed.sheets[0].name).toBe("Bütçe");
    expect(parsed.sheets[1].cells.A1?.v).toBe("Merhaba");

    const main = parsed.sheets[0];
    expect(main.rows).toBeGreaterThanOrEqual(4);
    expect(main.cells.B4?.v).toBe("=SUM(B2:B3)");
    expect(main.cells.B4?.fmt).toBe("currency");
    expect(main.cells.B2?.fmt).toBe("currency");
    expect(main.cells.C2?.fmt).toBe("percent");
    expect(main.cells.A2?.v).toBe("Ocak");
  });

  it("sıfır sayfalı dosya yerine hata verir", async () => {
    await expect(parseXlsxArrayBuffer(new ArrayBuffer(0))).rejects.toThrow();
  });
});
