export const BACKUP_APP_ID = "osgbhub";
export const BACKUP_FORMAT_VERSION = 1;

/**
 * Yedeğe dahil edilen localStorage anahtarları.
 * Yeni depolama anahtarı eklenince buraya da eklenmeli (bkz. AGENTS.md tablosu).
 */
export const BACKUP_STORAGE_KEYS = [
  "osgbhub-companies-v3",
  "osgbhub-company-sectors-v1",
  "osgbhub-equipment-v3",
  "osgbhub-equipment-categories-v1",
  "osgbhub-offers-v2",
  "osgbhub-cover-templates-v2",
  "osgbhub-screenings-v2",
  "osgbhub-screening-cover-templates-v1",
  "osgbhub-team-v2",
  "osgbhub-tests-v2",
  "osgbhub-test-packages-v1",
  "osgbhub-test-categories-v1",
  "osgbhub-settings-profile",
  "osgbhub-settings-organization",
  "osgbhub-settings-notifications",
  "osgbhub-settings-security",
  "osgbhub-settings-companies",
  "osgbhub-settings-offers",
  "osgbhub-settings-screenings",
  "osgbhub-settings-equipment",
  "osgbhub-settings-appearance",
  "osgbhub-theme",
  "osgbhub-notifications-state-v1",
  "osgbhub-dashboard-tasks-v1",
  "osgbhub-dashboard-layout-v1",
  "osgbhub-dashboard-chart",
  "osgbhub-calendar-view",
  "osgbhub-spreadsheet-v1",
  "osgbhub-statistics-view",
  "osgbhub-offers-view",
  "osgbhub-offers-view-mobile",
  "osgbhub-screenings-view",
  "osgbhub-screenings-view-mobile",
  "osgbhub-demo-user",
  "osgbhub-demo-password",
  "osgbhub-active-section",
  "osgbhub-page-size-auto-default-v1",
] as const;

export type BackupPayload = {
  app: typeof BACKUP_APP_ID;
  version: typeof BACKUP_FORMAT_VERSION;
  exportedAt: string;
  data: Record<string, string>;
};

type ReadStorageValue = (key: string) => string | null;

export function buildBackupPayload(
  read: ReadStorageValue,
  exportedAt: Date = new Date(),
): BackupPayload {
  const data: Record<string, string> = {};
  BACKUP_STORAGE_KEYS.forEach((key) => {
    const value = read(key);
    if (value !== null) {
      data[key] = value;
    }
  });
  return {
    app: BACKUP_APP_ID,
    version: BACKUP_FORMAT_VERSION,
    exportedAt: exportedAt.toISOString(),
    data,
  };
}

export function parseBackupPayload(
  text: string,
): Record<string, string> | null {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text) as unknown;
  } catch {
    return null;
  }
  if (!parsed || typeof parsed !== "object") {
    return null;
  }
  const payload = parsed as Partial<BackupPayload>;
  if (
    payload.app !== BACKUP_APP_ID ||
    payload.version !== BACKUP_FORMAT_VERSION ||
    !payload.data ||
    typeof payload.data !== "object" ||
    Array.isArray(payload.data)
  ) {
    return null;
  }

  const allowed = new Set<string>(BACKUP_STORAGE_KEYS);
  const data: Record<string, string> = {};
  Object.entries(payload.data).forEach(([key, value]) => {
    if (allowed.has(key) && typeof value === "string") {
      data[key] = value;
    }
  });
  return Object.keys(data).length > 0 ? data : null;
}
