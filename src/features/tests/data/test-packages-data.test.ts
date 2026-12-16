import { describe, expect, it } from "vitest";

import {
  loadTestPackages,
  packageItemCount,
  packageTotalPrice,
  packageTotalQty,
  type TestPackage,
} from "@/features/tests/data/test-packages-data";

const samplePackage: TestPackage = {
  id: 99,
  name: "Örnek Panel",
  description: "Test paketi",
  items: [
    { testId: 1, name: "Albumin", qty: 2, price: 27 },
    { testId: 3, name: "ALT", qty: 1, price: 27 },
    { testId: 7, name: "CRP", qty: 3, price: 60.75 },
  ],
};

describe("test paket yardımcıları", () => {
  it("kalem sayısını, toplam adedi ve toplam fiyatı hesaplar", () => {
    expect(packageItemCount(samplePackage)).toBe(3);
    expect(packageTotalQty(samplePackage)).toBe(6);
    expect(packageTotalPrice(samplePackage)).toBe(263.25);
  });

  it("boş pakette sıfır döner", () => {
    const empty: TestPackage = {
      id: 100,
      name: "Boş",
      description: "",
      items: [],
    };
    expect(packageItemCount(empty)).toBe(0);
    expect(packageTotalQty(empty)).toBe(0);
    expect(packageTotalPrice(empty)).toBe(0);
  });

  it("kayıt yoksa demo paketlere döner", () => {
    const packages = loadTestPackages();
    expect(packages.length).toBeGreaterThan(0);
    expect(packages[0].items.length).toBeGreaterThan(0);
    expect(packageTotalPrice(packages[0])).toBeGreaterThan(0);
  });
});
