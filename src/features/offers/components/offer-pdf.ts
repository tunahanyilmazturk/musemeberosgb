import {
  enabledOfferConditions,
  offerTotals,
  offerTypeLabels,
  type Offer,
} from "@/features/offers/data/offers-data";
import {
  loadOrganizationSettings,
  organizationPdfInfo,
} from "@/features/settings/data/settings-data";
import { loadTests } from "@/features/tests/data/tests-data";
import type { Content } from "pdfmake/build/pdfmake";

import { formatDateTr, formatMoney } from "@/lib/format";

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

const INK = "#171717";
const BODY = "#262626";
const MUTED = "#737373";
const BLUE = "#2563eb";
const BLUE_LIGHT = "#dbeafe";
const BLUE_BG = "#eff6ff";
const BORDER = "#e5e5e5";
const SOFT_BG = "#fafafa";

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

type OfferPdfTestRow = {
  name: string;
  qty: number;
  price: number;
  total: number;
};

export function buildOfferTestRows(offer: Offer): OfferPdfTestRow[] {
  const names = offer.tests ?? [];
  if (names.length === 0) {
    return [];
  }
  const catalog = new Map(
    loadTests().map((test) => [test.name, test.price] as const),
  );
  const foundPrices = names
    .map((name) => catalog.get(name))
    .filter((price): price is number => price !== undefined);
  const fallbackPrice =
    foundPrices.length > 0
      ? foundPrices.reduce((sum, price) => sum + price, 0) / foundPrices.length
      : offer.unitPrice / names.length;
  const rawPrices = names.map((name) => catalog.get(name) ?? fallbackPrice);
  const rawSum = rawPrices.reduce((sum, price) => sum + price, 0);
  const scale =
    rawSum > 0 && offer.unitPrice > 0 ? offer.unitPrice / rawSum : 1;
  const qty = offer.employeeCount || 1;

  return names.map((name, index) => {
    const price = rawPrices[index] * scale;
    return {
      name,
      qty,
      price,
      total: Math.round(price * qty * 100) / 100,
    };
  });
}

export function buildOfferPdfDoc(
  offer: Offer,
  opts: { currency: string; paymentDays: string },
): OfferPdfDoc {
  const { currency } = opts;
  const organization = organizationPdfInfo(loadOrganizationSettings());
  const totals = offerTotals(offer);
  const conditions = enabledOfferConditions(offer);
  const testRows = buildOfferTestRows(offer);
  const offerTitle =
    offer.title?.trim() ||
    `${offer.companyName} ${offerTypeLabels[offer.offerType ?? "ise-giris"]} Teklifi`;
  const offerTypeLabel = offer.offerType
    ? offerTypeLabels[offer.offerType]
    : "—";
  const discountLabel =
    (offer.discountType ?? "percent") === "amount"
      ? "İndirim"
      : `İndirim (%${offer.discountRate ?? 0})`;

  const headerRow = (labels: string[]) =>
    labels.map((label, index) => ({
      text: label,
      bold: true,
      color: "#ffffff",
      fontSize: 9.5,
      alignment: index === 0 ? ("left" as const) : ("right" as const),
    }));

  const moneyRow = (row: OfferPdfTestRow) => [
    { text: row.name, style: "cellText" },
    {
      text: row.qty.toLocaleString("tr-TR"),
      style: "cellText",
      alignment: "right" as const,
    },
    {
      text: formatMoney(row.price, currency),
      style: "cellText",
      alignment: "right" as const,
    },
    {
      text: formatMoney(row.total, currency),
      style: "cellText",
      bold: true,
      alignment: "right" as const,
    },
  ];

  const excelLayout = {
    hLineColor: () => BORDER,
    vLineColor: () => BORDER,
    paddingLeft: () => 8,
    paddingRight: () => 8,
    paddingTop: () => 6,
    paddingBottom: () => 6,
    fillColor: (rowIndex: number) =>
      rowIndex === 0 ? BLUE : rowIndex % 2 === 0 ? SOFT_BG : "#ffffff",
  };

  const testsTable =
    testRows.length > 28
      ? (() => {
          const half = Math.ceil(testRows.length / 2);
          const leftRows = testRows.slice(0, half);
          const rightRows = testRows.slice(half);
          const body = [
            headerRow([
              "Test Adı",
              "Miktar",
              "Birim Fiyat",
              "Tutar",
              "Test Adı",
              "Miktar",
              "Birim Fiyat",
              "Tutar",
            ]),
            ...leftRows.map((row, index) => {
              const right = rightRows[index];
              return [
                ...moneyRow(row),
                ...(right
                  ? moneyRow(right)
                  : [
                      { text: "", style: "cellText" },
                      { text: "", style: "cellText" },
                      { text: "", style: "cellText" },
                      { text: "", style: "cellText" },
                    ]),
              ];
            }),
          ];
          return {
            table: {
              widths: ["30%", "9%", "13%", "13%", "30%", "9%", "13%", "13%"],
              body,
            },
            layout: {
              ...excelLayout,
              paddingLeft: () => 6,
              paddingRight: () => 6,
              paddingTop: () => 4,
              paddingBottom: () => 4,
            },
          };
        })()
      : {
          table: {
            widths: ["46%", "12%", "18%", "24%"],
            body: [
              headerRow(["Test Adı", "Miktar", "Birim Fiyat", "Tutar"]),
              ...testRows.map(moneyRow),
            ],
          },
          layout: excelLayout,
        };

  const totalsRows: { label: string; value: string; total?: boolean }[] = [
    {
      label: "Ara Toplam",
      value: formatMoney(totals.subtotal, currency),
    },
  ];
  if (totals.discountAmount > 0) {
    totalsRows.push({
      label: discountLabel,
      value: `-${formatMoney(totals.discountAmount, currency)}`,
    });
  }
  totalsRows.push(
    {
      label: `KDV (%${offer.vatRate})`,
      value: formatMoney(totals.vatAmount, currency),
    },
    {
      label: "Genel Toplam (KDV dahil)",
      value: formatMoney(totals.grandTotal, currency),
      total: true,
    },
  );

  const kpiCell = (
    label: string,
    value: string,
    sub?: string,
    highlight = false,
  ) => ({
    stack: [
      {
        text: label.toUpperCase(),
        fontSize: 7.5,
        bold: true,
        color: highlight ? BLUE_LIGHT : MUTED,
        margin: [0, 0, 0, 3],
      },
      {
        text: value,
        fontSize: 12.5,
        bold: true,
        color: highlight ? "#ffffff" : INK,
      },
      ...(sub
        ? [
            {
              text: sub,
              fontSize: 8.5,
              color: highlight ? BLUE_LIGHT : MUTED,
              margin: [0, 2, 0, 0],
            },
          ]
        : []),
    ],
    fillColor: highlight ? BLUE : SOFT_BG,
  });

  const coverParagraphs = (offer.coverLetter ?? "")
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.split("\n").join(" ").trim())
    .filter((paragraph) => paragraph.length > 0);

  const headerNameText = {
    text: organization.name,
    color: "#172554",
    bold: true,
    fontSize:
      organization.name.length > 22
        ? 13
        : organization.name.length > 14
          ? 17
          : 22,
    lineHeight: 1.1,
  };
  const headerSubText = {
    text: organization.contactLine || "MOBİL SAĞLIK TARAMA ÇÖZÜMLERİ",
    color: "#64748b",
    fontSize: 7.5,
    bold: true,
    margin: [0, 4, 0, 0],
  };
  const headerName = {
    ...headerNameText,
    margin: [organization.logo ? 10 : 0, 2, 0, 0] as [
      number,
      number,
      number,
      number,
    ],
  };
  const headerSub = {
    ...headerSubText,
    margin: [organization.logo ? 10 : 0, 4, 0, 0] as [
      number,
      number,
      number,
      number,
    ],
  };

  const headerLastIndex = organization.logo ? 2 : 1;

  const content: NonNullable<OfferPdfDoc["content"]> = [
    {
      table: {
        widths: organization.logo ? ["auto", "*", "auto"] : ["*", "auto"],
        body: [
          [
            ...(organization.logo
              ? [{ image: organization.logo, width: 104 }]
              : []),
            { stack: [headerName, headerSub] },
            {
              stack: [
                {
                  text: "TEKLİF DOKÜMANI",
                  bold: true,
                  color: "#172554",
                  fontSize: 11,
                  alignment: "right" as const,
                },
                {
                  text: formatDateTr(offer.offerDate ?? ""),
                  color: "#64748b",
                  fontSize: 9,
                  alignment: "right" as const,
                  margin: [0, 3, 0, 0],
                },
                ...(offer.code
                  ? [
                      {
                        text: `No: ${offer.code}`,
                        color: "#64748b",
                        fontSize: 9,
                        alignment: "right" as const,
                        margin: [0, 3, 0, 0] as [
                          number,
                          number,
                          number,
                          number,
                        ],
                      },
                    ]
                  : []),
              ],
            },
          ],
        ],
      },
      layout: {
        hLineWidth: (index) => (index === 1 ? 1.4 : 0),
        hLineColor: () => "#2563eb",
        vLineWidth: () => 0,
        paddingLeft: (index) => (index === 0 ? 18 : 0),
        paddingRight: (index) => (index === headerLastIndex ? 18 : 0),
        paddingTop: () => 11,
        paddingBottom: () => 11,
      },
      margin: [0, 0, 0, 16],
    },
    { text: offerTitle, style: "title" },
    {
      text: [
        { text: `${offer.companyName}  •  `, bold: true, color: INK },
        { text: `${offerTypeLabel}  •  `, color: BODY },
        { text: formatDateTr(offer.offerDate ?? ""), color: BODY },
        { text: "  •  Geçerlilik: ", color: BODY },
        {
          text: formatDateTr(offer.validUntil),
          bold: true,
          color: BLUE,
        },
      ],
      style: "subtitle",
      margin: [0, 4, 0, 12],
    },
    {
      table: {
        widths: ["25%", "25%", "25%", "25%"],
        body: [
          [
            kpiCell(
              "Kapsanan Kişi",
              offer.employeeCount.toLocaleString("tr-TR"),
              "çalışan",
            ),
            kpiCell("Test Kalemi", String(testRows.length), "tetkik / test"),
            kpiCell(
              "Birim Fiyat",
              formatMoney(offer.unitPrice, currency),
              "kişi başı",
            ),
            kpiCell(
              "Genel Toplam",
              formatMoney(totals.grandTotal, currency),
              "KDV dahil",
              true,
            ),
          ],
        ],
      },
      layout: {
        hLineColor: () => "#ffffff",
        vLineColor: () => "#ffffff",
        hLineWidth: () => 3,
        vLineWidth: () => 3,
        paddingLeft: () => 10,
        paddingRight: () => 10,
        paddingTop: () => 6,
        paddingBottom: () => 6,
      },
      margin: [0, 0, 0, 4],
    } as unknown as Content,
  ];

  if (coverParagraphs.length > 0) {
    content.push(
      { text: "Önyazı", style: "h2" },
      ...coverParagraphs.map((paragraph) => ({
        text: paragraph,
        style: "bodyText" as const,
        margin: [0, 0, 0, 6] as [number, number, number, number],
      })),
    );
  }

  if (conditions.length > 0) {
    content.push(
      {
        text: `Teklif Koşulları  (${conditions.length} madde)`,
        style: "h2",
      },
      {
        table: {
          widths: [24, "*"],
          body: conditions.map((condition, index) => [
            {
              text: String(index + 1),
              bold: true,
              color: BLUE,
              alignment: "center" as const,
              fontSize: 10,
              fillColor: BLUE_BG,
            },
            { text: condition.text, style: "bodyText" },
          ]),
        },
        layout: {
          hLineWidth: () => 0,
          vLineWidth: () => 0,
          paddingLeft: () => 7,
          paddingRight: () => 7,
          paddingTop: () => 3,
          paddingBottom: () => 3,
          fillColor: (rowIndex: number, _node: unknown, colIndex?: number) =>
            colIndex === 0 ? BLUE_BG : rowIndex % 2 === 1 ? SOFT_BG : "#ffffff",
        },
      },
    );
  }

  content.push(
    {
      text: "Teklif Testleri",
      style: "h2",
      pageBreak: "before",
    } as unknown as Content,
    {
      text: `${offer.companyName}  •  ${testRows.length} test kalemi  •  Miktar, kapsanan çalışan sayısıdır`,
      style: "subtitle",
      margin: [0, 0, 0, 10],
    },
  );

  if (testRows.length > 0) {
    content.push({ ...testsTable, margin: [0, 0, 0, 14] });
  } else {
    content.push({
      text: "Bu teklife test eklenmemiştir.",
      style: "bodyText",
      margin: [0, 0, 0, 14],
    });
  }

  content.push(
    {
      table: {
        widths: ["58%", "42%"],
        body: [
          [
            {
              stack: [
                {
                  text: "AÇIKLAMALAR",
                  fontSize: 8,
                  bold: true,
                  color: BLUE,
                  margin: [0, 0, 0, 5],
                },
                {
                  text: `•  Birim fiyatlar kişi başı tutarlardır; tablodaki miktar, kapsanan ${offer.employeeCount.toLocaleString("tr-TR")} çalışan sayısıdır.`,
                  style: "footerNote",
                  margin: [0, 0, 0, 3],
                },
                {
                  text: `•  KDV oranı %${offer.vatRate} olarak uygulanmıştır.`,
                  style: "footerNote",
                  margin: [0, 0, 0, 3],
                },
                {
                  text: "•  Sonuçlar gizlilik esasına göre değerlendirilir; toplu rapor işveren bilgisine sunulur.",
                  style: "footerNote",
                  margin: [0, 0, 0, 3],
                },
                ...(offer.notes?.trim()
                  ? [
                      {
                        text: `•  Not: ${offer.notes}`,
                        style: "footerNote",
                        margin: [0, 0, 0, 3] as [
                          number,
                          number,
                          number,
                          number,
                        ],
                      },
                    ]
                  : []),
              ],
            },
            {
              table: {
                widths: ["*", "auto"],
                body: totalsRows.map((row) => [
                  {
                    text: row.label,
                    bold: row.total,
                    color: row.total ? "#ffffff" : BODY,
                    fontSize: row.total ? 10.5 : 9.5,
                  },
                  {
                    text: row.value,
                    bold: true,
                    alignment: "right" as const,
                    color: row.total ? "#ffffff" : INK,
                    fontSize: row.total ? 10.5 : 9.5,
                  },
                ]),
              },
              layout: {
                hLineColor: () => BORDER,
                vLineColor: () => BORDER,
                paddingLeft: () => 10,
                paddingRight: () => 10,
                paddingTop: () => 7,
                paddingBottom: () => 7,
                fillColor: (rowIndex: number) =>
                  rowIndex === totalsRows.length - 1 ? BLUE : "#ffffff",
              },
            },
          ],
        ],
      },
      layout: {
        hLineWidth: () => 0,
        vLineWidth: () => 0,
        paddingLeft: () => 0,
        paddingRight: () => 0,
        paddingTop: () => 0,
        paddingBottom: () => 0,
      },
      margin: [0, 0, 0, 4],
    },
    {
      table: {
        widths: ["50%", "50%"],
        body: [
          [
            {
              stack: [
                {
                  text: "HAZIRLAYAN",
                  fontSize: 8,
                  bold: true,
                  color: MUTED,
                  margin: [0, 0, 0, 22],
                },
                {
                  canvas: [
                    {
                      type: "line",
                      x1: 0,
                      y1: 0,
                      x2: 180,
                      y2: 0,
                      lineWidth: 0.8,
                      lineColor: "#cbd5e1",
                    },
                  ],
                  margin: [0, 0, 0, 5],
                },
                {
                  text: organization.name,
                  bold: true,
                  color: INK,
                  fontSize: 10,
                },
                {
                  text: organization.authorizedName
                    ? [
                        organization.authorizedName,
                        organization.authorizedTitle,
                      ]
                        .filter(Boolean)
                        .join(" • ")
                    : "Teklif Hazırlama Birimi",
                  color: MUTED,
                  fontSize: 8.5,
                },
              ],
            },
            {
              stack: [
                {
                  text: "FİRMA ONAYI",
                  fontSize: 8,
                  bold: true,
                  color: MUTED,
                  margin: [0, 0, 0, 22],
                },
                {
                  canvas: [
                    {
                      type: "line",
                      x1: 0,
                      y1: 0,
                      x2: 180,
                      y2: 0,
                      lineWidth: 0.8,
                      lineColor: "#cbd5e1",
                    },
                  ],
                  margin: [0, 0, 0, 5],
                },
                {
                  text: "Yetkili Adı / Kaşe",
                  color: MUTED,
                  fontSize: 10,
                },
                {
                  text: "Onay ve kabul için imzalanır",
                  color: MUTED,
                  fontSize: 8.5,
                },
              ],
            },
          ],
        ],
      },
      layout: {
        hLineWidth: () => 0,
        vLineWidth: () => 0,
        paddingLeft: () => 0,
        paddingRight: () => 12,
        paddingTop: () => 0,
        paddingBottom: () => 0,
      },
      margin: [0, 16, 0, 0],
    },
    {
      text: `Bu doküman ${formatDateTr(new Date().toISOString().slice(0, 10))} tarihinde ${organization.name} tarafından oluşturulmuştur. Fiyatlar ve koşullar teklif geçerlilik tarihine kadar geçerlidir.`,
      style: "footerNote",
      margin: [0, 14, 0, 0],
    },
  );

  return {
    pageSize: "A4",
    pageMargins: [36, 32, 36, 46],
    footer: (currentPage, pageCount) => ({
      table: {
        widths: ["*", "auto"],
        body: [
          [
            {
              text: organization.taxLine
                ? `${organization.name}  •  ${organization.taxLine}`
                : `${organization.name}  •  Mobil Sağlık Tarama Çözümleri`,
              color: MUTED,
              fontSize: 8,
            },
            {
              text: `Sayfa ${currentPage} / ${pageCount}`,
              alignment: "right" as const,
              color: MUTED,
              fontSize: 8,
            },
          ],
        ],
      },
      layout: {
        hLineWidth: () => 0,
        vLineWidth: () => 0,
        paddingLeft: () => 0,
        paddingRight: () => 0,
        paddingTop: () => 0,
        paddingBottom: () => 0,
      },
      margin: [36, 6, 36, 0],
    }),
    defaultStyle: {
      font: "Roboto",
      fontSize: 10,
      color: BODY,
    },
    styles: {
      title: { fontSize: 19, bold: true, color: INK, lineHeight: 1.2 },
      subtitle: { fontSize: 10.5, color: MUTED },
      h2: {
        fontSize: 13,
        bold: true,
        color: INK,
        margin: [0, 14, 0, 6],
      },
      metaLabel: {
        fontSize: 7.5,
        bold: true,
        color: MUTED,
        margin: [0, 0, 0, 2],
      },
      metaValue: { fontSize: 10.5, bold: true, color: INK },
      cellText: { fontSize: 9.5, color: BODY },
      bodyText: { fontSize: 9.5, color: BODY, lineHeight: 1.38 },
      footerNote: { fontSize: 8.5, color: MUTED, lineHeight: 1.4 },
    },
    content,
  };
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
