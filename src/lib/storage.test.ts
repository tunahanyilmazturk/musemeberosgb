import { afterEach, describe, expect, it, vi } from "vitest";

import { loadCompanies } from "@/features/companies/data/companies-data";
import { loadCoverTemplates } from "@/features/offers/data/cover-templates-data";
import { loadOffers } from "@/features/offers/data/offers-data";
import {
  migrateStorageKey,
  readStorage,
  removeStorage,
  writeStorage,
} from "@/lib/storage";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("migrateStorageKey", () => {
  it("eski anahtarı yeni anahtara kopyalar", () => {
    localStorage.setItem("legacy-key", "value");
    migrateStorageKey("legacy-key", "new-key");
    expect(localStorage.getItem("new-key")).toBe("value");
  });

  it("yeni anahtar doluysa üzerine yazmaz", () => {
    localStorage.setItem("legacy-key", "old");
    localStorage.setItem("new-key", "current");
    migrateStorageKey("legacy-key", "new-key");
    expect(localStorage.getItem("new-key")).toBe("current");
  });

  it("eski anahtar yoksa bir şey yapmaz", () => {
    migrateStorageKey("missing-key", "new-key");
    expect(localStorage.getItem("new-key")).toBeNull();
  });

  it("depolama hata verirse sessizce döner", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    expect(() => migrateStorageKey("a", "b")).not.toThrow();
  });
});

describe("readStorage / writeStorage / removeStorage", () => {
  it("yazar, okur ve siler", () => {
    writeStorage("k", "v");
    expect(readStorage("k")).toBe("v");
    removeStorage("k");
    expect(readStorage("k")).toBeNull();
  });

  it("depolama hata verirse güvenli fallback döner", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    vi.spyOn(Storage.prototype, "removeItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    expect(readStorage("k")).toBeNull();
    expect(() => writeStorage("k", "v")).not.toThrow();
    expect(() => removeStorage("k")).not.toThrow();
  });
});

describe("modül yükleyicileri eski anahtarları taşır", () => {
  it("firmalar v2 → v3", () => {
    localStorage.setItem(
      "osgbhub-companies-v2",
      JSON.stringify([
        {
          id: 1,
          name: "Eski Firma",
          sector: "Üretim",
          city: "Bursa",
          employeeCount: 50,
          contactName: "Ali",
          phone: "555",
          email: "a@b.c",
          status: "aktif",
        },
      ]),
    );
    const companies = loadCompanies();
    expect(companies[0]?.name).toBe("Eski Firma");
    expect(localStorage.getItem("osgbhub-companies-v3")).not.toBeNull();
  });

  it("teklifler v1 → v2", () => {
    localStorage.setItem("osgbhub-offers-v1", "[]");
    loadOffers();
    expect(localStorage.getItem("osgbhub-offers-v2")).toBe("[]");
  });

  it("önyazı şablonları v1 özel şablonlarını korur", () => {
    localStorage.setItem(
      "osgbhub-cover-templates-v1",
      JSON.stringify([
        {
          id: "custom-1",
          label: "Özel Şablon",
          description: "Deneme",
          body: "Merhaba {{firma}}",
          builtin: false,
        },
      ]),
    );
    const templates = loadCoverTemplates();
    expect(templates.some((template) => template.id === "custom-1")).toBe(true);
  });
});
