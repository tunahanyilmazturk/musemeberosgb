import { afterEach, describe, expect, it } from "vitest";

import {
  COMPANY_SECTORS_STORAGE_KEY,
  loadCompanySectors,
  saveCompanySectors,
} from "@/features/companies/data/companies-data";
import {
  EQUIPMENT_CATEGORIES_STORAGE_KEY,
  loadEquipmentCategories,
  saveEquipmentCategories,
} from "@/features/equipment/data/equipment-data";
import {
  TEST_CATEGORIES_STORAGE_KEY,
  loadTestCategories,
  saveTestCategories,
} from "@/features/tests/data/tests-data";
import {
  APPEARANCE_STORAGE_KEY,
  ORGANIZATION_STORAGE_KEY,
  PAGE_SIZE_AUTO_DEFAULT_KEY,
  PROFILE_STORAGE_KEY,
  accentPresets,
  defaultAppearanceSettings,
  defaultOrganization,
  defaultProfile,
  loadAppearanceSettings,
  loadOrganizationSettings,
  loadProfileSettings,
  organizationPdfInfo,
  saveSettings,
  type OrganizationSettings,
} from "@/features/settings/data/settings-data";

afterEach(() => {
  window.localStorage.removeItem(COMPANY_SECTORS_STORAGE_KEY);
  window.localStorage.removeItem(EQUIPMENT_CATEGORIES_STORAGE_KEY);
  window.localStorage.removeItem(TEST_CATEGORIES_STORAGE_KEY);
  window.localStorage.removeItem(APPEARANCE_STORAGE_KEY);
  window.localStorage.removeItem(ORGANIZATION_STORAGE_KEY);
  window.localStorage.removeItem(PAGE_SIZE_AUTO_DEFAULT_KEY);
  window.localStorage.removeItem(PROFILE_STORAGE_KEY);
});

const fullSettings: OrganizationSettings = {
  company: "Atlas İş Güvenliği Ltd.",
  sector: "İnşaat",
  taxNo: "1234567890",
  taxOffice: "Kadıköy",
  yetkiNo: "OSGB-2026-001",
  address: "Caferağa Mah. No:1, Kadıköy",
  phone: "0216 000 00 00",
  email: "info@atlas.example",
  website: "www.atlas.example",
  authorizedName: "Dr. Ayşe Yılmaz",
  authorizedTitle: "İşyeri Hekimi",
  logo: "data:image/png;base64,abcd",
};

describe("organizationPdfInfo", () => {
  it("kurum adı, iletişim ve vergi satırlarını birleştirir", () => {
    const info = organizationPdfInfo(fullSettings);
    expect(info.name).toBe("Atlas İş Güvenliği Ltd.");
    expect(info.contactLine).toContain("Caferağa Mah. No:1, Kadıköy");
    expect(info.contactLine).toContain("0216 000 00 00");
    expect(info.contactLine).toContain("info@atlas.example");
    expect(info.taxLine).toBe(
      "Vergi Dairesi: Kadıköy  •  VKN: 1234567890  •  Yetki Belge No: OSGB-2026-001",
    );
    expect(info.authorizedName).toBe("Dr. Ayşe Yılmaz");
    expect(info.authorizedTitle).toBe("İşyeri Hekimi");
    expect(info.logo).toBe("data:image/png;base64,abcd");
  });

  it("boş alanları satırlardan düşürür", () => {
    const info = organizationPdfInfo({
      ...defaultOrganization,
      company: "",
      address: "",
      phone: "",
      email: "",
      website: "",
      taxOffice: "",
      taxNo: "",
      logo: "",
    });
    expect(info.name).toBe("osgbhub");
    expect(info.contactLine).toBe("");
    expect(info.taxLine).toBe("");
    expect(info.logo).toBeUndefined();
  });

  it("yalnızca dolu iletişim alanlarını satıra yazar", () => {
    const info = organizationPdfInfo({
      ...defaultOrganization,
      company: "X Ltd.",
      address: "",
      website: "",
      email: "",
      phone: "0500 000 00 00",
    });
    expect(info.contactLine).toBe("0500 000 00 00");
  });
});

describe("kategori listeleri", () => {
  it("kayıt yoksa varsayılanları döner", () => {
    expect(loadCompanySectors()).toContain("İnşaat");
    expect(loadEquipmentCategories()).toContain("Görüntüleme");
    expect(loadTestCategories()).toContain("Biyokimya");
  });

  it("kaydetme ve yeniden yükleme turu çalışır", () => {
    saveCompanySectors(["İnşaat", "Madencilik"]);
    expect(loadCompanySectors()).toEqual(["İnşaat", "Madencilik"]);

    saveEquipmentCategories(["Ölçüm", "Yeni Kategori"]);
    expect(loadEquipmentCategories()).toEqual(["Ölçüm", "Yeni Kategori"]);

    saveTestCategories(["Biyokimya", "Yeni Panel"]);
    expect(loadTestCategories()).toEqual(["Biyokimya", "Yeni Panel"]);
  });

  it("geçersiz kayıt varsa varsayılanlara döner", () => {
    window.localStorage.setItem(TEST_CATEGORIES_STORAGE_KEY, "bozuk-json");
    expect(loadTestCategories().length).toBeGreaterThan(0);
    window.localStorage.setItem(COMPANY_SECTORS_STORAGE_KEY, "[]");
    expect(loadCompanySectors().length).toBeGreaterThan(0);
  });
});

describe("loadAppearanceSettings", () => {
  it("kayıt yoksa varsayılan görünümü döner", () => {
    expect(loadAppearanceSettings()).toEqual(defaultAppearanceSettings);
  });

  it("kısmi kayıt varsayılanlarla birleşir", () => {
    saveSettings(APPEARANCE_STORAGE_KEY, { themeMode: "system" });
    const loaded = loadAppearanceSettings();
    expect(loaded.themeMode).toBe("system");
    expect(loaded.fontSize).toBe(defaultAppearanceSettings.fontSize);
    expect(loaded.reducedMotion).toBe(false);
    expect(loaded.sidebarWidth).toBe("genis");
    expect(loaded.defaultPageSize).toBe("auto");
    expect(loaded.accent).toBe("mavi");
  });

  it("eski varsayılan 6'yı bir kez Otomatik'e taşır, sonrası seçim korunur", () => {
    saveSettings(APPEARANCE_STORAGE_KEY, {
      ...defaultAppearanceSettings,
      defaultPageSize: 6,
    });
    expect(loadAppearanceSettings().defaultPageSize).toBe("auto");

    saveSettings(APPEARANCE_STORAGE_KEY, {
      ...defaultAppearanceSettings,
      defaultPageSize: 6,
    });
    expect(loadAppearanceSettings().defaultPageSize).toBe(6);
  });

  it("vurgu rengi hazır paketleri benzersiz kimlikler taşır", () => {
    const ids = accentPresets.map((preset) => preset.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toContain("mavi");
    expect(ids).toContain("turkuaz");
    expect(ids).toContain("fusya");
    expect(ids).toContain("kirmizi");
    expect(ids).toContain("limon");
    expect(ids).toContain("kahve");
    expect(ids.length).toBeGreaterThanOrEqual(11);
    accentPresets.forEach((preset) => {
      expect(preset.from).toMatch(/^#[0-9a-f]{6}$/);
      expect(preset.to).toMatch(/^#[0-9a-f]{6}$/);
    });
  });
});

describe("loadOrganizationSettings", () => {
  it("kayıt yoksa Çetka OSGB varsayılanlarını döner", () => {
    const settings = loadOrganizationSettings();
    expect(settings.company).toBe("Çetka OSGB");
    expect(settings.address).toContain("İzmit/Kocaeli");
    expect(settings.phone).toBe("0533 502 69 80");
    expect(settings.website).toBe("https://cetkaosgb.com/");
    expect(settings.logo).toMatch(/^data:image\/png;base64,/);
    expect(settings.authorizedName).toBe("");
  });

  it("eski Demo OSGB kaydını Çetka OSGB bilgileriyle taşır", () => {
    window.localStorage.setItem(
      ORGANIZATION_STORAGE_KEY,
      JSON.stringify({
        ...defaultOrganization,
        company: "Demo OSGB",
        address: "",
        phone: "",
        website: "",
        logo: "",
        taxNo: "1234567890",
      }),
    );

    const settings = loadOrganizationSettings();
    expect(settings.company).toBe("Çetka OSGB");
    expect(settings.address).toContain("İzmit/Kocaeli");
    expect(settings.phone).toBe("0533 502 69 80");
    expect(settings.website).toBe("https://cetkaosgb.com/");
    expect(settings.logo).toMatch(/^data:image\/png;base64,/);
    expect(settings.taxNo).toBe("1234567890");
  });
});

describe("loadProfileSettings", () => {
  it("kayıt yoksa Tunahan Yılmaztürk / Yönetici varsayılanlarını döner", () => {
    const settings = loadProfileSettings();
    expect(settings.displayName).toBe("Tunahan Yılmaztürk");
    expect(settings.title).toBe("Yönetici");
  });

  it("eski demo varsayılanlarını yeni demo kimliğine taşır", () => {
    window.localStorage.setItem(
      PROFILE_STORAGE_KEY,
      JSON.stringify({
        ...defaultProfile,
        displayName: "Demo Kullanıcı",
        title: "İSG Uzmanı",
        email: "ornek@firma.com",
      }),
    );

    const settings = loadProfileSettings();
    expect(settings.displayName).toBe("Tunahan Yılmaztürk");
    expect(settings.title).toBe("Yönetici");
    expect(settings.email).toBe("ornek@firma.com");
  });

  it("kullanıcının kendisinin yazdığı ad ve unvanı korur", () => {
    window.localStorage.setItem(
      PROFILE_STORAGE_KEY,
      JSON.stringify({
        ...defaultProfile,
        displayName: "Başka İsim",
        title: "Başka Unvan",
      }),
    );

    const settings = loadProfileSettings();
    expect(settings.displayName).toBe("Başka İsim");
    expect(settings.title).toBe("Başka Unvan");
  });
});
