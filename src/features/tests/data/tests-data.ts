import { readStorage, writeStorage } from "@/lib/storage";

export const TESTS_STORAGE_KEY = "osgbhub-tests-v2";

export type TestStatus = "aktif" | "pasif";

export type ScreeningTest = {
  id: number;
  name: string;
  category: string;
  price: number;
  status: TestStatus;
};

export const TEST_CATEGORIES_STORAGE_KEY = "osgbhub-test-categories-v1";

export const defaultTestCategories = [
  "Biyokimya",
  "Hormon",
  "Mikrobiyoloji",
  "Hematoloji",
  "Portör",
  "Görüntüleme",
  "Fonksiyonel",
  "Muayene",
];

export const testCategories = defaultTestCategories;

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

export function loadTestCategories(): string[] {
  try {
    return parseCategoryList(
      readStorage(TEST_CATEGORIES_STORAGE_KEY),
      defaultTestCategories,
    );
  } catch {
    return [...defaultTestCategories];
  }
}

export function saveTestCategories(categories: string[]) {
  writeStorage(
    TEST_CATEGORIES_STORAGE_KEY,
    JSON.stringify(categories.filter((category) => category.trim() !== "")),
  );
}

export const demoTests: ScreeningTest[] = [
  {
    id: 1,
    name: "Albumin",
    category: "Biyokimya",
    price: 27,
    status: "aktif",
  },
  {
    id: 2,
    name: "ALP",
    category: "Biyokimya",
    price: 27,
    status: "aktif",
  },
  {
    id: 3,
    name: "ALT",
    category: "Biyokimya",
    price: 27,
    status: "aktif",
  },
  {
    id: 4,
    name: "Amilaz",
    category: "Biyokimya",
    price: 40.5,
    status: "aktif",
  },
  {
    id: 5,
    name: "AST",
    category: "Biyokimya",
    price: 27,
    status: "aktif",
  },
  {
    id: 6,
    name: "BUN",
    category: "Biyokimya",
    price: 27,
    status: "aktif",
  },
  {
    id: 7,
    name: "CRP",
    category: "Biyokimya",
    price: 60.75,
    status: "aktif",
  },
  {
    id: 8,
    name: "Demir",
    category: "Biyokimya",
    price: 60.75,
    status: "aktif",
  },
  {
    id: 9,
    name: "eGFR",
    category: "Biyokimya",
    price: 27,
    status: "aktif",
  },
  {
    id: 10,
    name: "GGT",
    category: "Biyokimya",
    price: 27,
    status: "aktif",
  },
  {
    id: 11,
    name: "Glukoz (Açlık)",
    category: "Biyokimya",
    price: 27,
    status: "aktif",
  },
  {
    id: 12,
    name: "HDL Kolesterol",
    category: "Biyokimya",
    price: 40.5,
    status: "aktif",
  },
  {
    id: 13,
    name: "Kalsiyum",
    category: "Biyokimya",
    price: 40.5,
    status: "aktif",
  },
  {
    id: 14,
    name: "Klor",
    category: "Biyokimya",
    price: 40.5,
    status: "aktif",
  },
  {
    id: 15,
    name: "Kolinesteraz",
    category: "Biyokimya",
    price: 270,
    status: "aktif",
  },
  {
    id: 16,
    name: "Kreatinin",
    category: "Biyokimya",
    price: 27,
    status: "aktif",
  },
  {
    id: 17,
    name: "LDH",
    category: "Biyokimya",
    price: 40.5,
    status: "aktif",
  },
  {
    id: 18,
    name: "LDL Kolesterol",
    category: "Biyokimya",
    price: 40.5,
    status: "aktif",
  },
  {
    id: 19,
    name: "Lipaz",
    category: "Biyokimya",
    price: 182.25,
    status: "aktif",
  },
  {
    id: 20,
    name: "Magnezyum",
    category: "Biyokimya",
    price: 40.5,
    status: "aktif",
  },
  {
    id: 21,
    name: "Potasyum",
    category: "Biyokimya",
    price: 40.5,
    status: "aktif",
  },
  {
    id: 22,
    name: "RF",
    category: "Biyokimya",
    price: 108,
    status: "aktif",
  },
  {
    id: 23,
    name: "Sodyum",
    category: "Biyokimya",
    price: 40.5,
    status: "aktif",
  },
  {
    id: 24,
    name: "Total IgE",
    category: "Biyokimya",
    price: 222.36,
    status: "aktif",
  },
  {
    id: 25,
    name: "Total Kolesterol",
    category: "Biyokimya",
    price: 40.5,
    status: "aktif",
  },
  {
    id: 26,
    name: "Trigliserit",
    category: "Biyokimya",
    price: 40.5,
    status: "aktif",
  },
  {
    id: 27,
    name: "Üre",
    category: "Biyokimya",
    price: 27,
    status: "aktif",
  },
  {
    id: 28,
    name: "Ürik Asit",
    category: "Biyokimya",
    price: 54,
    status: "aktif",
  },
  {
    id: 29,
    name: "VLDL Kolesterol",
    category: "Biyokimya",
    price: 40.5,
    status: "aktif",
  },
  {
    id: 30,
    name: "Boğaz Kültürü",
    category: "Mikrobiyoloji",
    price: 40.5,
    status: "aktif",
  },
  {
    id: 31,
    name: "Burun Kültürü",
    category: "Mikrobiyoloji",
    price: 40.5,
    status: "aktif",
  },
  {
    id: 32,
    name: "El Kültürü",
    category: "Mikrobiyoloji",
    price: 675,
    status: "aktif",
  },
  {
    id: 33,
    name: "Gaita Kültürü",
    category: "Mikrobiyoloji",
    price: 40.5,
    status: "aktif",
  },
  {
    id: 34,
    name: "HbA1c",
    category: "Biyokimya",
    price: 101.25,
    status: "aktif",
  },
  {
    id: 35,
    name: "Kan Grubu",
    category: "Hematoloji",
    price: 75,
    status: "aktif",
  },
  {
    id: 36,
    name: "Hemogram",
    category: "Hematoloji",
    price: 55,
    status: "aktif",
  },
  {
    id: 37,
    name: "HOMA-IR",
    category: "Biyokimya",
    price: 135,
    status: "aktif",
  },
  {
    id: 38,
    name: "25-OH Vitamin D3",
    category: "Hormon",
    price: 303.75,
    status: "aktif",
  },
  {
    id: 39,
    name: "AFP",
    category: "Hormon",
    price: 202.5,
    status: "aktif",
  },
  {
    id: 40,
    name: "Anti HBs",
    category: "Hormon",
    price: 94.5,
    status: "aktif",
  },
  {
    id: 41,
    name: "Anti HCV",
    category: "Hormon",
    price: 94.5,
    status: "aktif",
  },
  {
    id: 42,
    name: "Anti HIV",
    category: "Hormon",
    price: 114.75,
    status: "aktif",
  },
  {
    id: 43,
    name: "CA 125",
    category: "Hormon",
    price: 270,
    status: "aktif",
  },
  {
    id: 44,
    name: "CA 15-3",
    category: "Hormon",
    price: 270,
    status: "aktif",
  },
  {
    id: 45,
    name: "CA 19-9",
    category: "Hormon",
    price: 270,
    status: "aktif",
  },
  {
    id: 46,
    name: "CEA",
    category: "Hormon",
    price: 270,
    status: "aktif",
  },
  {
    id: 47,
    name: "Ferritin",
    category: "Hormon",
    price: 202.5,
    status: "aktif",
  },
  {
    id: 48,
    name: "Folik Asit",
    category: "Hormon",
    price: 202.5,
    status: "aktif",
  },
  {
    id: 49,
    name: "Free PSA",
    category: "Hormon",
    price: 202.5,
    status: "aktif",
  },
  {
    id: 50,
    name: "HBsAg",
    category: "Hormon",
    price: 94.5,
    status: "aktif",
  },
  {
    id: 51,
    name: "İnsülin (Açlık)",
    category: "Hormon",
    price: 209.25,
    status: "aktif",
  },
  {
    id: 52,
    name: "Serbest T3",
    category: "Hormon",
    price: 79.65,
    status: "aktif",
  },
  {
    id: 53,
    name: "Serbest T4",
    category: "Hormon",
    price: 79.65,
    status: "aktif",
  },
  {
    id: 54,
    name: "Total PSA",
    category: "Hormon",
    price: 297,
    status: "aktif",
  },
  {
    id: 55,
    name: "Vitamin B12",
    category: "Hormon",
    price: 202.5,
    status: "aktif",
  },
  {
    id: 56,
    name: "Anti HBs (Kart Test)",
    category: "Hormon",
    price: 81,
    status: "aktif",
  },
  {
    id: 57,
    name: "Anti HCV (Kart Test)",
    category: "Hormon",
    price: 81,
    status: "aktif",
  },
  {
    id: 58,
    name: "Anti HIV (Kart Test)",
    category: "Hormon",
    price: 81,
    status: "aktif",
  },
  {
    id: 59,
    name: "HBsAg (Kart Test)",
    category: "Hormon",
    price: 81,
    status: "aktif",
  },
  {
    id: 60,
    name: "İnsülin (Tokluk)",
    category: "Hormon",
    price: 168.75,
    status: "aktif",
  },
  {
    id: 61,
    name: "Fibrinojen",
    category: "Hematoloji",
    price: 351,
    status: "aktif",
  },
  {
    id: 62,
    name: "Protrombin Zamanı",
    category: "Hematoloji",
    price: 148.55,
    status: "aktif",
  },
  {
    id: 63,
    name: "Gaitada Gizli Kan",
    category: "Mikrobiyoloji",
    price: 121.5,
    status: "aktif",
  },
  {
    id: 64,
    name: "Boğaz Kültürü (P)",
    category: "Portör",
    price: 20.25,
    status: "aktif",
  },
  {
    id: 65,
    name: "Burun Kültürü (P)",
    category: "Portör",
    price: 20.25,
    status: "aktif",
  },
  {
    id: 66,
    name: "Gaita Kültürü (P)",
    category: "Portör",
    price: 20.25,
    status: "aktif",
  },
  {
    id: 67,
    name: "Gaita Mikroskobisi (P)",
    category: "Portör",
    price: 40.5,
    status: "aktif",
  },
  {
    id: 68,
    name: "Sedimantasyon",
    category: "Hematoloji",
    price: 47.25,
    status: "aktif",
  },
  {
    id: 69,
    name: "Tam İdrar Tahlili",
    category: "Biyokimya",
    price: 40.5,
    status: "aktif",
  },
  {
    id: 70,
    name: "Tokluk Kan Şekeri",
    category: "Biyokimya",
    price: 27,
    status: "aktif",
  },
  {
    id: 71,
    name: "Total Bilirubin",
    category: "Biyokimya",
    price: 54,
    status: "aktif",
  },
  {
    id: 72,
    name: "Periferik Yayma",
    category: "Hematoloji",
    price: 40.5,
    status: "aktif",
  },
  {
    id: 73,
    name: "Drug Screen",
    category: "Biyokimya",
    price: 823.5,
    status: "aktif",
  },
  {
    id: 74,
    name: "Kanda Kurşun",
    category: "Biyokimya",
    price: 202.5,
    status: "aktif",
  },
  {
    id: 75,
    name: "Lumbo",
    category: "Muayene",
    price: 101.25,
    status: "aktif",
  },
  {
    id: 76,
    name: "Servikal",
    category: "Muayene",
    price: 101.25,
    status: "aktif",
  },
  {
    id: 77,
    name: "HCV Ag",
    category: "Hormon",
    price: 236.25,
    status: "aktif",
  },
  {
    id: 78,
    name: "Direkt Bilirubin",
    category: "Biyokimya",
    price: 236.25,
    status: "aktif",
  },
  {
    id: 79,
    name: "VDRL",
    category: "Mikrobiyoloji",
    price: 236.25,
    status: "aktif",
  },
  {
    id: 80,
    name: "PA Akciğer Grafisi",
    category: "Görüntüleme",
    price: 100,
    status: "aktif",
  },
  {
    id: 81,
    name: "ILO Okuyucu Pnömokonyoz A",
    category: "Görüntüleme",
    price: 100,
    status: "aktif",
  },
  {
    id: 82,
    name: "ILO Okuyucu Pnömokonyoz B",
    category: "Görüntüleme",
    price: 100,
    status: "aktif",
  },
  {
    id: 83,
    name: "ODIO",
    category: "Fonksiyonel",
    price: 75,
    status: "aktif",
  },
  {
    id: 84,
    name: "SFT",
    category: "Fonksiyonel",
    price: 75,
    status: "aktif",
  },
  {
    id: 85,
    name: "EKG",
    category: "Muayene",
    price: 100,
    status: "aktif",
  },
  {
    id: 86,
    name: "Basit Göz Muayenesi",
    category: "Muayene",
    price: 100,
    status: "aktif",
  },
  {
    id: 87,
    name: "Cihazlı Göz Muayenesi (Tonometre)",
    category: "Muayene",
    price: 200,
    status: "aktif",
  },
  {
    id: 88,
    name: "Tetanoz Aşısı",
    category: "Muayene",
    price: 250,
    status: "aktif",
  },
];

export function loadTests(): ScreeningTest[] {
  try {
    const raw = readStorage(TESTS_STORAGE_KEY);
    if (!raw) {
      return demoTests;
    }
    const parsed = JSON.parse(raw) as ScreeningTest[];
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return demoTests;
    }
    return parsed.map((test) => ({
      id: test.id,
      name: test.name,
      category: test.category,
      price: test.price,
      status: test.status,
    }));
  } catch {
    return demoTests;
  }
}

export function saveTests(tests: ScreeningTest[]) {
  writeStorage(TESTS_STORAGE_KEY, JSON.stringify(tests));
}
