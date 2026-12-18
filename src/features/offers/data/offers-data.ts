import { formatDateTr, formatMoney } from "@/lib/format";
import { migrateStorageKey, readStorage, writeStorage } from "@/lib/storage";

export const OFFERS_STORAGE_KEY = "osgbhub-offers-v2";

export type OfferStatus = "taslak" | "beklemede" | "kabul" | "reddedildi";

export type OfferType = "ise-giris" | "periyodik";

export type DiscountType = "percent" | "amount";

export type OfferCondition = {
  id: string;
  text: string;
  enabled: boolean;
};

export const offerTypeLabels: Record<OfferType, string> = {
  "ise-giris": "İşe Giriş",
  periyodik: "Periyodik Muayene",
};

export type Offer = {
  id: number;
  code?: string;
  testItems?: { name: string; qty: number; price: number }[];
  title?: string;
  companyName: string;
  packageName: string;
  employeeCount: number;
  unitPrice: number;
  vatRate: number;
  discountRate?: number;
  discountType?: DiscountType;
  discountAmount?: number;
  tests?: string[];
  offerType?: OfferType;
  offerDate?: string;
  coverLetter?: string;
  conditions?: OfferCondition[];
  validUntil: string;
  status: OfferStatus;
  notes: string;
};

export const offerStatusMeta: Record<
  OfferStatus,
  { label: string; chipClass: string; dotClass: string }
> = {
  taslak: {
    label: "Taslak",
    chipClass:
      "bg-neutral-600/10 text-neutral-500 dark:bg-white/10 dark:text-neutral-400",
    dotClass: "bg-neutral-400 dark:bg-neutral-500",
  },
  beklemede: {
    label: "Beklemede",
    chipClass:
      "bg-amber-600/10 text-amber-800 dark:bg-amber-400/15 dark:text-amber-300",
    dotClass: "bg-amber-600 dark:bg-amber-400",
  },
  kabul: {
    label: "Kabul Edildi",
    chipClass:
      "bg-emerald-600/10 text-emerald-800 dark:bg-emerald-400/15 dark:text-emerald-300",
    dotClass: "bg-emerald-600 dark:bg-emerald-400",
  },
  reddedildi: {
    label: "Reddedildi",
    chipClass:
      "bg-red-600/10 text-red-700 dark:bg-red-400/15 dark:text-red-300",
    dotClass: "bg-red-500 dark:bg-red-400",
  },
};

export function offerTotals(
  offer: Pick<Offer, "employeeCount" | "unitPrice" | "vatRate"> & {
    discountRate?: number;
    discountType?: DiscountType;
    discountAmount?: number;
  },
) {
  const subtotal = offer.employeeCount * offer.unitPrice;
  const discountAmount =
    offer.discountType === "amount"
      ? Math.min(subtotal, Math.max(0, Math.round(offer.discountAmount ?? 0)))
      : Math.round(subtotal * ((offer.discountRate ?? 0) / 100));
  const netSubtotal = subtotal - discountAmount;
  const vatAmount = Math.round(netSubtotal * (offer.vatRate / 100));
  return {
    subtotal,
    discountAmount,
    netSubtotal,
    vatAmount,
    grandTotal: netSubtotal + vatAmount,
  };
}

export function offerPricingNote(offer: Offer, currency: string) {
  const base = "Hizmet bedeli kişi başı paket fiyatı üzerinden hesaplanır.";
  if (!offer.testItems?.length) return base;
  const cents = offer.testItems.reduce(
    (sum, item) => sum + Math.round(item.price * item.qty * 100),
    0,
  );
  const difference = Math.round(offerTotals(offer).subtotal * 100) - cents;
  if (!difference) return base;
  const reason =
    Math.round(cents / offer.employeeCount) ===
    Math.round(offer.unitPrice * 100)
      ? "Kişi başı yuvarlama farkı"
      : "Paket fiyatı farkı";
  return (
    base +
    " Kalem toplamı " +
    formatMoney(cents / 100, currency) +
    ". " +
    reason +
    " " +
    (difference > 0 ? "+" : "") +
    formatMoney(difference / 100, currency) +
    "."
  );
}

export function enabledOfferConditions(offer: {
  conditions?: OfferCondition[];
}): OfferCondition[] {
  return (offer.conditions ?? []).filter(
    (condition) => condition.enabled && condition.text.trim(),
  );
}

export type OfferConditionContext = {
  companyName: string;
  offerType: OfferType;
  employeeCount: number;
  packageName: string;
  tests: string[];
  offerDate: string;
  validUntil: string;
  paymentDays: string;
  unitPrice: number;
  vatRate: number;
  subtotal: number;
  grandTotal: number;
  discountText?: string;
  currency: string;
};

export function buildOfferConditions(
  ctx: OfferConditionContext,
): OfferCondition[] {
  const company = ctx.companyName.trim() || "İlgili firma";
  const typePhrase =
    ctx.offerType === "ise-giris" ? "İşe Giriş Muayenesi" : "Periyodik Muayene";
  const employeeText =
    ctx.employeeCount > 0
      ? `${ctx.employeeCount.toLocaleString("tr-TR")} çalışan`
      : "çalışanlar";
  const scopeText =
    ctx.tests.length > 0
      ? ctx.tests.length <= 3
        ? ctx.tests.join(", ")
        : `${ctx.tests.slice(0, 3).join(", ")} ve ${ctx.tests.length - 3} ek test`
      : ctx.packageName;
  const offerDateText = formatDateTr(ctx.offerDate) || "teklif tarihi";
  const validUntilText = formatDateTr(ctx.validUntil) || "belirtilecek tarih";

  const conditions: OfferCondition[] = [
    {
      id: "kapsam",
      enabled: true,
      text: `Bu teklif, ${company} bünyesinde ${employeeText} için ${typePhrase} kapsamında ${scopeText} hizmetlerini kapsar.`,
    },
    {
      id: "gecerlilik",
      enabled: true,
      text: `Teklifimiz ${offerDateText} tarihinde düzenlenmiş olup ${validUntilText} tarihine kadar geçerlidir.`,
    },
    {
      id: "odeme",
      enabled: true,
      text: `Ödeme koşulları ${ctx.paymentDays} gün vadeli olup fatura, hizmetin tamamlanmasının ardından düzenlenir.`,
    },
    {
      id: "fiyat",
      enabled: true,
      text:
        ctx.unitPrice > 0
          ? `Birim fiyat ${formatMoney(ctx.unitPrice, ctx.currency)} olup KDV (%${ctx.vatRate}) hariçtir; ara toplam ${formatMoney(ctx.subtotal, ctx.currency)}, KDV dahil genel toplam ${formatMoney(ctx.grandTotal, ctx.currency)} olarak hesaplanmıştır.`
          : `Birim fiyat, seçilen test ve hizmetlere göre hesaplanır; KDV oranı %${ctx.vatRate} olarak uygulanır.`,
    },
  ];

  if (ctx.discountText) {
    conditions.push({
      id: "indirim",
      enabled: true,
      text: `Teklif tutarına ${ctx.discountText} indirim uygulanmış olup fiyatlar indirimli tutarlar üzerinden hesaplanmıştır.`,
    });
  }

  conditions.push(
    {
      id: "planlama",
      enabled: true,
      text: "Tarama tarihi ve vardiya düzeni, taraflarca birlikte belirlenecek programa göre uygulanır; program değişiklikleri önceden bildirilir.",
    },
    {
      id: "raporlama",
      enabled: true,
      text: "Muayene ve test sonuçları yetkili sağlık ekibimizce değerlendirilir; toplu sonuç raporu ve gerekli bilgilendirmeler işveren ile paylaşılır.",
    },
    {
      id: "gizlilik",
      enabled: true,
      text: "Çalışanlara ait kişisel sağlık verileri KVKK ve ilgili mevzuat kapsamında gizli tutulur; sonuçlar yalnızca gerekli kişilerle paylaşılır.",
    },
  );

  return conditions;
}

export function buildAutoOfferTitle(
  companyName: string,
  offerType: OfferType,
  offerDate: string,
) {
  if (!companyName) {
    return "";
  }
  const datePart = offerDate ? ` (${formatDateTr(offerDate)})` : "";
  return `${companyName} ${offerTypeLabels[offerType]} Teklifi${datePart}`;
}

function withDemoTexts(offer: Offer): Offer {
  const totals = offerTotals(offer);
  const type = offer.offerType ?? "ise-giris";
  const typePhrase =
    type === "ise-giris" ? "İşe Giriş Muayenesi" : "Periyodik Muayene";
  const scopeText =
    offer.tests && offer.tests.length > 0
      ? offer.tests.length <= 3
        ? offer.tests.join(", ")
        : `${offer.tests.slice(0, 3).join(", ")} ve ${offer.tests.length - 3} ek test`
      : offer.packageName;
  const scopeParagraph =
    type === "ise-giris"
      ? "İşe giriş muayenelerinde; çalışanın işe uygunluğu, yapacağı işin gerektirdiği sağlık şartlarına uygunluğu ve yasal yükümlülüklere uygunluğu mevzuata göre değerlendirilir. Muayene; fizik muayene, gerekli laboratuvar ve görüntüleme tetkikleri ile işyeri hekimi değerlendirmesini kapsar."
      : "Periyodik muayenelerde; çalışanların sağlık durumları, maruz kaldıkları riskler ve işin gerektirdiği takip aralıklarına göre düzenli aralıklarla izlenir. Her dönem bulgular önceki dönemlerle karşılaştırılarak değerlendirilir; gerekli görülen durumlarda ileri tetkik ve uzmana yönlendirme önerilir.";
  const discountText =
    totals.discountAmount > 0
      ? (offer.discountType ?? "percent") === "amount"
        ? formatMoney(offer.discountAmount ?? 0)
        : `%${offer.discountRate ?? 0}`
      : null;

  const conditions: OfferCondition[] = [
    {
      id: "kapsam",
      enabled: true,
      text: `Bu teklif, ${offer.companyName} bünyesinde ${offer.employeeCount.toLocaleString("tr-TR")} çalışan için ${typePhrase} kapsamında ${scopeText} hizmetlerini kapsar.`,
    },
    {
      id: "gecerlilik",
      enabled: true,
      text: `Teklifimiz ${formatDateTr(offer.offerDate ?? "")} tarihinde düzenlenmiş olup ${formatDateTr(offer.validUntil)} tarihine kadar geçerlidir.`,
    },
    {
      id: "odeme",
      enabled: true,
      text: "Ödeme koşulları 30 gün vadeli olup fatura, hizmetin tamamlanmasının ardından düzenlenir.",
    },
    {
      id: "fiyat",
      enabled: true,
      text: `Birim fiyat ${formatMoney(offer.unitPrice)} olup KDV (%${offer.vatRate}) hariçtir; ara toplam ${formatMoney(totals.subtotal)}, KDV dahil genel toplam ${formatMoney(totals.grandTotal)} olarak hesaplanmıştır.`,
    },
    ...(discountText
      ? [
          {
            id: "indirim",
            enabled: true,
            text: `Teklif tutarına ${discountText} indirim uygulanmış olup fiyatlar indirimli tutarlar üzerinden hesaplanmıştır.`,
          },
        ]
      : []),
    {
      id: "planlama",
      enabled: true,
      text: "Tarama tarihi ve vardiya düzeni, taraflarca birlikte belirlenecek programa göre uygulanır; program değişiklikleri önceden bildirilir.",
    },
    {
      id: "raporlama",
      enabled: true,
      text: "Muayene ve test sonuçları yetkili sağlık ekibimizce değerlendirilir; toplu sonuç raporu ve gerekli bilgilendirmeler işveren ile paylaşılır.",
    },
    {
      id: "gizlilik",
      enabled: true,
      text: "Çalışanlara ait kişisel sağlık verileri KVKK ve ilgili mevzuat kapsamında gizli tutulur; sonuçlar yalnızca gerekli kişilerle paylaşılır.",
    },
  ];

  const coverLetter = `Sayın ${offer.companyName} Yönetimi,

${offer.companyName} bünyesinde görev alacak çalışanlara yönelik ${typePhrase} hizmetine ilişkin teklifimizi bilgilerinize sunarız.

${scopeParagraph}

Teklifimiz ${formatDateTr(offer.offerDate ?? "")} tarihinde hazırlanmış olup ${formatDateTr(offer.validUntil)} tarihine kadar geçerlidir. Kapsam; ${offer.employeeCount.toLocaleString("tr-TR")} çalışan için ${offer.tests?.length ?? 0} test/tetkik kaleminden oluşan ${offer.packageName} paketini içermektedir. Kişi başı birim fiyatımız ${formatMoney(offer.unitPrice)} olup KDV dahil genel toplam ${formatMoney(totals.grandTotal)} olarak hesaplanmıştır. Ödeme koşulları 30 gün vadedir.

Muayene ve test süreçleri, işyeri hekimlerimiz ve sağlık ekibimizce mevzuata uygun şekilde mobil sağlık tarama araçlarımızla tesisinizde gerçekleştirilecektir. Sonuçlar gizlilik esasına göre değerlendirilecek, toplu rapor işveren bilgisine sunulacaktır.

Teklifimizi değerlendirdiğiniz için teşekkür eder, çalışmalarınızda başarılar dileriz.

Saygılarımızla`;

  return { ...offer, coverLetter, conditions };
}

const rawDemoOffers: Offer[] = [
  {
    id: 1,
    title: "Atlas İnşaat A.Ş. İşe Giriş Teklifi (10 Ara 2026)",
    companyName: "Atlas İnşaat A.Ş.",
    packageName: "Genel Sağlık Taraması",
    employeeCount: 320,
    unitPrice: 418.5,
    vatRate: 20,
    discountRate: 0,
    discountType: "percent",
    discountAmount: 0,
    tests: [
      "Albumin",
      "ALP",
      "ALT",
      "Amilaz",
      "AST",
      "BUN",
      "CRP",
      "Demir",
      "eGFR",
      "GGT",
      "Glukoz (Açlık)",
      "HDL Kolesterol",
    ],
    offerType: "ise-giris",
    offerDate: "2026-12-10",
    validUntil: "2027-01-14",
    status: "beklemede",
    notes: "Şantiye vardiyalarına göre iki gün planlandı.",
  },
  {
    id: 2,
    title: "Orion Tekstil Sanayi Periyodik Muayene Teklifi (08 Ara 2026)",
    companyName: "Orion Tekstil Sanayi",
    packageName: "Kapsamlı Tarama Paketi",
    employeeCount: 410,
    unitPrice: 585,
    vatRate: 20,
    discountRate: 0,
    discountType: "amount",
    discountAmount: 5000,
    tests: [
      "Albumin",
      "ALT",
      "AST",
      "CRP",
      "Glukoz (Açlık)",
      "HDL Kolesterol",
      "Hemoglobin",
      "Trombosit",
      "PA Akciğer Grafisi",
      "Odyometri",
    ],
    offerType: "periyodik",
    offerDate: "2026-12-08",
    validUntil: "2027-01-05",
    status: "beklemede",
    notes: "İşitme testi ağırlıklı paket.",
  },
  {
    id: 3,
    title: "Medica Hastanesi Periyodik Muayene Teklifi (28 Kas 2026)",
    companyName: "Medica Hastanesi",
    packageName: "Yıllık Periyodik Kontrol",
    employeeCount: 860,
    unitPrice: 980,
    vatRate: 10,
    discountRate: 5,
    discountType: "percent",
    discountAmount: 0,
    tests: [
      "Albumin",
      "ALT",
      "AST",
      "CRP",
      "Glukoz (Açlık)",
      "HDL Kolesterol",
      "Hemoglobin",
      "Trombosit",
    ],
    offerType: "periyodik",
    offerDate: "2026-11-28",
    validUntil: "2026-12-31",
    status: "kabul",
    notes: "Yıllık anlaşma yenilendi.",
  },
  {
    id: 4,
    title: "NovaFarma İlaç İşe Giriş Teklifi (12 Ara 2026)",
    companyName: "NovaFarma İlaç",
    packageName: "Genel Sağlık Taraması",
    employeeCount: 340,
    unitPrice: 850,
    vatRate: 20,
    discountRate: 0,
    discountType: "percent",
    discountAmount: 0,
    tests: [
      "Albumin",
      "ALT",
      "AST",
      "BUN",
      "CRP",
      "Glukoz (Açlık)",
      "HDL Kolesterol",
      "Hemoglobin",
    ],
    offerType: "ise-giris",
    offerDate: "2026-12-12",
    validUntil: "2027-01-20",
    status: "beklemede",
    notes: "",
  },
  {
    id: 5,
    title: "Kuzey Gıda A.Ş. Periyodik Muayene Teklifi (01 Ara 2026)",
    companyName: "Kuzey Gıda A.Ş.",
    packageName: "Hijyen ve Genel Tarama",
    employeeCount: 230,
    unitPrice: 720,
    vatRate: 20,
    discountRate: 0,
    discountType: "percent",
    discountAmount: 0,
    tests: [
      "Albumin",
      "ALT",
      "AST",
      "BUN",
      "Glukoz (Açlık)",
      "Hemoglobin",
      "Portör Taraması",
    ],
    offerType: "periyodik",
    offerDate: "2026-12-01",
    validUntil: "2027-01-18",
    status: "kabul",
    notes: "Tarama 18 Aralık'ta planlandı.",
  },
  {
    id: 6,
    title: "Pera Perakende İşe Giriş Teklifi (10 Kas 2026)",
    companyName: "Pera Perakende",
    packageName: "Temel Tarama Paketi",
    employeeCount: 95,
    unitPrice: 600,
    vatRate: 20,
    discountRate: 0,
    discountType: "percent",
    discountAmount: 0,
    tests: ["Albumin", "ALT", "Glukoz (Açlık)"],
    offerType: "ise-giris",
    offerDate: "2026-11-10",
    validUntil: "2026-12-10",
    status: "reddedildi",
    notes: "Bütçe gerekçesiyle kabul edilmedi.",
  },
  {
    id: 7,
    title: "Orbit Enerji A.Ş. Periyodik Muayene Teklifi (20 Kas 2026)",
    companyName: "Orbit Enerji A.Ş.",
    packageName: "Kapsamlı Tarama Paketi",
    employeeCount: 560,
    unitPrice: 940,
    vatRate: 10,
    discountRate: 10,
    discountType: "percent",
    discountAmount: 0,
    tests: [
      "Albumin",
      "ALT",
      "AST",
      "CRP",
      "EKG",
      "Glukoz (Açlık)",
      "HDL Kolesterol",
      "Hemoglobin",
      "PA Akciğer Grafisi",
      "Odyometri",
    ],
    offerType: "periyodik",
    offerDate: "2026-11-20",
    validUntil: "2027-02-01",
    status: "kabul",
    notes: "Yüksekte çalışma ekipleri için EKG ağırlıklı paket.",
  },
  {
    id: 8,
    title: "Ege Süt Ürünleri İşe Giriş Teklifi (14 Ara 2026)",
    companyName: "Ege Süt Ürünleri",
    packageName: "Temel Tarama Paketi",
    employeeCount: 175,
    unitPrice: 540,
    vatRate: 20,
    discountRate: 0,
    discountType: "percent",
    discountAmount: 0,
    tests: ["Albumin", "ALT", "AST", "Glukoz (Açlık)"],
    offerType: "ise-giris",
    offerDate: "2026-12-14",
    validUntil: "2027-01-13",
    status: "taslak",
    notes: "Taslak hazır; gönderim öncesi gözden geçirilecek.",
  },
];

export const demoOffers: Offer[] = rawDemoOffers.map(withDemoTexts);

export const OFFER_CODE_PREFIX = "TKL";

function offerCodeYear(dateIso: string | undefined): string {
  const year = dateIso?.slice(0, 4);
  return year && /^\d{4}$/.test(year) ? year : String(new Date().getFullYear());
}

function parseOfferCode(
  code: string | undefined,
): { year: string; seq: number } | null {
  if (!code) {
    return null;
  }
  const match = code.match(/^TKL-(\d{4})-(\d+)$/);
  return match ? { year: match[1], seq: Number(match[2]) } : null;
}

function formatOfferCode(year: string, seq: number): string {
  return `${OFFER_CODE_PREFIX}-${year}-${String(seq).padStart(3, "0")}`;
}

export function nextOfferCode(offers: Offer[], offerDate?: string): string {
  const year = offerCodeYear(offerDate);
  let max = 0;
  offers.forEach((offer) => {
    const parsed = parseOfferCode(offer.code);
    if (parsed?.year === year) {
      max = Math.max(max, parsed.seq);
    }
  });
  return formatOfferCode(year, max + 1);
}

export function withOfferCodes(offers: Offer[]): Offer[] {
  const counters = new Map<string, number>();
  offers.forEach((offer) => {
    const parsed = parseOfferCode(offer.code);
    if (parsed) {
      counters.set(
        parsed.year,
        Math.max(counters.get(parsed.year) ?? 0, parsed.seq),
      );
    }
  });

  const byDate = [...offers].sort(
    (a, b) =>
      (a.offerDate ?? "").localeCompare(b.offerDate ?? "") || a.id - b.id,
  );
  const assigned = new Map<number, string>();
  byDate.forEach((offer) => {
    if (offer.code) {
      return;
    }
    const year = offerCodeYear(offer.offerDate);
    const seq = (counters.get(year) ?? 0) + 1;
    counters.set(year, seq);
    assigned.set(offer.id, formatOfferCode(year, seq));
  });

  return offers.map((offer) => {
    const code = assigned.get(offer.id);
    return code ? { ...offer, code } : offer;
  });
}

export function loadOffers(): Offer[] {
  try {
    migrateStorageKey("osgbhub-offers-v1", OFFERS_STORAGE_KEY);
    const raw = readStorage(OFFERS_STORAGE_KEY);
    if (!raw) {
      return withOfferCodes(demoOffers);
    }
    const parsed = JSON.parse(raw) as Offer[];
    return withOfferCodes(
      Array.isArray(parsed) && parsed.length > 0 ? parsed : demoOffers,
    );
  } catch {
    return withOfferCodes(demoOffers);
  }
}

export function saveOffers(offers: Offer[]) {
  writeStorage(OFFERS_STORAGE_KEY, JSON.stringify(offers));
}
