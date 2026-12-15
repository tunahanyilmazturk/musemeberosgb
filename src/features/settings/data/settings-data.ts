import { readStorage, writeStorage } from "@/lib/storage";

export const PROFILE_STORAGE_KEY = "osgbhub-settings-profile";
export const ORGANIZATION_STORAGE_KEY = "osgbhub-settings-organization";
export const NOTIFICATIONS_STORAGE_KEY = "osgbhub-settings-notifications";
export const SECURITY_STORAGE_KEY = "osgbhub-settings-security";
export const COMPANIES_SETTINGS_KEY = "osgbhub-settings-companies";
export const OFFERS_SETTINGS_KEY = "osgbhub-settings-offers";
export const SCREENINGS_SETTINGS_KEY = "osgbhub-settings-screenings";
export const EQUIPMENT_SETTINGS_KEY = "osgbhub-settings-equipment";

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
  employeeCount: string;
  address: string;
};

export type NotificationSettings = {
  email: boolean;
  push: boolean;
  weeklyReport: boolean;
  inspectionReminders: boolean;
  riskAlerts: boolean;
};

export type SecuritySettings = {
  twoFactor: boolean;
  loginAlerts: boolean;
  sessionDuration: string;
};

export type CompaniesSettings = {
  defaultStatus: string;
  offerValidityDays: string;
  reminderDays: string;
  welcomeEmail: boolean;
  hidePassive: boolean;
  defaultView: string;
};

export const defaultProfile: ProfileSettings = {
  displayName: "Demo Kullanıcı",
  email: "demo@osgbhub.com",
  phone: "",
  title: "İSG Uzmanı",
  branch: "Merkez Şube",
  bio: "",
};

export const defaultOrganization: OrganizationSettings = {
  company: "Demo İş Güvenliği Ltd.",
  sector: "İnşaat",
  taxNo: "",
  employeeCount: "248",
  address: "",
};

export const defaultNotifications: NotificationSettings = {
  email: true,
  push: false,
  weeklyReport: true,
  inspectionReminders: true,
  riskAlerts: true,
};

export const defaultSecurity: SecuritySettings = {
  twoFactor: false,
  loginAlerts: true,
  sessionDuration: "8sa",
};

export type OffersSettings = {
  currency: string;
  vatRate: string;
  paymentDays: string;
};

export type ScreeningsSettings = {
  defaultDuration: string;
  dailyCapacity: string;
  autoAssignTeam: boolean;
};

export type EquipmentSettings = {
  calibrationReminderDays: string;
  maintenanceAlerts: boolean;
  sparePartAlerts: boolean;
};

export const defaultOffersSettings: OffersSettings = {
  currency: "TRY",
  vatRate: "20",
  paymentDays: "30",
};

export const defaultScreeningsSettings: ScreeningsSettings = {
  defaultDuration: "120",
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
