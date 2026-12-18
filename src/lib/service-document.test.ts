import { describe, it, expect } from "vitest";
import {
  offerPricingNote,
  demoOffers,
} from "@/features/offers/data/offers-data";
import { demoScreenings } from "@/features/screenings/data/screenings-data";
import {
  buildOfferTestRows,
  buildOfferPdfDoc,
} from "@/features/offers/components/offer-pdf";
import { buildScreeningPdfDoc } from "@/features/screenings/components/screening-pdf";
import { formatDateTr } from "./format";

describe("Hizmet belgeleri", () => {
  it("kayıtlı miktar ve birim fiyatı katalogdan bağımsız tutar", () => {
    const item = { name: "ALT", qty: 3, price: 12.35 };
    expect(buildOfferTestRows({ ...demoOffers[0], testItems: [item] })).toEqual(
      [{ ...item, total: 37.05 }],
    );
  });
  it("kişi başı yuvarlamanın kalem toplamına etkisini açıklar", () => {
    const note = offerPricingNote(
      {
        ...demoOffers[0],
        employeeCount: 320,
        unitPrice: 15.19,
        testItems: [{ name: "ALT", qty: 180, price: 27 }],
      },
      "TRY",
    );
    expect(note).toContain("yuvarlama farkı");
    expect(note).toContain("0,80");
  });
  it("eski kayıtlara kalem fiyatı uydurmaz", () => {
    const offer = { ...demoOffers[0], testItems: undefined, tests: ["ALT"] };
    expect(buildOfferTestRows(offer)[0].price).toBeNull();
  });
  it("özel notları varsayılan olarak yazdırmaz", () => {
    const doc = buildOfferPdfDoc(
      { ...demoOffers[0], notes: "Yalnızca iç kullanım" },
      { currency: "TRY", paymentDays: "30" },
    );
    expect(JSON.stringify(doc.content)).not.toContain("Yalnızca iç kullanım");
  });
  it("aynı gün biten ek seansın tarihini ve saatini içerir", () => {
    const date = "2029-02-14";
    const doc = buildScreeningPdfDoc({
      ...demoScreenings[0],
      extraSessions: [{ date, endDate: date, time: "13:25", endTime: "15:55" }],
    });
    const body = JSON.stringify(doc.content);
    expect(body).toContain(formatDateTr(date));
    expect(body).toContain("13:25");
    expect(body).toContain("15:55");
  });
});
