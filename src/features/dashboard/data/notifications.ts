import type { DetailSection } from "@/lib/detail-navigation";
import { formatDateTr } from "@/lib/format";
import { readStorage, writeStorage } from "@/lib/storage";

export type NotificationKind =
  | "overdue-screening"
  | "today-screening"
  | "calibration-overdue"
  | "calibration-soon"
  | "offer-expired"
  | "offer-waiting";

export type NotificationSeverity = "danger" | "warning" | "info";

export type NotificationItem = {
  key: string;
  kind: NotificationKind;
  category: "screenings" | "calibration" | "offers";
  severity: NotificationSeverity;
  title: string;
  subtitle: string;
  section: DetailSection;
  id: number;
  sortDate: string;
};

type ScreeningLike = {
  id: number;
  title: string;
  companyName: string;
  date: string;
  status: string;
};

type EquipmentLike = {
  id: number;
  name: string;
  nextCalibration: string;
};

type OfferLike = {
  id: number;
  title?: string;
  companyName: string;
  status: string;
  validUntil: string;
  offerDate?: string;
};

function daysBetween(fromIso: string, toIso: string): number {
  const from = new Date(`${fromIso}T00:00:00`);
  const to = new Date(`${toIso}T00:00:00`);
  if (Number.isNaN(from.getTime()) || Number.isNaN(to.getTime())) {
    return 0;
  }
  return Math.round((to.getTime() - from.getTime()) / 86_400_000);
}

const severityRank: Record<NotificationSeverity, number> = {
  danger: 0,
  warning: 1,
  info: 2,
};

export function buildNotifications(input: {
  screenings: ScreeningLike[];
  equipment: EquipmentLike[];
  offers: OfferLike[];
  today: string;
}): NotificationItem[] {
  const { screenings, equipment, offers, today } = input;
  const soonLimit = (() => {
    const date = new Date(`${today}T00:00:00`);
    if (Number.isNaN(date.getTime())) {
      return today;
    }
    date.setDate(date.getDate() + 30);
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${date.getFullYear()}-${month}-${day}`;
  })();

  const items: NotificationItem[] = [];

  screenings.forEach((screening) => {
    const isActive =
      screening.status === "planlandi" || screening.status === "devam";
    if (!isActive) {
      return;
    }
    if (screening.date < today) {
      items.push({
        key: `overdue-screening-${screening.id}-${screening.date}`,
        kind: "overdue-screening",
        category: "screenings",
        severity: "danger",
        title: screening.title,
        subtitle: `Gecikmiş tarama • ${screening.companyName} • ${formatDateTr(screening.date)}`,
        section: "screenings",
        id: screening.id,
        sortDate: screening.date,
      });
    } else if (screening.date === today) {
      items.push({
        key: `today-screening-${screening.id}-${screening.date}`,
        kind: "today-screening",
        category: "screenings",
        severity: "warning",
        title: screening.title,
        subtitle: `Bugün tarama var • ${screening.companyName} • ${formatDateTr(screening.date)}`,
        section: "screenings",
        id: screening.id,
        sortDate: screening.date,
      });
    }
  });

  equipment.forEach((item) => {
    if (!item.nextCalibration || item.nextCalibration > soonLimit) {
      return;
    }
    const overdue = item.nextCalibration < today;
    items.push({
      key: `calibration-${item.id}-${item.nextCalibration}`,
      kind: overdue ? "calibration-overdue" : "calibration-soon",
      category: "calibration",
      severity: overdue ? "danger" : "warning",
      title: item.name,
      subtitle: overdue
        ? `Kalibrasyon gecikmiş (${formatDateTr(item.nextCalibration)})`
        : `Kalibrasyon yaklaşıyor (${formatDateTr(item.nextCalibration)})`,
      section: "equipment",
      id: item.id,
      sortDate: item.nextCalibration,
    });
  });

  offers.forEach((offer) => {
    if (offer.status !== "beklemede") {
      return;
    }
    const title = offer.title?.trim() || `${offer.companyName} Teklifi`;
    if (offer.validUntil && offer.validUntil < today) {
      items.push({
        key: `offer-expired-${offer.id}-${offer.validUntil}`,
        kind: "offer-expired",
        category: "offers",
        severity: "danger",
        title,
        subtitle: `Süresi dolmuş bekleyen teklif • ${offer.companyName}`,
        section: "offers",
        id: offer.id,
        sortDate: offer.validUntil,
      });
      return;
    }
    if (offer.offerDate && daysBetween(offer.offerDate, today) >= 7) {
      items.push({
        key: `offer-waiting-${offer.id}`,
        kind: "offer-waiting",
        category: "offers",
        severity: "info",
        title,
        subtitle: `Onay bekliyor (${daysBetween(offer.offerDate, today)} gündür) • ${offer.companyName}`,
        section: "offers",
        id: offer.id,
        sortDate: offer.offerDate,
      });
    }
  });

  return items.sort(
    (a, b) =>
      severityRank[a.severity] - severityRank[b.severity] ||
      a.sortDate.localeCompare(b.sortDate) ||
      a.title.localeCompare(b.title, "tr-TR"),
  );
}

export const NOTIFICATIONS_STATE_KEY = "osgbhub-notifications-state-v1";

export type NotificationsState = {
  readKeys: string[];
  dismissedKeys: string[];
};

export function loadNotificationsState(): NotificationsState {
  try {
    const raw = readStorage(NOTIFICATIONS_STATE_KEY);
    if (!raw) {
      return { readKeys: [], dismissedKeys: [] };
    }
    const parsed = JSON.parse(raw) as Partial<NotificationsState>;
    return {
      readKeys: Array.isArray(parsed.readKeys)
        ? parsed.readKeys.filter((key) => typeof key === "string")
        : [],
      dismissedKeys: Array.isArray(parsed.dismissedKeys)
        ? parsed.dismissedKeys.filter((key) => typeof key === "string")
        : [],
    };
  } catch {
    return { readKeys: [], dismissedKeys: [] };
  }
}

export function saveNotificationsState(state: NotificationsState) {
  writeStorage(NOTIFICATIONS_STATE_KEY, JSON.stringify(state));
}
