import { describe, expect, it } from "vitest";

import {
  formatDisplayValue,
  parseDateValue,
  parseNumberTr,
} from "./cell-format";

describe("parseNumberTr", () => {
  it("Türkçe biçimleri çözer", () => {
    expect(parseNumberTr("1.234,56")).toBe(1234.56);
    expect(parseNumberTr("45.000")).toBe(45000);
    expect(parseNumberTr("12,5")).toBe(12.5);
    expect(parseNumberTr("-3,25")).toBe(-3.25);
    expect(parseNumberTr("1 234,5")).toBe(1234.5);
  });

  it("nokta ondalığı ve düz sayıları çözer", () => {
    expect(parseNumberTr("1.5")).toBe(1.5);
    expect(parseNumberTr("45000")).toBe(45000);
    expect(parseNumberTr("0")).toBe(0);
  });

  it("çözemediği girdilerde null döner", () => {
    expect(parseNumberTr("abc")).toBeNull();
    expect(parseNumberTr("")).toBeNull();
    expect(parseNumberTr("2026-12-18")).toBeNull();
    expect(parseNumberTr("18.12.2026")).toBeNull();
  });
});

describe("formatDisplayValue", () => {
  it("para biçimini uygular", () => {
    const formatted = formatDisplayValue(31000, "currency");
    expect(formatted).toContain("₺");
    expect(formatted).toContain("31.000");
  });

  it("yüzde ve sayı biçimlerini uygular", () => {
    expect(formatDisplayValue(0.125, "percent")).toContain("%12");
    expect(formatDisplayValue(45000, "number")).toBe("45.000,00");
    expect(formatDisplayValue(2.5, "general")).toBe("2,5");
  });

  it("tarih biçimini uygular", () => {
    expect(formatDisplayValue("2026-12-18", "date")).toBe("18.12.2026");
    expect(formatDisplayValue("18.12.2026", "date")).toBe("18.12.2026");
    expect(formatDisplayValue("bugün", "date")).toBe("bugün");
  });

  it("metin biçiminde ham değeri korur", () => {
    expect(formatDisplayValue(123, "text")).toBe("123");
    expect(formatDisplayValue("metin", undefined)).toBe("metin");
  });
});

describe("parseDateValue", () => {
  it("ISO ve Türkçe tarihleri çözer", () => {
    expect(parseDateValue("2026-01-05")?.getDate()).toBe(5);
    expect(parseDateValue("5.1.2026")?.getFullYear()).toBe(2026);
    expect(parseDateValue("tarih değil")).toBeNull();
  });
});
