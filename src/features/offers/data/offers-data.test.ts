import { describe, expect, it } from "vitest";

import {
  buildAutoOfferTitle,
  buildOfferConditions,
  enabledOfferConditions,
  nextOfferCode,
  offerTotals,
  withOfferCodes,
  type Offer,
  type OfferConditionContext,
} from "@/features/offers/data/offers-data";

const baseContext: OfferConditionContext = {
  companyName: "Atlas İnşaat A.Ş.",
  offerType: "ise-giris",
  employeeCount: 120,
  packageName: "Genel Sağlık Taraması",
  tests: [],
  offerDate: "2026-01-15",
  validUntil: "2026-02-14",
  paymentDays: "30",
  unitPrice: 0,
  vatRate: 20,
  subtotal: 0,
  grandTotal: 0,
  currency: "TRY",
};

describe("offerTotals", () => {
  it("ara toplam, KDV ve genel toplamı indirimsiz hesaplar", () => {
    const totals = offerTotals({
      employeeCount: 10,
      unitPrice: 1000,
      vatRate: 20,
    });
    expect(totals).toEqual({
      subtotal: 10000,
      discountAmount: 0,
      netSubtotal: 10000,
      vatAmount: 2000,
      grandTotal: 12000,
    });
  });

  it("yüzde indirimi yuvarlar ve KDV'yi indirimli tutar üzerinden alır", () => {
    const totals = offerTotals({
      employeeCount: 3,
      unitPrice: 333.33,
      vatRate: 20,
      discountType: "percent",
      discountRate: 10,
    });
    expect(totals.subtotal).toBeCloseTo(999.99, 5);
    expect(totals.discountAmount).toBe(100);
    expect(totals.netSubtotal).toBeCloseTo(899.99, 5);
    expect(totals.vatAmount).toBe(180);
    expect(totals.grandTotal).toBeCloseTo(1079.99, 5);
  });

  it("tutar indirimini ara toplamla sınırlar", () => {
    const totals = offerTotals({
      employeeCount: 2,
      unitPrice: 100,
      vatRate: 20,
      discountType: "amount",
      discountAmount: 5000,
    });
    expect(totals.discountAmount).toBe(200);
    expect(totals.netSubtotal).toBe(0);
    expect(totals.vatAmount).toBe(0);
    expect(totals.grandTotal).toBe(0);
  });

  it("negatif tutar indirimini sıfıra çeker", () => {
    const totals = offerTotals({
      employeeCount: 2,
      unitPrice: 100,
      vatRate: 20,
      discountType: "amount",
      discountAmount: -50,
    });
    expect(totals.discountAmount).toBe(0);
    expect(totals.grandTotal).toBe(240);
  });

  it("yüzde indirimini %100'ün üzerinde sınırlamaz (mevcut davranış)", () => {
    const totals = offerTotals({
      employeeCount: 1,
      unitPrice: 100,
      vatRate: 20,
      discountType: "percent",
      discountRate: 150,
    });
    expect(totals.discountAmount).toBe(150);
    expect(totals.netSubtotal).toBe(-50);
  });
});

describe("buildOfferConditions", () => {
  it("firma, kapsam, geçerlilik, ödeme, fiyat, planlama, raporlama ve gizlilik üretir", () => {
    const conditions = buildOfferConditions(baseContext);
    expect(conditions.map((condition) => condition.id)).toEqual([
      "kapsam",
      "gecerlilik",
      "odeme",
      "fiyat",
      "planlama",
      "raporlama",
      "gizlilik",
    ]);
    expect(conditions.every((condition) => condition.enabled)).toBe(true);
    expect(conditions[0].text).toContain("Atlas İnşaat A.Ş.");
    expect(conditions[0].text).toContain("120 çalışan");
    expect(conditions[0].text).toContain("Genel Sağlık Taraması");
    expect(conditions[2].text).toContain("30 gün vadeli");
    expect(conditions[3].text).toContain("%20");
  });

  it("firma yoksa 'İlgili firma' ve çalışan yoksa 'çalışanlar' yazar", () => {
    const conditions = buildOfferConditions({
      ...baseContext,
      companyName: "  ",
      employeeCount: 0,
      offerType: "periyodik",
    });
    expect(conditions[0].text).toContain("İlgili firma");
    expect(conditions[0].text).toContain("çalışanlar");
    expect(conditions[0].text).toContain("Periyodik Muayene");
  });

  it("3'ten fazla testi kısaltır", () => {
    const conditions = buildOfferConditions({
      ...baseContext,
      tests: ["Hemogram", "AKŞ", "Kolesterol", "ALT", "AST"],
    });
    expect(conditions[0].text).toContain(
      "Hemogram, AKŞ, Kolesterol ve 2 ek test",
    );
  });

  it("indirim varsa indirim maddesi ekler", () => {
    const conditions = buildOfferConditions({
      ...baseContext,
      discountText: "%10",
    });
    expect(conditions.some((condition) => condition.id === "indirim")).toBe(
      true,
    );
    expect(
      conditions.find((condition) => condition.id === "indirim")?.text,
    ).toContain("%10 indirim");
  });

  it("birim fiyat doluysa tutarları yazar", () => {
    const conditions = buildOfferConditions({
      ...baseContext,
      unitPrice: 500,
      subtotal: 60000,
      grandTotal: 72000,
    });
    expect(conditions[3].text).toContain("ara toplam");
    expect(conditions[3].text).toContain("KDV dahil genel toplam");
  });
});

describe("enabledOfferConditions", () => {
  it("devre dışı ve boş metinli maddeleri eler", () => {
    const result = enabledOfferConditions({
      conditions: [
        { id: "a", text: "Geçerli", enabled: true },
        { id: "b", text: "Kapalı", enabled: false },
        { id: "c", text: "   ", enabled: true },
      ],
    });
    expect(result.map((condition) => condition.id)).toEqual(["a"]);
  });

  it("koşul listesi yoksa boş dizi döner", () => {
    expect(enabledOfferConditions({})).toEqual([]);
  });
});

describe("buildAutoOfferTitle", () => {
  it("firma yoksa boş başlık döner", () => {
    expect(buildAutoOfferTitle("", "ise-giris", "2026-01-15")).toBe("");
  });

  it("teklif türüne göre başlık üretir", () => {
    expect(buildAutoOfferTitle("Atlas", "ise-giris", "2026-01-15")).toMatch(
      /^Atlas İşe Giriş Teklifi \(/,
    );
    expect(buildAutoOfferTitle("Atlas", "periyodik", "")).toBe(
      "Atlas Periyodik Muayene Teklifi",
    );
  });

  it("tarih verilirse parantez içinde ekler", () => {
    const title = buildAutoOfferTitle("Atlas", "ise-giris", "2026-01-15");
    expect(title).toContain("2026");
    expect(title.endsWith(")")).toBe(true);
  });
});

describe("teklif kodu", () => {
  const make = (id: number, offerDate: string, code?: string): Offer =>
    ({ id, offerDate, code }) as Offer;

  it("eksik kodları tarihe göre sırayla doldurur", () => {
    const coded = withOfferCodes([
      make(2, "2026-02-01"),
      make(1, "2026-01-01"),
      make(3, "2025-12-01", "TKL-2025-007"),
    ]);
    expect(coded.find((offer) => offer.id === 1)?.code).toBe("TKL-2026-001");
    expect(coded.find((offer) => offer.id === 2)?.code).toBe("TKL-2026-002");
    expect(coded.find((offer) => offer.id === 3)?.code).toBe("TKL-2025-007");
  });

  it("sonraki kodu yıl bazında en büyük sıranın üstünden verir", () => {
    expect(
      nextOfferCode([make(1, "2026-01-01", "TKL-2026-002")], "2026-03-01"),
    ).toBe("TKL-2026-003");
    expect(nextOfferCode([], "2027-01-01")).toBe("TKL-2027-001");
  });
});
