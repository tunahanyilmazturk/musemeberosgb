import { formatDateTr } from "@/lib/format";
import { buildServiceDocument } from "@/lib/service-document";
import {
  enabledOfferConditions,
  offerPricingNote,
  offerTotals,
  offerTypeLabels,
  type Offer,
} from "@/features/offers/data/offers-data";
type PdfMakeModule = typeof import("pdfmake/build/pdfmake");
type OfferPdfDoc = Parameters<PdfMakeModule["createPdf"]>[0];

let pdfMakePromise: Promise<PdfMakeModule> | null = null;

function loadPdfMake(): Promise<PdfMakeModule> {
  if (!pdfMakePromise) {
    pdfMakePromise = (async () => {
      const pdfMakeModule = await import("pdfmake/build/pdfmake");
      const pdfMake = ((pdfMakeModule as { default?: unknown }).default ??
        pdfMakeModule) as PdfMakeModule;
      const fontsModule = await import("pdfmake/build/vfs_fonts");
      const pdfFonts = ((fontsModule as { default?: unknown }).default ??
        fontsModule) as Parameters<PdfMakeModule["addVirtualFileSystem"]>[0];
      pdfMake.addVirtualFileSystem(pdfFonts);
      return pdfMake;
    })();
  }
  return pdfMakePromise;
}

export const OFFER_PDF_PREVIEW_KEY = "osgbhub-offer-pdf-preview";
export const OFFER_PDF_NAME_KEY = "osgbhub-offer-pdf-name";

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(",")[1] ?? "");
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

function slugify(text: string): string {
  const map: Record<string, string> = {
    ç: "c",
    Ç: "c",
    ğ: "g",
    Ğ: "g",
    ı: "i",
    İ: "i",
    ö: "o",
    Ö: "o",
    ş: "s",
    Ş: "s",
    ü: "u",
    Ü: "u",
  };
  return text
    .split("")
    .map((char) => map[char] ?? char)
    .join("")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function offerPdfFilename(offer: Offer): string {
  const slug = slugify(offer.companyName) || "firma";
  const datePart = offer.offerDate || new Date().toISOString().slice(0, 10);
  return `osgbhub-teklif-${slug}-${datePart}.pdf`;
}

export function buildOfferTestRows(offer: Offer) {
  if (offer.testItems?.length)
    return offer.testItems.map((item) => ({
      ...item,
      total: Math.round(item.qty * item.price * 100) / 100,
    }));
  return (offer.tests ?? []).map((name) => ({
    name,
    qty: offer.employeeCount,
    price: null,
    total: null,
  }));
}
export function buildOfferPdfDoc(
  offer: Offer,
  opts: { currency: string; paymentDays: string },
): OfferPdfDoc {
  return buildServiceDocument({
    kind: "Sağlık taraması teklifi",
    code: offer.code,
    title: offer.title?.trim() || offer.packageName,
    company: offer.companyName,
    cover: offer.coverLetter,
    notes: offer.notes,
    facts: [
      ["Teklif tarihi", formatDateTr(offer.offerDate ?? "")],
      ["Son geçerlilik", formatDateTr(offer.validUntil)],
      ["Tarama türü", offer.offerType ? offerTypeLabels[offer.offerType] : ""],
      ["Hizmet paketi", offer.packageName],
      [
        "Ödeme vadesi",
        opts.paymentDays.trim() ? opts.paymentDays + " gün" : "",
      ],
    ],
    pricingNote: offerPricingNote(offer, opts.currency),
    rows: buildOfferTestRows(offer),
    conditions: enabledOfferConditions(offer).map((c) => c.text),
    count: offer.employeeCount,
    unit: offer.unitPrice,
    vat: offer.vatRate,
    currency: opts.currency,
    totals: offerTotals(offer),
  });
}
async function buildOfferPdfBlob(
  offer: Offer,
  opts: { currency: string; paymentDays: string },
): Promise<Blob> {
  const pdfMake = await loadPdfMake();
  const pdf = pdfMake.createPdf(buildOfferPdfDoc(offer, opts));
  return pdf.getBlob();
}

export async function openOfferPdf(
  offer: Offer,
  opts: { currency: string; paymentDays: string },
): Promise<void> {
  const blob = await buildOfferPdfBlob(offer, opts);
  const filename = offerPdfFilename(offer);

  try {
    const base64 = await blobToBase64(blob);
    window.sessionStorage.setItem(OFFER_PDF_PREVIEW_KEY, base64);
    window.sessionStorage.setItem(OFFER_PDF_NAME_KEY, filename);
  } catch {
    // Oturum deposu kullanılamazsa doğrudan indirmeye düşülür.
  }

  const viewUrl = `${window.location.origin}${window.location.pathname}#/offer-pdf`;
  const win = window.open(viewUrl, "_blank");
  if (!win) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
  }
}

export async function downloadOfferPdf(
  offer: Offer,
  opts: { currency: string; paymentDays: string },
): Promise<void> {
  const blob = await buildOfferPdfBlob(offer, opts);
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = offerPdfFilename(offer);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
