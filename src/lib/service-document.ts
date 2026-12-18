import type { Content, TDocumentDefinitions } from "pdfmake/interfaces";
import {
  loadOrganizationSettings,
  organizationPdfInfo,
  defaultOffersSettings,
  OFFERS_SETTINGS_KEY,
  loadSettings,
} from "@/features/settings/data/settings-data";
import { formatMoney } from "@/lib/format";

type Row = {
  name: string;
  qty: number;
  price: number | null;
  total: number | null;
};
type DocumentData = {
  pricingNote?: string;
  kind: string;
  code?: string;
  title: string;
  company: string;
  cover?: string;
  notes?: string;
  facts: [string, string][];
  schedule?: string[];
  rows: Row[];
  conditions: string[];
  count: number;
  unit: number;
  vat: number;
  currency: string;
  totals: {
    subtotal: number;
    discountAmount: number;
    vatAmount: number;
    grandTotal: number;
  };
};
const blue = "#2055D8",
  ink = "#101D35",
  gray = "#52627B",
  pale = "#EFF4FC";
const clean = {
  hLineWidth: () => 0,
  vLineWidth: () => 0,
  paddingLeft: () => 9,
  paddingRight: () => 9,
  paddingTop: () => 6,
  paddingBottom: () => 6,
};
function heading(text: string): Content {
  return { text, color: blue, bold: true, fontSize: 12, margin: [0, 16, 0, 6] };
}
export function buildServiceDocument(d: DocumentData): TDocumentDefinitions {
  const org = organizationPdfInfo(loadOrganizationSettings());
  const showNotes =
    loadSettings(OFFERS_SETTINGS_KEY, defaultOffersSettings).pdfNotes === "yes";
  const money = (n: number) => formatMoney(n, d.currency);
  const priced = d.unit > 0;
  const { subtotal, discountAmount, vatAmount, grandTotal } = d.totals;
  const breakdown: [string, string][] = [
    [
      d.count.toLocaleString("tr-TR") + " kişi × " + money(d.unit),
      money(subtotal),
    ],
    ...(discountAmount > 0
      ? [["İndirim", "−" + money(discountAmount)] as [string, string]]
      : []),
    ["KDV (%" + d.vat + ")", money(vatAmount)],
    ["Genel toplam", money(grandTotal)],
  ];
  const content: Content[] = [
    {
      text: d.kind.toLocaleUpperCase("tr-TR"),
      fontSize: 10,
      characterSpacing: 1.6,
      color: blue,
      bold: true,
    },
    {
      text: d.title,
      fontSize: 22,
      bold: true,
      lineHeight: 1.1,
      margin: [0, 7, 0, 14],
    },
    {
      table: {
        widths: ["*", "*", "*"],
        body: [
          [
            ["Firma", d.company],
            ["Katılımcı", d.count.toLocaleString("tr-TR") + " kişi"],
            priced
              ? ["KDV dahil", money(grandTotal)]
              : ["Kapsam", d.rows.length + " test"],
          ].map(([label, value], i) => ({
            fillColor: i === 2 ? blue : ink,
            stack: [
              { text: label, color: "#CBDCFF", fontSize: 9 },
              {
                text: value,
                color: "white",
                bold: true,
                fontSize: 13,
                margin: [0, 4, 0, 2],
              },
            ],
          })),
        ],
      },
      layout: clean,
      margin: [0, 0, 0, 15],
    },
    {
      table: {
        widths: [113, "*"],
        body: d.facts
          .filter(([, value]) => value)
          .map(([label, value], i) => [
            { text: label, color: gray, fillColor: i % 2 ? "white" : pale },
            { text: value, bold: true, fillColor: i % 2 ? "white" : pale },
          ]),
      },
      layout: clean,
    },
  ];
  if (d.cover?.trim())
    content.push({
      text: d.cover.trim(),
      margin: [0, 18, 0, 6],
      lineHeight: 1.35,
      color: gray,
      fontSize: 10,
    });
  if (d.schedule?.length)
    content.push(
      heading("Seans programı"),
      ...d.schedule.map((time, i) => ({
        text: i + 1 + ".   " + time,
        margin: [0, 2, 0, 2] as [number, number, number, number],
      })),
    );
  const compact =
    !d.cover?.trim() &&
    !d.conditions.length &&
    d.rows.length <= 6 &&
    !priced &&
    (d.schedule?.length ?? 0) <= 2;
  content.push(
    {
      text: "Hizmet kapsamı",
      pageBreak: compact ? undefined : "before",
      margin: [0, compact ? 14 : 0, 0, 0],
      fontSize: compact ? 14 : 21,
      bold: true,
    },
    {
      text: d.company + "   /   " + d.rows.length + " test kalemi",
      color: gray,
      margin: [0, 4, 0, 14],
    },
  );
  const itemPrices = d.rows.some((r) => r.price !== null);
  if (d.rows.length) {
    const labels = itemPrices
      ? ["Tetkik", "Adet", "Birim fiyat", "Tutar"]
      : ["Tetkik", "Adet"];
    content.push({
      table: {
        widths: itemPrices ? ["*", 48, 80, 90] : ["*", 78],
        headerRows: 1,
        keepWithHeaderRows: 1,
        dontBreakRows: true,
        body: [
          labels.map((text, i) => ({
            text,
            color: "white",
            bold: true,
            fillColor: ink,
            alignment: i ? "right" : "left",
          })),
          ...d.rows.map((r, index) =>
            (itemPrices
              ? [
                  r.name,
                  r.qty,
                  r.price === null ? "—" : money(r.price),
                  r.total === null ? "—" : money(r.total),
                ]
              : [r.name, r.qty]
            ).map((value, i) => ({
              text: String(value),
              alignment: i ? ("right" as const) : ("left" as const),
              fillColor: index % 2 ? "white" : pale,
            })),
          ),
        ],
      },
      layout: { ...clean, paddingTop: () => 3, paddingBottom: () => 3 },
    });
  } else
    content.push({
      text: "Bu kayıtta ayrı test kalemi belirtilmemiştir.",
      color: gray,
    });
  if (priced)
    content.push({
      unbreakable: true,
      stack: [
        heading("Ücret özeti"),
        {
          text:
            d.pricingNote ??
            "Hizmet bedeli kişi başı paket fiyatı üzerinden hesaplanır.",
          color: gray,
          margin: [0, 0, 0, 6],
        },
        {
          table: {
            widths: ["*", 120],
            body: breakdown.map(([label, value], i) =>
              [label, value].map((text, j) => ({
                text,
                alignment: j ? "right" : "left",
                bold: i === breakdown.length - 1,
                fillColor: i === breakdown.length - 1 ? blue : pale,
                color: i === breakdown.length - 1 ? "white" : ink,
              })),
            ),
          },
          layout: clean,
        },
      ],
    });
  if (d.conditions.length)
    content.push(heading("Hizmet koşulları"), {
      ol: d.conditions,
      color: gray,
      fontSize: 9,
      lineHeight: 1.12,
    });
  if (showNotes && d.notes?.trim())
    content.push(heading("Notlar"), { text: d.notes.trim(), color: gray });
  content.push({
    unbreakable: true,
    margin: [0, 15, 0, 0],
    columns: [
      {
        stack: [
          { text: "Hazırlayan", color: blue, bold: true },
          {
            text:
              [org.authorizedName, org.authorizedTitle]
                .filter(Boolean)
                .join(" · ") || org.name,
            margin: [0, 5, 0, 0],
          },
        ],
      },
      {
        stack: [
          { text: "Firma onayı", color: blue, bold: true },
          {
            text: "Ad soyad, tarih ve imza",
            margin: [0, 5, 0, 30],
            color: gray,
          },
        ],
      },
    ],
  });
  return {
    pageSize: "A4",
    pageMargins: [40, 92, 40, 75],
    info: { title: d.title, author: org.name },
    defaultStyle: { fontSize: 9.5, color: ink, lineHeight: 1.13 },
    header: {
      margin: [40, 26, 40, 0],
      stack: [
        {
          columns: [
            {
              width: 110,
              ...(org.logo
                ? { image: org.logo, fit: [100, 34] as [number, number] }
                : { text: org.name, bold: true }),
            },
            {
              width: "*",
              text: org.name,
              color: gray,
              fontSize: 9,
              margin: [5, 7, 4, 0],
            },
            {
              width: 126,
              text: d.code || d.kind,
              bold: true,
              alignment: "right",
              color: blue,
              margin: [0, 6, 0, 0],
            },
          ],
        },
        {
          canvas: [
            {
              type: "line",
              x1: 0,
              x2: 515,
              y1: 10,
              y2: 10,
              lineWidth: 1.5,
              lineColor: blue,
            },
          ],
        },
      ],
    },
    footer: (page, pages) => ({
      margin: [40, 8, 40, 0],
      columnGap: 14,
      columns: [
        {
          width: "*",
          text: [org.contactLine, org.taxLine].filter(Boolean).join("\n"),
          color: gray,
          fontSize: 8,
        },
        {
          width: 56,
          text: page + " / " + pages,
          alignment: "right",
          color: blue,
          bold: true,
        },
      ],
    }),
    content,
  };
}
