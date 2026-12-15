import { readStorage, writeStorage } from "@/lib/storage";

export const OFFERS_STORAGE_KEY = "osgbhub-offers-v1";

export type OfferStatus = "taslak" | "beklemede" | "kabul" | "reddedildi";

export type OfferType = "ise-giris" | "periyodik";

export const offerTypeLabels: Record<OfferType, string> = {
  "ise-giris": "İşe Giriş",
  periyodik: "Periyodik Muayene",
};

export type Offer = {
  id: number;
  title?: string;
  companyName: string;
  packageName: string;
  employeeCount: number;
  unitPrice: number;
  vatRate: number;
  discountRate?: number;
  tests?: string[];
  offerType?: OfferType;
  offerDate?: string;
  coverLetter?: string;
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
      "bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300",
    dotClass: "bg-blue-600 dark:bg-blue-400",
  },
  kabul: {
    label: "Kabul Edildi",
    chipClass: "bg-indigo-600 text-white dark:bg-indigo-500 dark:text-white",
    dotClass: "bg-white",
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
  },
) {
  const subtotal = offer.employeeCount * offer.unitPrice;
  const discountRate = offer.discountRate ?? 0;
  const discountAmount = Math.round(subtotal * (discountRate / 100));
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

export const demoOffers: Offer[] = [
  {
    id: 1,
    companyName: "Atlas İnşaat A.Ş.",
    packageName: "Genel Sağlık Taraması",
    employeeCount: 320,
    unitPrice: 850,
    vatRate: 20,
    validUntil: "2027-01-13",
    status: "beklemede",
    notes: "Şantiye vardiyalarına göre iki gün planlandı.",
  },
  {
    id: 2,
    companyName: "Orion Tekstil Sanayi",
    packageName: "Kapsamlı Tarama Paketi",
    employeeCount: 410,
    unitPrice: 1200,
    vatRate: 20,
    validUntil: "2027-01-05",
    status: "beklemede",
    notes: "İşitme testi ağırlıklı paket.",
  },
  {
    id: 3,
    companyName: "Medica Hastanesi",
    packageName: "Yıllık Periyodik Kontrol",
    employeeCount: 860,
    unitPrice: 980,
    vatRate: 10,
    validUntil: "2026-12-31",
    status: "kabul",
    notes: "Yıllık anlaşma yenilendi.",
  },
  {
    id: 4,
    companyName: "NovaFarma İlaç",
    packageName: "Genel Sağlık Taraması",
    employeeCount: 340,
    unitPrice: 850,
    vatRate: 20,
    validUntil: "2027-01-20",
    status: "beklemede",
    notes: "",
  },
  {
    id: 5,
    companyName: "Kuzey Gıda A.Ş.",
    packageName: "Hijyen ve Genel Tarama",
    employeeCount: 230,
    unitPrice: 720,
    vatRate: 20,
    validUntil: "2026-12-20",
    status: "kabul",
    notes: "İlk tarama ocak ayında planlandı.",
  },
  {
    id: 6,
    companyName: "Pera Perakende",
    packageName: "Temel Tarama Paketi",
    employeeCount: 95,
    unitPrice: 600,
    vatRate: 20,
    validUntil: "2026-11-30",
    status: "reddedildi",
    notes: "Bütçe gerekçesiyle kabul edilmedi.",
  },
];

export function loadOffers(): Offer[] {
  try {
    const raw = readStorage(OFFERS_STORAGE_KEY);
    if (!raw) {
      return demoOffers;
    }
    const parsed = JSON.parse(raw) as Offer[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : demoOffers;
  } catch {
    return demoOffers;
  }
}

export function saveOffers(offers: Offer[]) {
  writeStorage(OFFERS_STORAGE_KEY, JSON.stringify(offers));
}
