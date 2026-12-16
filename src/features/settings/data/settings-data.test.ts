import { describe, expect, it } from "vitest";

import {
  defaultOrganization,
  loadOrganizationSettings,
  organizationPdfInfo,
  type OrganizationSettings,
} from "@/features/settings/data/settings-data";

const fullSettings: OrganizationSettings = {
  company: "Atlas İş Güvenliği Ltd.",
  sector: "İnşaat",
  taxNo: "1234567890",
  taxOffice: "Kadıköy",
  yetkiNo: "OSGB-2026-001",
  employeeCount: "120",
  address: "Caferağa Mah. No:1, Kadıköy",
  phone: "0216 000 00 00",
  email: "info@atlas.example",
  website: "www.atlas.example",
  authorizedName: "Dr. Ayşe Yılmaz",
  authorizedTitle: "İşyeri Hekimi",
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
    });
    expect(info.name).toBe("osgbhub");
    expect(info.contactLine).toBe("");
    expect(info.taxLine).toBe("");
  });

  it("yalnızca dolu iletişim alanlarını satıra yazar", () => {
    const info = organizationPdfInfo({
      ...defaultOrganization,
      company: "X Ltd.",
      phone: "0500 000 00 00",
    });
    expect(info.contactLine).toBe("0500 000 00 00");
  });
});

describe("loadOrganizationSettings", () => {
  it("kayıt yoksa varsayılanları döner", () => {
    const settings = loadOrganizationSettings();
    expect(settings.company).toBe(defaultOrganization.company);
    expect(settings.phone).toBe("");
    expect(settings.authorizedName).toBe("");
  });
});
