import { formatDateTr } from "@/lib/format";
import { migrateStorageKey, readStorage, writeStorage } from "@/lib/storage";

export const EQUIPMENT_STORAGE_KEY = "osgbhub-equipment-v3";

export type EquipmentStatus = "calisir" | "bakimda" | "kalibrasyon";

export type Equipment = {
  id: number;
  name: string;
  category: string;
  brandModel: string;
  serialNo: string;
  location: string;
  status: EquipmentStatus;
  nextCalibration: string;
};

export const EQUIPMENT_CATEGORIES_STORAGE_KEY =
  "osgbhub-equipment-categories-v1";

export const defaultEquipmentCategories = [
  "Görüntüleme",
  "Laboratuvar",
  "Ölçüm",
  "Mobil Araç",
  "Diğer",
];

export const equipmentCategories = defaultEquipmentCategories;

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

export function loadEquipmentCategories(): string[] {
  try {
    return parseCategoryList(
      readStorage(EQUIPMENT_CATEGORIES_STORAGE_KEY),
      defaultEquipmentCategories,
    );
  } catch {
    return [...defaultEquipmentCategories];
  }
}

export function saveEquipmentCategories(categories: string[]) {
  writeStorage(
    EQUIPMENT_CATEGORIES_STORAGE_KEY,
    JSON.stringify(categories.filter((category) => category.trim() !== "")),
  );
}

export const equipmentStatusMeta: Record<
  EquipmentStatus,
  { label: string; chipClass: string; dotClass: string }
> = {
  calisir: {
    label: "Çalışır Durumda",
    chipClass:
      "bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300",
    dotClass: "bg-blue-600 dark:bg-blue-400",
  },
  bakimda: {
    label: "Bakımda",
    chipClass:
      "bg-neutral-600/10 text-neutral-600 dark:bg-white/10 dark:text-neutral-300",
    dotClass: "bg-neutral-400 dark:bg-neutral-500",
  },
  kalibrasyon: {
    label: "Kalibrasyon Bekliyor",
    chipClass:
      "bg-indigo-600/10 text-indigo-700 dark:bg-indigo-400/15 dark:text-indigo-300",
    dotClass: "bg-indigo-500 dark:bg-indigo-400",
  },
};

export const demoEquipment: Equipment[] = [
  {
    id: 1,
    name: "Mobil Röntgen Cihazı",
    category: "Görüntüleme",
    brandModel: "Siemens Mobilett",
    serialNo: "SN-1001",
    location: "Mobil tarama aracı 1",
    status: "calisir",
    nextCalibration: "2027-03-15",
  },
  {
    id: 2,
    name: "Portatif EKG",
    category: "Ölçüm",
    brandModel: "Welch Allyn CP50",
    serialNo: "SN-1042",
    location: "Mobil ekip A çantası",
    status: "calisir",
    nextCalibration: "2027-01-10",
  },
  {
    id: 3,
    name: "Odyometre ve Sessiz Kabin",
    category: "Ölçüm",
    brandModel: "Interacoustics AD229",
    serialNo: "SN-1077",
    location: "Mobil tarama aracı 1",
    status: "calisir",
    nextCalibration: "2026-12-28",
  },
  {
    id: 4,
    name: "Spirometre",
    category: "Ölçüm",
    brandModel: "Vitalograph Pneumotrac",
    serialNo: "SN-1090",
    location: "Mobil ekip B çantası",
    status: "kalibrasyon",
    nextCalibration: "2026-12-20",
  },
  {
    id: 5,
    name: "Kan Analiz Cihazı",
    category: "Laboratuvar",
    brandModel: "Mindray BC-2800",
    serialNo: "SN-1120",
    location: "Merkez laboratuvar",
    status: "bakimda",
    nextCalibration: "2027-02-01",
  },
  {
    id: 6,
    name: "Santrifüj",
    category: "Laboratuvar",
    brandModel: "Hettich Rotina",
    serialNo: "SN-1135",
    location: "Merkez laboratuvar",
    status: "calisir",
    nextCalibration: "2027-05-12",
  },
  {
    id: 7,
    name: "Mobil Tarama Aracı 1",
    category: "Mobil Araç",
    brandModel: "Ford Transit250",
    serialNo: "34-AB-001",
    location: "Merkez garaj",
    status: "calisir",
    nextCalibration: "2027-04-18",
  },
  {
    id: 8,
    name: "Mobil Tarama Aracı 2",
    category: "Mobil Araç",
    brandModel: "Mercedes Sprinter",
    serialNo: "34-AB-002",
    location: "Merkez garaj",
    status: "calisir",
    nextCalibration: "2027-06-20",
  },
  {
    id: 9,
    name: "Mobil Laboratuvar Aracı",
    category: "Mobil Araç",
    brandModel: "Fiat Ducato",
    serialNo: "34-LB-003",
    location: "Merkez laboratuvar",
    status: "bakimda",
    nextCalibration: "2027-02-14",
  },
  {
    id: 10,
    name: "Mobil Tarama Aracı 3",
    category: "Mobil Araç",
    brandModel: "Renault Master",
    serialNo: "34-AB-004",
    location: "Mobil ekip - 2 rotası",
    status: "calisir",
    nextCalibration: "2026-12-30",
  },
  {
    id: 11,
    name: "Taşınabilir Ultrason",
    category: "Görüntüleme",
    brandModel: "SonoSite SII",
    serialNo: "SN-1204",
    location: "Mobil ekip A çantası",
    status: "calisir",
    nextCalibration: "2027-02-10",
  },
];

export function loadEquipment(): Equipment[] {
  try {
    migrateStorageKey("osgbhub-equipment-v2", EQUIPMENT_STORAGE_KEY);
    migrateStorageKey("osgbhub-equipment-v1", EQUIPMENT_STORAGE_KEY);
    const raw = readStorage(EQUIPMENT_STORAGE_KEY);
    if (!raw) {
      return demoEquipment;
    }
    const parsed = JSON.parse(raw) as Equipment[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : demoEquipment;
  } catch {
    return demoEquipment;
  }
}

export function saveEquipment(items: Equipment[]) {
  writeStorage(EQUIPMENT_STORAGE_KEY, JSON.stringify(items));
}

export function daysUntilCalibration(item: Equipment) {
  const target = new Date(`${item.nextCalibration}T00:00:00`);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((target.getTime() - today.getTime()) / 86_400_000);
}

export function formatCalibrationDate(iso: string) {
  return formatDateTr(iso);
}

/** Bakım/kalibrasyon tamamlandığında bir sonraki kalibrasyon: bugünden 1 yıl sonrası. */
export function nextCalibrationAfterMaintenance(
  from: Date = new Date(),
): string {
  const next = new Date(
    from.getFullYear() + 1,
    from.getMonth(),
    from.getDate(),
  );
  const month = String(next.getMonth() + 1).padStart(2, "0");
  const day = String(next.getDate()).padStart(2, "0");
  return `${next.getFullYear()}-${month}-${day}`;
}
