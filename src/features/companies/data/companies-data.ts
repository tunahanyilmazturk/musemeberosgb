import { migrateStorageKey, readStorage, writeStorage } from "@/lib/storage";

export const COMPANIES_STORAGE_KEY = "osgbhub-companies-v3";

export type CompanyStatus = "aktif" | "teklif" | "pasif";

export type Company = {
  id: number;
  name: string;
  logo?: string;
  sector: string;
  city: string;
  contactName: string;
  phone: string;
  email: string;
  employeeCount: number;
  screenedEmployees: number;
  status: CompanyStatus;
  screeningCount: number;
  lastScreening: string;
  notes: string;
};

export const companyAvatarGradients = [
  "from-blue-600 to-indigo-600",
  "from-indigo-600 to-blue-500",
  "from-neutral-600 to-neutral-800",
];

export const COMPANY_SECTORS_STORAGE_KEY = "osgbhub-company-sectors-v1";

export const defaultCompanySectors = [
  "İnşaat",
  "Üretim",
  "Sağlık",
  "Lojistik",
  "Perakende",
  "Gıda",
  "Enerji",
  "Teknoloji",
  "Turizm",
  "Diğer",
];

export const companySectors = defaultCompanySectors;

function parseCategoryList(raw: string | null, defaults: string[]): string[] {
  if (!raw) {
    return [...defaults];
  }
  const parsed = JSON.parse(raw) as unknown[];
  if (!Array.isArray(parsed)) {
    return [...defaults];
  }
  const list = parsed.filter(
    (item): item is string => typeof item === "string" && item.trim() !== "",
  );
  return list.length > 0 ? list : [...defaults];
}

export function loadCompanySectors(): string[] {
  try {
    return parseCategoryList(
      readStorage(COMPANY_SECTORS_STORAGE_KEY),
      defaultCompanySectors,
    );
  } catch {
    return [...defaultCompanySectors];
  }
}

export function saveCompanySectors(sectors: string[]) {
  writeStorage(
    COMPANY_SECTORS_STORAGE_KEY,
    JSON.stringify(sectors.filter((sector) => sector.trim() !== "")),
  );
}

export const statusMeta: Record<
  CompanyStatus,
  { label: string; chipClass: string; dotClass: string }
> = {
  aktif: {
    label: "Aktif",
    chipClass:
      "bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300",
    dotClass: "bg-blue-600 dark:bg-blue-400",
  },
  teklif: {
    label: "Teklif Aşamasında",
    chipClass:
      "bg-indigo-600/10 text-indigo-700 dark:bg-indigo-400/15 dark:text-indigo-300",
    dotClass: "bg-indigo-500 dark:bg-indigo-400",
  },
  pasif: {
    label: "Pasif",
    chipClass:
      "bg-neutral-600/10 text-neutral-500 dark:bg-white/10 dark:text-neutral-400",
    dotClass: "bg-neutral-400 dark:bg-neutral-500",
  },
};

export const demoCompanies: Company[] = [
  {
    id: 1,
    name: "Atlas İnşaat A.Ş.",
    sector: "İnşaat",
    city: "İstanbul",
    contactName: "Murat Kaya",
    phone: "0212 345 67 89",
    email: "ik@atlasinsaat.com",
    employeeCount: 320,
    screenedEmployees: 284,
    status: "aktif",
    screeningCount: 14,
    lastScreening: "12 Ara 2026",
    notes:
      "Ana şantiyede gece vardiyası mevcut. Yeni işe giriş paketi teklif aşamasında.",
  },
  {
    id: 2,
    name: "Nova Lojistik Ltd.",
    sector: "Lojistik",
    city: "Kocaeli",
    contactName: "Selin Demir",
    phone: "0262 234 56 78",
    email: "info@novalojistik.com",
    employeeCount: 145,
    screenedEmployees: 118,
    status: "aktif",
    screeningCount: 6,
    lastScreening: "08 Ara 2026",
    notes: "",
  },
  {
    id: 3,
    name: "Medica Hastanesi",
    sector: "Sağlık",
    city: "Ankara",
    contactName: "Dr. Hakan Yılmaz",
    phone: "0312 456 78 90",
    email: "saglik@medica.com.tr",
    employeeCount: 860,
    screenedEmployees: 812,
    status: "aktif",
    screeningCount: 22,
    lastScreening: "10 Ara 2026",
    notes: "Yıllık periyodik tarama anlaşması yenilendi; ilk grup tamamlandı.",
  },
  {
    id: 4,
    name: "Orion Tekstil Sanayi",
    sector: "Üretim",
    city: "Bursa",
    contactName: "Ayşe Koç",
    phone: "0224 567 89 01",
    email: "ik@oriontekstil.com",
    employeeCount: 410,
    screenedEmployees: 0,
    status: "teklif",
    screeningCount: 0,
    lastScreening: "—",
    notes: "Periyodik muayene teklifi gönderildi, yanıt bekleniyor.",
  },
  {
    id: 5,
    name: "Kuzey Gıda A.Ş.",
    sector: "Gıda",
    city: "İzmir",
    contactName: "Emre Şahin",
    phone: "0232 678 90 12",
    email: "info@kuzeygida.com",
    employeeCount: 230,
    screenedEmployees: 176,
    status: "aktif",
    screeningCount: 9,
    lastScreening: "19 Kas 2026",
    notes: "",
  },
  {
    id: 6,
    name: "Pera Perakende",
    sector: "Perakende",
    city: "İstanbul",
    contactName: "Zeynep Arslan",
    phone: "0216 789 01 23",
    email: "ik@peraperakende.com",
    employeeCount: 95,
    screenedEmployees: 61,
    status: "pasif",
    screeningCount: 3,
    lastScreening: "02 Eyl 2026",
    notes: "Sözleşme yenileme bekleniyor.",
  },
  {
    id: 7,
    name: "Orbit Enerji A.Ş.",
    sector: "Enerji",
    city: "Ankara",
    contactName: "Kaan Öztürk",
    phone: "0312 111 22 33",
    email: "ik@orbitenerji.com",
    employeeCount: 560,
    screenedEmployees: 498,
    status: "aktif",
    screeningCount: 11,
    lastScreening: "08 Ara 2026",
    notes: "",
  },
  {
    id: 8,
    name: "Liman Denizcilik Ltd.",
    sector: "Lojistik",
    city: "İzmir",
    contactName: "Deniz Aksoy",
    phone: "0232 222 33 44",
    email: "info@limandenizcilik.com",
    employeeCount: 210,
    screenedEmployees: 187,
    status: "aktif",
    screeningCount: 7,
    lastScreening: "14 Ara 2026",
    notes: "",
  },
  {
    id: 9,
    name: "NovaFarma İlaç",
    sector: "Sağlık",
    city: "İstanbul",
    contactName: "Burak Çelik",
    phone: "0212 333 44 55",
    email: "ik@novafarma.com",
    employeeCount: 340,
    screenedEmployees: 0,
    status: "teklif",
    screeningCount: 0,
    lastScreening: "—",
    notes: "Teklif görüşmesi sürüyor.",
  },
  {
    id: 10,
    name: "Vertex Bilişim Ltd.",
    sector: "Teknoloji",
    city: "Eskişehir",
    contactName: "Elif Su",
    phone: "0222 444 55 66",
    email: "info@vertexbilisim.com",
    employeeCount: 120,
    screenedEmployees: 96,
    status: "aktif",
    screeningCount: 4,
    lastScreening: "22 Kas 2026",
    notes: "",
  },
  {
    id: 11,
    name: "Akdeniz Turizm Otelcilik",
    sector: "Turizm",
    city: "Antalya",
    contactName: "Mert Koç",
    phone: "0242 555 66 77",
    email: "ik@akdenizturizm.com",
    employeeCount: 480,
    screenedEmployees: 402,
    status: "aktif",
    screeningCount: 13,
    lastScreening: "01 Ara 2026",
    notes: "",
  },
  {
    id: 12,
    name: "Ege Süt Ürünleri",
    sector: "Gıda",
    city: "Denizli",
    contactName: "Seda Yavuz",
    phone: "0258 666 77 88",
    email: "info@egesut.com",
    employeeCount: 175,
    screenedEmployees: 0,
    status: "teklif",
    screeningCount: 0,
    lastScreening: "—",
    notes: "",
  },
  {
    id: 13,
    name: "Tekno Makina Sanayi",
    sector: "Üretim",
    city: "Konya",
    contactName: "Oğuzhan Tekin",
    phone: "0332 777 88 99",
    email: "ik@teknomakina.com",
    employeeCount: 390,
    screenedEmployees: 355,
    status: "aktif",
    screeningCount: 16,
    lastScreening: "10 Ara 2026",
    notes: "Yüksek gürültülü hatlarda işitme testleri sürüyor.",
  },
  {
    id: 14,
    name: "Mira Perakende",
    sector: "Perakende",
    city: "Trabzon",
    contactName: "Gizem Aydın",
    phone: "0462 888 99 00",
    email: "info@miraperakende.com",
    employeeCount: 68,
    screenedEmployees: 0,
    status: "pasif",
    screeningCount: 2,
    lastScreening: "18 Tem 2026",
    notes: "",
  },
];

export function companyInitials(name: string) {
  const words = name
    .trim()
    .split(/\s+/)
    .filter((word) => !/^(a\.ş\.|ltd\.?|ltd\.ş\.ti\.?)$/i.test(word));
  const source = words.length > 0 ? words : name.trim().split(/\s+/);
  return source
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("");
}

export function coveragePercent(
  company: Pick<Company, "employeeCount" | "screenedEmployees">,
) {
  const employees = company.employeeCount ?? 0;
  const screened = company.screenedEmployees ?? 0;
  return employees > 0 ? Math.round((screened / employees) * 100) : 0;
}

export function loadCompanies(): Company[] {
  try {
    migrateStorageKey("osgbhub-companies-v2", COMPANIES_STORAGE_KEY);
    const raw = readStorage(COMPANIES_STORAGE_KEY);
    if (!raw) {
      return demoCompanies;
    }
    const parsed = JSON.parse(raw) as Company[];
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return demoCompanies;
    }
    return parsed.map((company) => {
      const demo = demoCompanies.find((item) => item.id === company.id);
      return {
        ...company,
        screenedEmployees:
          company.screenedEmployees ?? demo?.screenedEmployees ?? 0,
        notes: company.notes ?? demo?.notes ?? "",
      };
    });
  } catch {
    return demoCompanies;
  }
}

export function saveCompanies(companies: Company[]) {
  writeStorage(COMPANIES_STORAGE_KEY, JSON.stringify(companies));
}
