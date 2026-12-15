import {
  loadCompanies,
  saveCompanies,
} from "@/features/companies/data/companies-data";
import { migrateStorageKey, readStorage, writeStorage } from "@/lib/storage";

export const SCREENINGS_STORAGE_KEY = "osgbhub-screenings-v2";

export type ScreeningStatus = "planlandi" | "devam" | "tamamlandi" | "iptal";

export type ScreeningType = "ise-giris" | "periyodik" | "genel";

export const screeningTypeLabels: Record<ScreeningType, string> = {
  "ise-giris": "İşe Giriş",
  periyodik: "Periyodik Muayene",
  genel: "Genel Sağlık Taraması",
};

export type ScreeningTestItem = {
  name: string;
  qty: number;
  price: number;
};

export type Screening = {
  id: number;
  companyId: number;
  companyName: string;
  title: string;
  type?: ScreeningType;
  tests?: string[];
  testItems?: ScreeningTestItem[];
  teamMembers?: string[];
  equipmentIds?: number[];
  equipmentNames?: string[];
  date: string;
  time: string;
  location: string;
  employeeCount: number;
  assignedTeam: string;
  durationMinutes: number;
  status: ScreeningStatus;
  notes: string;
};

export const screeningStatusMeta: Record<
  ScreeningStatus,
  { label: string; chipClass: string; dotClass: string }
> = {
  planlandi: {
    label: "Planlandı",
    chipClass:
      "bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300",
    dotClass: "bg-blue-600 dark:bg-blue-400",
  },
  devam: {
    label: "Devam Ediyor",
    chipClass:
      "bg-indigo-600/10 text-indigo-700 dark:bg-indigo-400/15 dark:text-indigo-300",
    dotClass: "bg-indigo-500 dark:bg-indigo-400",
  },
  tamamlandi: {
    label: "Tamamlandı",
    chipClass:
      "bg-neutral-600/10 text-neutral-600 dark:bg-white/10 dark:text-neutral-300",
    dotClass: "bg-neutral-500 dark:bg-neutral-400",
  },
  iptal: {
    label: "İptal Edildi",
    chipClass:
      "bg-red-600/10 text-red-700 dark:bg-red-400/15 dark:text-red-300",
    dotClass: "bg-red-500 dark:bg-red-400",
  },
};

export const demoScreenings: Screening[] = [
  {
    id: 1,
    companyId: 3,
    companyName: "Medica Hastanesi",
    title: "Yıllık periyodik kontrol",
    date: "2026-12-10",
    time: "09:00",
    location: "Ankara • Hastane kampüsü",
    employeeCount: 120,
    assignedTeam: "Mert Arslan",
    durationMinutes: 180,
    status: "tamamlandi",
    notes: "İlk grup tamamlandı.",
    type: "periyodik",
    tests: ["Albumin", "ALT", "AST", "Glukoz (Açlık)", "Hemoglobin"],
    teamMembers: ["Mert Arslan", "Selin Aksoy"],
    equipmentIds: [2, 4],
    equipmentNames: ["Portatif EKG", "Spirometre"],
  },
  {
    id: 2,
    companyId: 2,
    companyName: "Nova Lojistik Ltd.",
    title: "Genel sağlık taraması",
    date: "2026-12-08",
    time: "10:00",
    location: "Kocaeli • Depo sahası",
    employeeCount: 45,
    assignedTeam: "Elif Kaya",
    durationMinutes: 120,
    status: "tamamlandi",
    notes: "",
  },
  {
    id: 3,
    companyId: 8,
    companyName: "Liman Denizcilik Ltd.",
    title: "Genel sağlık taraması",
    date: "2026-12-14",
    time: "09:30",
    location: "İzmir • Liman sahası",
    employeeCount: 40,
    assignedTeam: "Zeynep Demir",
    durationMinutes: 150,
    status: "devam",
    notes: "Bugün devam ediyor.",
  },
  {
    id: 4,
    companyId: 1,
    companyName: "Atlas İnşaat A.Ş.",
    title: "İşe giriş sağlık taraması",
    date: "2026-12-16",
    time: "08:30",
    location: "İstanbul • Ana şantiye",
    employeeCount: 85,
    assignedTeam: "Elif Kaya",
    durationMinutes: 240,
    status: "planlandi",
    notes: "Gece vardiyası için erken başlangıç.",
    type: "ise-giris",
    tests: ["Albumin", "ALP", "ALT", "Amilaz", "AST", "BUN"],
    teamMembers: ["Elif Kaya", "Canan Yıldız"],
    equipmentIds: [1, 3],
    equipmentNames: ["Mobil Röntgen Cihazı", "Odyometre ve Sessiz Kabin"],
  },
  {
    id: 5,
    companyId: 5,
    companyName: "Kuzey Gıda A.Ş.",
    title: "Hijyen ve genel tarama",
    date: "2026-12-18",
    time: "11:00",
    location: "İzmir • Üretim tesisi",
    employeeCount: 60,
    assignedTeam: "Zeynep Demir",
    durationMinutes: 150,
    status: "planlandi",
    notes: "",
  },
  {
    id: 6,
    companyId: 13,
    companyName: "Tekno Makina Sanayi",
    title: "İşitme testi ağırlıklı tarama",
    date: "2026-12-20",
    time: "09:00",
    location: "Konya • Fabrika sahası",
    employeeCount: 90,
    assignedTeam: "Elif Kaya",
    durationMinutes: 200,
    status: "planlandi",
    notes: "Gürültülü hatlar öncelikli.",
  },
  {
    id: 7,
    companyId: 4,
    companyName: "Orion Tekstil Sanayi",
    title: "Genel sağlık taraması",
    date: "2026-12-05",
    time: "10:00",
    location: "Bursa • Fabrika sahası",
    employeeCount: 50,
    assignedTeam: "Mert Arslan",
    durationMinutes: 120,
    status: "iptal",
    notes: "Firma erteledi.",
  },
  {
    id: 8,
    companyId: 11,
    companyName: "Akdeniz Turizm Otelcilik",
    title: "Genel sağlık taraması",
    date: "2027-01-12",
    time: "09:00",
    location: "Antalya • Otel kampüsü",
    employeeCount: 150,
    assignedTeam: "Selin Aksoy",
    durationMinutes: 300,
    status: "planlandi",
    notes: "Sezon öncesi planlandı.",
  },
  {
    id: 9,
    companyId: 9,
    companyName: "NovaFarma İlaç",
    title: "İşe giriş sağlık taraması",
    date: "2027-01-08",
    time: "09:00",
    location: "İstanbul • Genel merkez",
    employeeCount: 60,
    assignedTeam: "Selin Aksoy",
    durationMinutes: 180,
    status: "planlandi",
    notes: "Teklif kabulüne bağlı ön planlama.",
  },
  {
    id: 10,
    companyId: 10,
    companyName: "Vertex Bilişim Ltd.",
    title: "Genel sağlık taraması",
    date: "2026-11-22",
    time: "10:00",
    location: "Eskişehir • Ofis kampüsü",
    employeeCount: 96,
    assignedTeam: "Kerem Soylu",
    durationMinutes: 240,
    status: "tamamlandi",
    notes: "Tüm çalışanlar tarandı.",
  },
];

export function loadScreenings(): Screening[] {
  try {
    migrateStorageKey("osgbhub-screenings-v1", SCREENINGS_STORAGE_KEY);
    const raw = readStorage(SCREENINGS_STORAGE_KEY);
    if (!raw) {
      return demoScreenings;
    }
    const parsed = JSON.parse(raw) as Screening[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : demoScreenings;
  } catch {
    return demoScreenings;
  }
}

export function saveScreenings(screenings: Screening[]) {
  writeStorage(SCREENINGS_STORAGE_KEY, JSON.stringify(screenings));
}

const monthNames = [
  "Oca",
  "Şub",
  "Mar",
  "Nis",
  "May",
  "Haz",
  "Tem",
  "Ağu",
  "Eyl",
  "Eki",
  "Kas",
  "Ara",
];

export function formatScreeningDate(iso: string) {
  const date = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(date.getTime())) {
    return iso;
  }
  return `${String(date.getDate()).padStart(2, "0")} ${monthNames[date.getMonth()]} ${date.getFullYear()}`;
}

export type ScreeningCostSummary = {
  testCount: number;
  totalQty: number;
  total: number;
  unitPrice: number;
};

export function screeningTestCosts(
  screening: Pick<Screening, "tests" | "testItems" | "employeeCount">,
): ScreeningCostSummary {
  const items = screening.testItems ?? [];
  const totalQty = items.reduce((sum, item) => sum + item.qty, 0);
  const total = items.reduce((sum, item) => sum + item.qty * item.price, 0);
  const testCount =
    items.length > 0 ? items.length : (screening.tests ?? []).length;
  const unitPrice =
    screening.employeeCount > 0
      ? Math.round((total / screening.employeeCount) * 100) / 100
      : total;
  return { testCount, totalQty, total, unitPrice };
}

export function screeningCountdown(
  dateIso: string,
  status: ScreeningStatus,
  today = new Date(),
): {
  tone: "done" | "cancelled" | "upcoming" | "today" | "overdue";
  label: string;
} | null {
  if (status === "tamamlandi") {
    return { tone: "done", label: "Tamamlandı" };
  }
  if (status === "iptal") {
    return { tone: "cancelled", label: "İptal edildi" };
  }
  const target = new Date(`${dateIso}T00:00:00`);
  if (Number.isNaN(target.getTime())) {
    return null;
  }
  const start = new Date(today);
  start.setHours(0, 0, 0, 0);
  const days = Math.round((target.getTime() - start.getTime()) / 86_400_000);
  if (days === 0) {
    return { tone: "today", label: "Bugün" };
  }
  if (days === 1) {
    return { tone: "upcoming", label: "Yarın" };
  }
  if (days > 1) {
    return { tone: "upcoming", label: `${days} gün kaldı` };
  }
  return { tone: "overdue", label: `${Math.abs(days)} gün gecikti` };
}

export function completeScreening(
  screenings: Screening[],
  screening: Screening,
): { screenings: Screening[]; companiesUpdated: boolean } {
  const nextScreenings = screenings.map((item) =>
    item.id === screening.id
      ? { ...item, status: "tamamlandi" as const }
      : item,
  );

  const companies = loadCompanies();
  const company =
    companies.find((item) => item.id === screening.companyId) ??
    companies.find((item) => item.name === screening.companyName);
  if (!company) {
    return { screenings: nextScreenings, companiesUpdated: false };
  }

  const today = new Date();
  const lastScreening = `${String(today.getDate()).padStart(2, "0")} ${monthNames[today.getMonth()]} ${today.getFullYear()}`;
  const nextCompanies = companies.map((item) =>
    item.id === company.id
      ? {
          ...item,
          screenedEmployees: Math.min(
            item.employeeCount,
            item.screenedEmployees + screening.employeeCount,
          ),
          screeningCount: item.screeningCount + 1,
          lastScreening,
        }
      : item,
  );
  saveCompanies(nextCompanies);
  return { screenings: nextScreenings, companiesUpdated: true };
}
