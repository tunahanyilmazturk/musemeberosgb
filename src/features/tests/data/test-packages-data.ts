import { readStorage, writeStorage } from "@/lib/storage";

export const TEST_PACKAGES_STORAGE_KEY = "osgbhub-test-packages-v1";

export type TestPackageItem = {
  testId: number;
  name: string;
  qty: number;
  price: number;
};

export type TestPackage = {
  id: number;
  name: string;
  description: string;
  items: TestPackageItem[];
};

function demoItem(
  testId: number,
  name: string,
  price: number,
  qty = 1,
): TestPackageItem {
  return { testId, name, qty, price };
}

const temelBiyokimyaItems: TestPackageItem[] = [
  demoItem(3, "ALT", 27),
  demoItem(5, "AST", 27),
  demoItem(6, "BUN", 27),
  demoItem(16, "Kreatinin", 27),
  demoItem(11, "Glukoz (Açlık)", 27),
  demoItem(27, "Üre", 27),
  demoItem(25, "Total Kolesterol", 40.5),
  demoItem(12, "HDL Kolesterol", 40.5),
  demoItem(26, "Trigliserit", 40.5),
];

export const demoTestPackages: TestPackage[] = [
  {
    id: 1,
    name: "Temel Biyokimya Paneli",
    description:
      "Karaciğer ve böbrek fonksiyonları ile temel lipid profilini kapsayan başlangıç paneli.",
    items: temelBiyokimyaItems,
  },
  {
    id: 2,
    name: "Kapsamlı Periyodik Panel",
    description:
      "Periyodik muayeneler için geniş içerikli biyokimya ve elektrolit paneli.",
    items: [
      ...temelBiyokimyaItems,
      demoItem(10, "GGT", 27),
      demoItem(9, "eGFR", 27),
      demoItem(13, "Kalsiyum", 40.5),
      demoItem(23, "Sodyum", 40.5),
      demoItem(21, "Potasyum", 40.5),
      demoItem(28, "Ürik Asit", 54),
      demoItem(7, "CRP", 60.75),
      demoItem(8, "Demir", 60.75),
    ],
  },
];

function isTestPackageItem(value: unknown): value is TestPackageItem {
  if (!value || typeof value !== "object") {
    return false;
  }
  const item = value as Partial<TestPackageItem>;
  return (
    typeof item.testId === "number" &&
    typeof item.name === "string" &&
    typeof item.qty === "number" &&
    typeof item.price === "number"
  );
}

function isTestPackage(value: unknown): value is TestPackage {
  if (!value || typeof value !== "object") {
    return false;
  }
  const pkg = value as Partial<TestPackage>;
  return (
    typeof pkg.id === "number" &&
    typeof pkg.name === "string" &&
    Array.isArray(pkg.items) &&
    pkg.items.every(isTestPackageItem)
  );
}

export function loadTestPackages(): TestPackage[] {
  try {
    const raw = readStorage(TEST_PACKAGES_STORAGE_KEY);
    if (!raw) {
      return demoTestPackages.map((pkg) => ({ ...pkg }));
    }
    const parsed = JSON.parse(raw) as unknown[];
    if (Array.isArray(parsed)) {
      const packages = parsed.filter(isTestPackage);
      if (packages.length > 0) {
        return packages;
      }
    }
    return demoTestPackages.map((pkg) => ({ ...pkg }));
  } catch {
    return demoTestPackages.map((pkg) => ({ ...pkg }));
  }
}

export function saveTestPackages(packages: TestPackage[]) {
  writeStorage(TEST_PACKAGES_STORAGE_KEY, JSON.stringify(packages));
}

export function packageItemCount(pkg: TestPackage): number {
  return pkg.items.length;
}

export function packageTotalQty(pkg: TestPackage): number {
  return pkg.items.reduce((sum, item) => sum + item.qty, 0);
}

export function packageTotalPrice(pkg: TestPackage): number {
  return (
    Math.round(
      pkg.items.reduce((sum, item) => sum + item.qty * item.price, 0) * 100,
    ) / 100
  );
}
