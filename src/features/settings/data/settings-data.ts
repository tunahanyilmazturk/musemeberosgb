import cetkaLogoDataUrl from "@/assets/cetka-logo.png?inline";
import { DEMO_DISPLAY_NAME, DEMO_TITLE } from "@/features/auth/auth.constants";
import { readStorage, writeStorage } from "@/lib/storage";

export const PROFILE_STORAGE_KEY = "osgbhub-settings-profile";
export const ORGANIZATION_STORAGE_KEY = "osgbhub-settings-organization";
export const NOTIFICATIONS_STORAGE_KEY = "osgbhub-settings-notifications";
export const SECURITY_STORAGE_KEY = "osgbhub-settings-security";
export const COMPANIES_SETTINGS_KEY = "osgbhub-settings-companies";
export const OFFERS_SETTINGS_KEY = "osgbhub-settings-offers";
export const SCREENINGS_SETTINGS_KEY = "osgbhub-settings-screenings";
export const EQUIPMENT_SETTINGS_KEY = "osgbhub-settings-equipment";
export const APPEARANCE_STORAGE_KEY = "osgbhub-settings-appearance";

export type ProfileSettings = {
  displayName: string;
  email: string;
  phone: string;
  title: string;
  branch: string;
  bio: string;
};

export type OrganizationSettings = {
  company: string;
  sector: string;
  taxNo: string;
  taxOffice: string;
  yetkiNo: string;
  address: string;
  phone: string;
  email: string;
  website: string;
  authorizedName: string;
  authorizedTitle: string;
  logo?: string;
};

export type NotificationSettings = {
  email: boolean;
  push: boolean;
  weeklyReport: boolean;
  inspectionReminders: boolean;
  riskAlerts: boolean;
  screenings: boolean;
  calibration: boolean;
  offers: boolean;
};

export type SecuritySettings = {
  twoFactor: boolean;
  loginAlerts: boolean;
  sessionDuration: string;
};

export type ThemeMode = "light" | "dark" | "system";
export type PageSizePreference = number | "auto";
export type FontSizePreference = "s" | "m" | "l" | "xl";
export type SidebarWidthPreference = "genis" | "dar";

export const accentPresets = [
  { id: "mavi", label: "Mavi", from: "#2563eb", to: "#4f46e5" },
  { id: "lacivert", label: "Lacivert", from: "#2556eb", to: "#4f46e5" },
  { id: "mor", label: "Mor", from: "#7c3aed", to: "#9333ea" },
  { id: "zumrut", label: "Zümrüt", from: "#0d9488", to: "#059669" },
  { id: "gunes", label: "Güneş", from: "#ea580c", to: "#d97706" },
  { id: "gul", label: "Gül", from: "#e11d48", to: "#db2777" },
  { id: "turkuaz", label: "Turkuaz", from: "#0891b2", to: "#0d9488" },
  { id: "fusya", label: "Fuşya", from: "#c026d3", to: "#db2777" },
  { id: "kirmizi", label: "Kırmızı", from: "#dc2626", to: "#ea580c" },
  { id: "limon", label: "Limon", from: "#65a30d", to: "#16a34a" },
  { id: "kahve", label: "Kahve", from: "#8c522c", to: "#744e2e" },
] as const;

export type AccentColor = (typeof accentPresets)[number]["id"];

export type AppearanceSettings = {
  themeMode: ThemeMode;
  fontSize: FontSizePreference;
  reducedMotion: boolean;
  sidebarCollapsedDefault: boolean;
  sidebarWidth: SidebarWidthPreference;
  defaultPageSize: PageSizePreference;
  accent: AccentColor;
};

export const defaultAppearanceSettings: AppearanceSettings = {
  themeMode: "dark",
  fontSize: "m",
  reducedMotion: false,
  sidebarCollapsedDefault: false,
  sidebarWidth: "genis",
  defaultPageSize: "auto",
  accent: "mavi",
};

export const PAGE_SIZE_AUTO_DEFAULT_KEY = "osgbhub-page-size-auto-default-v1";

export function loadAppearanceSettings(): AppearanceSettings {
  const loaded = loadSettings(
    APPEARANCE_STORAGE_KEY,
    defaultAppearanceSettings,
  );

  // Eski varsayılan (6) kayıtlıysa bir kez "Otomatik"e taşı; sonrasında
  // kullanıcının açıkça seçtiği değer korunur.
  if (
    loaded.defaultPageSize === 6 &&
    !readStorage(PAGE_SIZE_AUTO_DEFAULT_KEY)
  ) {
    writeStorage(PAGE_SIZE_AUTO_DEFAULT_KEY, "1");
    return { ...loaded, defaultPageSize: "auto" };
  }

  return loaded;
}

export type CompaniesSettings = {
  defaultStatus: string;
  offerValidityDays: string;
  reminderDays: string;
  welcomeEmail: boolean;
  hidePassive: boolean;
  defaultView: string;
};

export const defaultProfile: ProfileSettings = {
  displayName: DEMO_DISPLAY_NAME,
  email: "demo@osgbhub.com",
  phone: "",
  title: DEMO_TITLE,
  branch: "Merkez Şube",
  bio: "",
};

export function loadProfileSettings(): ProfileSettings {
  const loaded = loadSettings(PROFILE_STORAGE_KEY, defaultProfile);
  // Eski demo varsayılanları ("Demo Kullanıcı" / "İSG Uzmanı") kayıtlıysa
  // yeni demo kimliğine taşı; kullanıcının kendisinin yazdıklarına dokunma.
  return {
    ...loaded,
    displayName:
      loaded.displayName?.trim() === "Demo Kullanıcı"
        ? DEMO_DISPLAY_NAME
        : loaded.displayName,
    title: loaded.title?.trim() === "İSG Uzmanı" ? DEMO_TITLE : loaded.title,
  };
}

export const defaultOrganization: OrganizationSettings = {
  company: "Çetka OSGB",
  sector: "",
  taxNo: "",
  taxOffice: "",
  yetkiNo: "",
  address: "Ömerağa, Cemil Karakadılar Cd. 18/A, 41310 İzmit/Kocaeli",
  phone: "0533 502 69 80",
  email: "",
  website: "https://cetkaosgb.com/",
  authorizedName: "",
  authorizedTitle: "",
  logo: cetkaLogoDataUrl,
};

export const defaultNotifications: NotificationSettings = {
  email: true,
  push: false,
  weeklyReport: true,
  inspectionReminders: true,
  riskAlerts: true,
  screenings: true,
  calibration: true,
  offers: true,
};

export function loadNotificationSettings(): NotificationSettings {
  return loadSettings(NOTIFICATIONS_STORAGE_KEY, defaultNotifications);
}

export const defaultSecurity: SecuritySettings = {
  twoFactor: false,
  loginAlerts: true,
  sessionDuration: "8sa",
};

export type OffersSettings = {
  transferNotes: string;
  currency: string;
  vatRate: string;
  paymentDays: string;
  pdfNotes?: string;
};

export type ScreeningsSettings = {
  defaultDuration: string;
  statsRange?: "6A" | "12A";
  dailyCapacity: string;
  autoAssignTeam: boolean;
};

export type EquipmentSettings = {
  calibrationReminderDays: string;
  maintenanceAlerts: boolean;
  sparePartAlerts: boolean;
};

export const defaultOffersSettings: OffersSettings = {
  transferNotes: "yes",
  currency: "TRY",
  vatRate: "20",
  paymentDays: "30",
  pdfNotes: "no",
};

export const defaultScreeningsSettings: ScreeningsSettings = {
  defaultDuration: "120",
  statsRange: "6A",
  dailyCapacity: "60",
  autoAssignTeam: false,
};

export const defaultEquipmentSettings: EquipmentSettings = {
  calibrationReminderDays: "30",
  maintenanceAlerts: true,
  sparePartAlerts: false,
};

export const defaultCompaniesSettings: CompaniesSettings = {
  defaultStatus: "teklif",
  offerValidityDays: "30",
  reminderDays: "7",
  welcomeEmail: false,
  hidePassive: false,
  defaultView: "list",
};

export function loadOrganizationSettings(): OrganizationSettings {
  const loaded = loadSettings(
    ORGANIZATION_STORAGE_KEY,
    defaultOrganization,
  ) as OrganizationSettings & {
    employeeCount?: string;
  };
  // Kaldırılan "personel sayısı" alanı eski kayıtlardan da temizlenir.
  delete loaded.employeeCount;

  // Eski demo varsayılanı ("Demo OSGB") kayıtlıysa Çetka OSGB bilgileriyle taşı;
  // kullanıcının doldurduğu diğer alanlara dokunma.
  if (loaded.company?.trim() !== "Demo OSGB") {
    return loaded;
  }

  return {
    ...loaded,
    company: defaultOrganization.company,
    address: loaded.address?.trim()
      ? loaded.address
      : defaultOrganization.address,
    phone: loaded.phone?.trim() ? loaded.phone : defaultOrganization.phone,
    website: loaded.website?.trim()
      ? loaded.website
      : defaultOrganization.website,
    logo: loaded.logo?.trim() ? loaded.logo : defaultOrganization.logo,
  };
}

export type OrganizationPdfInfo = {
  name: string;
  contactLine: string;
  taxLine: string;
  authorizedName: string;
  authorizedTitle: string;
  logo?: string;
};

export function organizationPdfInfo(
  settings: OrganizationSettings,
): OrganizationPdfInfo {
  const contactLine = [
    settings.address?.trim(),
    settings.phone?.trim(),
    settings.email?.trim(),
    settings.website?.trim(),
  ]
    .filter(Boolean)
    .join("  •  ");
  const taxLine = [
    settings.taxOffice?.trim()
      ? `Vergi Dairesi: ${settings.taxOffice.trim()}`
      : "",
    settings.taxNo?.trim() ? `VKN: ${settings.taxNo.trim()}` : "",
    settings.yetkiNo?.trim()
      ? `Yetki Belge No: ${settings.yetkiNo.trim()}`
      : "",
  ]
    .filter(Boolean)
    .join("  •  ");
  return {
    name: settings.company?.trim() || "osgbhub",
    contactLine,
    taxLine,
    authorizedName: settings.authorizedName?.trim() ?? "",
    authorizedTitle: settings.authorizedTitle?.trim() ?? "",
    logo: settings.logo?.trim() ? settings.logo : undefined,
  };
}

export function loadSettings<T extends object>(key: string, fallback: T): T {
  try {
    const raw = readStorage(key);
    if (!raw) {
      return fallback;
    }
    return { ...fallback, ...(JSON.parse(raw) as Partial<T>) };
  } catch {
    return fallback;
  }
}

export function saveSettings<T>(key: string, value: T) {
  writeStorage(key, JSON.stringify(value));
}
