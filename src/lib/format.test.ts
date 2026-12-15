import { describe, expect, it } from "vitest";

import { addDaysIso, formatDateTr, formatMoney, todayIso } from "@/lib/format";

describe("formatDateTr", () => {
  it("boş değer için tire döner", () => {
    expect(formatDateTr("")).toBe("—");
  });

  it("geçersiz tarihi olduğu gibi döner", () => {
    expect(formatDateTr("gecersiz")).toBe("gecersiz");
  });

  it("ISO tarihi Türkçe kısa formata çevirir", () => {
    const formatted = formatDateTr("2026-03-05");
    expect(formatted).toMatch(/2026/);
    expect(formatted).toMatch(/05/);
  });
});

describe("formatMoney", () => {
  it("tam sayıda kuruş göstermez", () => {
    const formatted = formatMoney(1200);
    expect(formatted).toContain("1.200");
    expect(formatted).not.toContain(",");
  });

  it("ondalıklı tutarda iki basamak gösterir", () => {
    expect(formatMoney(1200.5)).toContain(",5");
  });

  it("farklı para birimini destekler", () => {
    expect(formatMoney(10, "USD")).toMatch(/[$]|USD/);
  });
});

describe("todayIso", () => {
  it("YYYY-MM-DD biçiminde bugünü döner", () => {
    expect(todayIso()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});

describe("addDaysIso", () => {
  it("gün ekler", () => {
    expect(addDaysIso("2026-01-30", 3)).toBe("2026-02-02");
  });

  it("yıl sınırını aşar", () => {
    expect(addDaysIso("2025-12-30", 5)).toBe("2026-01-04");
  });

  it("negatif gün destekler", () => {
    expect(addDaysIso("2026-03-01", -1)).toBe("2026-02-28");
  });

  it("artık yılı doğru hesaplar", () => {
    expect(addDaysIso("2028-02-28", 1)).toBe("2028-02-29");
  });
});
