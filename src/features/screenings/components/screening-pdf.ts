import { formatDateTr } from "@/lib/format";
import {
  loadSettings,
  defaultOffersSettings,
  OFFERS_SETTINGS_KEY,
} from "@/features/settings/data/settings-data";
import { buildServiceDocument } from "@/lib/service-document";
import {
  allScreeningSessions,
  enabledScreeningConditions,
  formatSessionRange,
  screeningPricingTotals,
  screeningScheduleLabel,
  screeningStatusMeta,
  screeningTypeLabels,
  type Screening,
} from "@/features/screenings/data/screenings-data";
type PdfMakeModule = typeof import("pdfmake/build/pdfmake");
type ScreeningPdfDoc = Parameters<PdfMakeModule["createPdf"]>[0];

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

export const SCREENING_PDF_PREVIEW_KEY = "osgbhub-screening-pdf-preview";
export const SCREENING_PDF_NAME_KEY = "osgbhub-screening-pdf-name";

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

export function screeningPdfFilename(screening: Screening): string {
  const slug = slugify(screening.companyName) || "firma";
  const datePart = screening.date || new Date().toISOString().slice(0, 10);
  return `osgbhub-tarama-${slug}-${datePart}.pdf`;
}

export type ScreeningPdfTestRow = {
  name: string;
  qty: number;
  price: number;
  total: number;
};

export function buildScreeningTestRows(
  screening: Screening,
): ScreeningPdfTestRow[] {
  const items = screening.testItems ?? [];
  if (items.length > 0) {
    return items.map((item) => ({
      name: item.name,
      qty: item.qty,
      price: item.price,
      total: Math.round(item.qty * item.price * 100) / 100,
    }));
  }
  const names = screening.tests ?? [];
  const qty = screening.employeeCount || 1;
  return names.map((name) => ({ name, qty, price: 0, total: 0 }));
}

export function buildScreeningPdfDoc(screening: Screening): ScreeningPdfDoc {
  const { currency } = loadSettings(OFFERS_SETTINGS_KEY, defaultOffersSettings);
  const unit = screening.unitPrice ?? 0,
    vat = screening.vatRate ?? 20;
  return buildServiceDocument({
    kind: "Mobil tarama planı",
    code: screening.code,
    title: screening.title,
    company: screening.companyName,
    cover: screening.coverLetter,
    notes: screening.notes,
    facts: [
      ["Durum", screeningStatusMeta[screening.status].label],
      ["Teklif no", screening.offerCode ?? ""],
      [
        "Tarama türü",
        screening.type ? screeningTypeLabels[screening.type] : "",
      ],
      ["Konum", screening.location],
      ["Toplam süre", screeningScheduleLabel(screening).durationLabel],
      ["Sorumlu", screening.assignedTeam],
      [
        "Ekip",
        (screening.teamMembers ?? [])
          .filter((n) => n !== screening.assignedTeam)
          .join(", "),
      ],
      ["Ekipman", screening.equipmentNames?.join(", ") ?? ""],
    ],
    schedule: allScreeningSessions(screening).map((session) =>
      session.endDate && session.endDate !== session.date
        ? formatSessionRange(session)
        : formatDateTr(session.date) + "   ·   " + formatSessionRange(session),
    ),
    rows: buildScreeningTestRows(screening).map(({ name, qty }) => ({
      name,
      qty,
      price: null,
      total: null,
    })),
    conditions: enabledScreeningConditions(screening).map((c) => c.text),
    count: screening.employeeCount,
    unit,
    vat,
    currency,
    totals: screeningPricingTotals({
      ...screening,
      unitPrice: unit,
      vatRate: vat,
    }),
  });
}
async function buildScreeningPdfBlob(screening: Screening): Promise<Blob> {
  const pdfMake = await loadPdfMake();
  const pdf = pdfMake.createPdf(buildScreeningPdfDoc(screening));
  return pdf.getBlob();
}

export async function openScreeningPdf(screening: Screening): Promise<void> {
  const blob = await buildScreeningPdfBlob(screening);
  const filename = screeningPdfFilename(screening);

  try {
    const base64 = await blobToBase64(blob);
    window.sessionStorage.setItem(SCREENING_PDF_PREVIEW_KEY, base64);
    window.sessionStorage.setItem(SCREENING_PDF_NAME_KEY, filename);
  } catch {
    // Oturum deposu kullanılamazsa doğrudan indirmeye düşülür.
  }

  const viewUrl = `${window.location.origin}${window.location.pathname}#/screening-pdf`;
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

export async function downloadScreeningPdf(
  screening: Screening,
): Promise<void> {
  const blob = await buildScreeningPdfBlob(screening);
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = screeningPdfFilename(screening);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
