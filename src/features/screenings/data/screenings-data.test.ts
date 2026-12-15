import { describe, expect, it } from "vitest";

import {
  formatScreeningDate,
  screeningCountdown,
  screeningTestCosts,
} from "@/features/screenings/data/screenings-data";

describe("screeningTestCosts", () => {
  it("kalemlerden toplam, kişi başı ve miktar toplamını hesaplar", () => {
    const cost = screeningTestCosts({
      employeeCount: 4,
      tests: ["Albumin", "ALT"],
      testItems: [
        { name: "Albumin", qty: 4, price: 250 },
        { name: "ALT", qty: 2, price: 100 },
      ],
    });
    expect(cost).toEqual({
      testCount: 2,
      totalQty: 6,
      total: 1200,
      unitPrice: 300,
    });
  });

  it("yalnızca test adları varsa maliyeti sıfır sayar", () => {
    const cost = screeningTestCosts({
      employeeCount: 10,
      tests: ["Albumin", "ALT", "AST"],
    });
    expect(cost).toEqual({
      testCount: 3,
      totalQty: 0,
      total: 0,
      unitPrice: 0,
    });
  });

  it("çalışan sayısı sıfırsa kişi başı yerine toplamı döner", () => {
    const cost = screeningTestCosts({
      employeeCount: 0,
      testItems: [{ name: "Albumin", qty: 3, price: 100 }],
    });
    expect(cost.total).toBe(300);
    expect(cost.unitPrice).toBe(300);
  });
});

describe("screeningCountdown", () => {
  const today = new Date("2026-12-15T12:00:00");

  it("tamamlanan ve iptal taramalar için sabit etiket döner", () => {
    expect(screeningCountdown("2026-12-20", "tamamlandi", today)).toEqual({
      tone: "done",
      label: "Tamamlandı",
    });
    expect(screeningCountdown("2026-12-20", "iptal", today)).toEqual({
      tone: "cancelled",
      label: "İptal edildi",
    });
  });

  it("bugün, yarın, yaklaşan ve geciken günleri ayırır", () => {
    expect(screeningCountdown("2026-12-15", "planlandi", today)).toEqual({
      tone: "today",
      label: "Bugün",
    });
    expect(screeningCountdown("2026-12-16", "planlandi", today)).toEqual({
      tone: "upcoming",
      label: "Yarın",
    });
    expect(screeningCountdown("2026-12-20", "devam", today)).toEqual({
      tone: "upcoming",
      label: "5 gün kaldı",
    });
    expect(screeningCountdown("2026-12-10", "planlandi", today)).toEqual({
      tone: "overdue",
      label: "5 gün gecikti",
    });
  });

  it("geçersiz tarihte null döner", () => {
    expect(screeningCountdown("gecersiz", "planlandi", today)).toBeNull();
  });
});

describe("formatScreeningDate", () => {
  it("tarihi gün ay yıl biçiminde biçimlendirir", () => {
    expect(formatScreeningDate("2026-12-05")).toBe("05 Ara 2026");
  });
});
