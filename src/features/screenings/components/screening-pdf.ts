import {
  allScreeningSessions,
  enabledScreeningConditions,
  formatScreeningDate,
  formatSessionRange,
  screeningCountdown,
  screeningPricingTotals,
  screeningScheduleLabel,
  screeningStatusMeta,
  screeningTestCosts,
  screeningTypeLabels,
  type Screening,
} from "@/features/screenings/data/screenings-data";
import {
  loadOrganizationSettings,
  organizationPdfInfo,
} from "@/features/settings/data/settings-data";
import type { Content } from "pdfmake/build/pdfmake";

import { formatDateTr, formatMoney } from "@/lib/format";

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

const INK = "#171717";
const BODY = "#262626";
const MUTED = "#737373";
const BLUE = "#2563eb";
const BLUE_LIGHT = "#dbeafe";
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
  const organization = organizationPdfInfo(loadOrganizationSettings());
  const cost = screeningTestCosts(screening);
  const rows = buildScreeningTestRows(screening);
  const hasPricing = cost.total > 0;
  const countdown = screeningCountdown(screening.date, screening.status);
  const statusLabel = screeningStatusMeta[screening.status].label;
  const typeLabel = screening.type
    ? screeningTypeLabels[screening.type]
    : "Periyodik Muayene";
  const schedule = screeningScheduleLabel(screening);
  const pricingTotals = screeningPricingTotals({
    employeeCount: screening.employeeCount,
    unitPrice: screening.unitPrice ?? 0,
    vatRate: screening.vatRate ?? 20,
    discountRate: screening.discountRate,
    discountType: screening.discountType,
    discountAmount: screening.discountAmount,
  });
  const hasScreeningPricing = (screening.unitPrice ?? 0) > 0;
  const enabledConditions = enabledScreeningConditions(screening);
  const teamNames = screening.teamMembers ?? [];
  const equipmentNames = screening.equipmentNames ?? [];
  const scheduledLabel = `${schedule.dateLabel}  •  ${schedule.timeLabel}`;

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

  const headerCell = (label: string, right = false) => ({
    text: label,
    bold: true,
    color: "#ffffff",
    fontSize: 9.5,
    alignment: right ? ("right" as const) : ("left" as const),
  });

  const testsTable = hasPricing
    ? {
        table: {
          widths: ["46%", "12%", "18%", "24%"],
          body: [
            [
              headerCell("Test Adı"),
              headerCell("Miktar", true),
              headerCell("Birim Fiyat", true),
              headerCell("Tutar", true),
            ],
            ...rows.map((row) => [
              { text: row.name, style: "cellText" },
              {
                text: row.qty.toLocaleString("tr-TR"),
                style: "cellText",
                alignment: "right" as const,
              },
              {
                text: formatMoney(row.price),
                style: "cellText",
                alignment: "right" as const,
              },
              {
                text: formatMoney(row.total),
                style: "cellText",
                bold: true,
                alignment: "right" as const,
              },
            ]),
          ],
        },
        layout: excelLayout,
      }
    : {
        table: {
          widths: ["70%", "30%"],
          body: [
            [headerCell("Test Adı"), headerCell("Miktar", true)],
            ...rows.map((row) => [
              { text: row.name, style: "cellText" },
              {
                text: row.qty.toLocaleString("tr-TR"),
                style: "cellText",
                alignment: "right" as const,
              },
            ]),
          ],
        },
        layout: excelLayout,
      };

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

  const metaRow = (label: string, value: string) => [
    {
      text: label.toUpperCase(),
      style: "metaLabel",
      fillColor: SOFT_BG,
    },
    { text: value, style: "metaValue" },
  ];

  const infoTable = {
    table: {
      widths: ["22%", "28%", "22%", "28%"],
      body: [
        [
          ...metaRow(
            schedule.multiDay ? "Tarama Tarih Aralığı" : "Tarama Tarihi",
            schedule.dateLabel,
          ),
          ...metaRow(
            "Saat / Süre",
            `${schedule.timeLabel}  •  ${schedule.durationLabel}`,
          ),
        ],
        [
          ...metaRow("Tarama Türü", typeLabel),
          ...metaRow("Durum", statusLabel),
        ],
        [
          ...metaRow("Sorumlu Ekip", screening.assignedTeam || "—"),
          ...metaRow(
            "Çalışan Sayısı",
            screening.employeeCount.toLocaleString("tr-TR"),
          ),
        ],
        [
          ...metaRow("Konum", screening.location || "—"),
          ...metaRow(
            "Ekip / Ekipman",
            `${teamNames.length} kişi  •  ${equipmentNames.length} cihaz`,
          ),
        ],
        ...(hasScreeningPricing
          ? [
              [
                ...metaRow(
                  "Birim Fiyat",
                  `${formatMoney(screening.unitPrice ?? 0)} / kişi`,
                ),
                ...metaRow(
                  "Genel Toplam (KDV Dahil)",
                  formatMoney(pricingTotals.grandTotal),
                ),
              ],
            ]
          : []),
      ],
    },
    layout: {
      hLineColor: () => BORDER,
      vLineColor: () => BORDER,
      paddingLeft: () => 8,
      paddingRight: () => 8,
      paddingTop: () => 5,
      paddingBottom: () => 5,
    },
    margin: [0, 0, 0, 0] as [number, number, number, number],
  };

  const totalRows: { label: string; value: string; total?: boolean }[] = [
    { label: "Toplam Miktar", value: cost.totalQty.toLocaleString("tr-TR") },
    { label: "Kişi Başı Tutar", value: formatMoney(cost.unitPrice) },
    {
      label: "Tahmini Toplam (KDV hariç)",
      value: formatMoney(cost.total),
      total: true,
    },
  ];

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

  const content: NonNullable<ScreeningPdfDoc["content"]> = [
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
                  text: "TARAMA PLAN RAPORU",
                  bold: true,
                  color: "#172554",
                  fontSize: 11,
                  alignment: "right" as const,
                },
                {
                  text: formatDateTr(new Date().toISOString().slice(0, 10)),
                  color: "#64748b",
                  fontSize: 9,
                  alignment: "right" as const,
                  margin: [0, 3, 0, 0],
                },
                ...(screening.code
                  ? [
                      {
                        text: `No: ${screening.code}`,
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
    { text: screening.title, style: "title" },
    {
      text: [
        { text: `${screening.companyName}  •  `, bold: true, color: INK },
        { text: `${typeLabel}  •  `, color: BODY },
        { text: scheduledLabel, color: BODY },
        ...(countdown
          ? [
              { text: "  •  ", color: BODY },
              { text: countdown.label, bold: true, color: BLUE },
            ]
          : []),
      ],
      style: "subtitle",
      margin: [0, 4, 0, 12],
    },
    ...(screening.coverLetter?.trim()
      ? [
          {
            text: screening.coverLetter,
            style: "bodyText" as const,
            margin: [0, 0, 0, 12] as [number, number, number, number],
          },
        ]
      : []),
    {
      table: {
        widths: ["25%", "25%", "25%", "25%"],
        body: [
          [
            kpiCell(
              "Çalışan Sayısı",
              screening.employeeCount.toLocaleString("tr-TR"),
              "katılımcı",
            ),
            kpiCell("Test Kalemi", String(rows.length), "tetkik / test"),
            kpiCell(
              "Süre",
              schedule.durationLabel,
              `${screening.time} başlangıç`,
            ),
            hasScreeningPricing
              ? kpiCell(
                  "Genel Toplam",
                  formatMoney(pricingTotals.grandTotal),
                  "KDV dahil toplam",
                  true,
                )
              : kpiCell(
                  "Tahmini Maliyet",
                  hasPricing ? formatMoney(cost.total) : "—",
                  hasPricing ? "test toplamı" : "fiyat girilmedi",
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
      margin: [0, 0, 0, 10],
    } as unknown as Content,
    {
      table: {
        widths: ["*"],
        body: [
          [
            {
              text: "TARAMA BİLGİLERİ",
              fontSize: 9,
              bold: true,
              color: "#ffffff",
            },
          ],
        ],
      },
      layout: {
        hLineWidth: () => 0,
        vLineWidth: () => 0,
        paddingLeft: () => 10,
        paddingRight: () => 10,
        paddingTop: () => 5,
        paddingBottom: () => 5,
        fillColor: () => BLUE,
      },
      margin: [0, 0, 0, 0],
    } as unknown as Content,
    infoTable,
  ];

  content.push(
    {
      text: `Tarama Testleri  (${rows.length} kalem)`,
      style: "h2",
      pageBreak: "before",
    } as unknown as Content,
    {
      text: `${screening.companyName}  •  ${screening.employeeCount.toLocaleString("tr-TR")} çalışan  •  ${scheduledLabel}`,
      style: "subtitle",
      margin: [0, 0, 0, 10],
    },
  );

  if (rows.length > 28) {
    const half = Math.ceil(rows.length / 2);
    const leftRows = rows.slice(0, half);
    const rightRows = rows.slice(half);
    const cell = (text: string, bold = false, right = true) => ({
      text,
      style: "cellText",
      bold,
      alignment: right ? ("right" as const) : ("left" as const),
    });
    const moneyCells = (row?: ScreeningPdfTestRow) =>
      row
        ? [
            cell(row.name, false, false),
            cell(row.qty.toLocaleString("tr-TR")),
            cell(formatMoney(row.price)),
            cell(formatMoney(row.total), true),
          ]
        : [cell(""), cell(""), cell(""), cell("")];
    if (hasPricing) {
      content.push({
        table: {
          widths: ["30%", "9%", "13%", "13%", "30%", "9%", "13%", "13%"],
          body: [
            [
              headerCell("Test Adı"),
              headerCell("Miktar", true),
              headerCell("Birim Fiyat", true),
              headerCell("Tutar", true),
              headerCell("Test Adı"),
              headerCell("Miktar", true),
              headerCell("Birim Fiyat", true),
              headerCell("Tutar", true),
            ],
            ...leftRows.map((row, index) => [
              ...moneyCells(row),
              ...moneyCells(rightRows[index]),
            ]),
          ],
        },
        layout: {
          ...excelLayout,
          paddingLeft: () => 6,
          paddingRight: () => 6,
          paddingTop: () => 4,
          paddingBottom: () => 4,
        },
        margin: [0, 0, 0, 14] as [number, number, number, number],
      });
    } else {
      content.push({
        table: {
          widths: ["35%", "15%", "35%", "15%"],
          body: [
            [
              headerCell("Test Adı"),
              headerCell("Miktar", true),
              headerCell("Test Adı"),
              headerCell("Miktar", true),
            ],
            ...leftRows.map((row, index) => {
              const right = rightRows[index];
              return [
                cell(row.name, false, false),
                cell(row.qty.toLocaleString("tr-TR")),
                right ? cell(right.name, false, false) : cell(""),
                right ? cell(right.qty.toLocaleString("tr-TR")) : cell(""),
              ];
            }),
          ],
        },
        layout: {
          ...excelLayout,
          paddingLeft: () => 6,
          paddingRight: () => 6,
          paddingTop: () => 4,
          paddingBottom: () => 4,
        },
        margin: [0, 0, 0, 14] as [number, number, number, number],
      });
    }
  } else if (rows.length > 0) {
    content.push({ ...testsTable, margin: [0, 0, 0, 14] });
  } else {
    content.push({
      text: "Bu taramaya test eklenmemiştir.",
      style: "bodyText",
      margin: [0, 0, 0, 14],
    });
  }

  if (enabledConditions.length > 0) {
    content.push(
      { text: "Tarama Koşulları", style: "h2" } as unknown as Content,
      {
        stack: enabledConditions.map((condition, index) => ({
          text: `${index + 1}. ${condition.text}`,
          style: "bodyText" as const,
          margin: [0, 0, 0, 4] as [number, number, number, number],
        })),
        margin: [0, 0, 0, 14],
      } as unknown as Content,
    );
  }

  content.push({
    table: {
      widths: hasPricing ? ["58%", "42%"] : ["*"],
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
                text:
                  schedule.sessionCount > 1
                    ? `•  Tarama vardiyaları: ${allScreeningSessions(screening)
                        .map((session) => formatSessionRange(session))
                        .join(
                          ", ",
                        )}; toplam çalışma süresi ${schedule.durationLabel}.`
                    : schedule.multiDay
                      ? `•  Tarama ${formatScreeningDate(screening.date)} ${screening.time} – ${formatScreeningDate(schedule.endDate)} ${schedule.endTime} aralığında planlanmıştır; tahmini süre ${schedule.durationLabel}.`
                      : `•  Tarama ${formatScreeningDate(screening.date)} tarihinde saat ${screening.time} – ${schedule.endTime} aralığında planlanmıştır; tahmini süre ${schedule.durationLabel}.`,
                style: "footerNote",
                margin: [0, 0, 0, 3],
              },
              {
                text: `•  Tarama ${screening.location || "firma sahasında"} konumunda, ${screening.employeeCount.toLocaleString("tr-TR")} çalışan için gerçekleştirilecektir.`,
                style: "footerNote",
                margin: [0, 0, 0, 3],
              },
              {
                text: hasPricing
                  ? "•  Birim fiyatlar uygulama başı tutarlardır; toplam maliyet miktar ile birim fiyatın çarpımıdır ve KDV hariçtir."
                  : "•  Bu tarama için miktar ve birim fiyat bilgisi girilmemiştir.",
                style: "footerNote",
                margin: [0, 0, 0, 3],
              },
              {
                text: "•  Sonuçlar gizlilik esasına göre değerlendirilir; toplu rapor işveren bilgisine sunulur.",
                style: "footerNote",
                margin: [0, 0, 0, 3],
              },
              ...(screening.notes.trim()
                ? [
                    {
                      text: `•  Not: ${screening.notes}`,
                      style: "footerNote",
                      margin: [0, 0, 0, 3] as [number, number, number, number],
                    },
                  ]
                : []),
            ],
          },
          ...(hasPricing
            ? [
                {
                  table: {
                    widths: ["*", "auto"],
                    body: totalRows.map((row) => [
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
                      rowIndex === totalRows.length - 1 ? BLUE : "#ffffff",
                  },
                },
              ]
            : []),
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
  } as unknown as Content);

  const chipList = (names: string[], emptyText: string) =>
    names.length > 0
      ? {
          table: {
            widths: ["*"],
            body: [
              [
                {
                  text: names.join("   •   "),
                  style: "bodyText",
                  margin: [6, 2, 6, 2],
                },
              ],
            ],
          },
          layout: {
            hLineColor: () => BORDER,
            vLineColor: () => BORDER,
            hLineWidth: () => 0.6,
            vLineWidth: () => 0.6,
            paddingLeft: () => 4,
            paddingRight: () => 4,
            paddingTop: () => 3,
            paddingBottom: () => 3,
            fillColor: () => SOFT_BG,
          },
        }
      : { text: emptyText, style: "footerNote" };

  content.push({ text: "Ekip ve Ekipman", style: "h2" }, {
    table: {
      widths: ["50%", "50%"],
      body: [
        [
          {
            stack: [
              {
                text: `Ekip Üyeleri (${teamNames.length})`,
                fontSize: 9,
                bold: true,
                color: BLUE,
                margin: [0, 0, 0, 4],
              },
              chipList(
                teamNames.map((name) =>
                  name === screening.assignedTeam ? `${name} (Sorumlu)` : name,
                ),
                "Ekip üyesi atanmamış.",
              ),
            ],
          },
          {
            stack: [
              {
                text: `Ekipmanlar (${equipmentNames.length})`,
                fontSize: 9,
                bold: true,
                color: BLUE,
                margin: [0, 0, 0, 4],
              },
              chipList(equipmentNames, "Ekipman atanmamış."),
            ],
          },
        ],
      ],
    },
    layout: {
      hLineWidth: () => 0,
      vLineWidth: () => 0,
      paddingLeft: () => 0,
      paddingRight: () => 10,
      paddingTop: () => 0,
      paddingBottom: () => 0,
    },
  } as unknown as Content);

  content.push(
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
                    : screening.assignedTeam
                      ? `Sorumlu: ${screening.assignedTeam}`
                      : "Tarama Planlama Birimi",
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
                  text: "Tarama planının onayı için imzalanır",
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
      text: `Bu doküman ${formatDateTr(new Date().toISOString().slice(0, 10))} tarihinde ${organization.name} tarafından oluşturulmuştur. Tarama saati ve konumu firma yetkilisiyle teyit edilmelidir.`,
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
      metaValue: {
        fontSize: 10.5,
        bold: true,
        color: INK,
        margin: [0, 2, 0, 0],
      },
      cellText: { fontSize: 9.5, color: BODY },
      bodyText: { fontSize: 9.5, color: BODY, lineHeight: 1.38 },
      footerNote: { fontSize: 8.5, color: MUTED, lineHeight: 1.4 },
    },
    content,
  };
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
