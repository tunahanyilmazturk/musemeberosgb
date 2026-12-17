import {
  Building2,
  CalendarDays,
  FileText,
  FlaskConical,
  LayoutDashboard,
  Settings,
  Stethoscope,
  TrendingUp,
  Users,
  Wrench,
  type LucideIcon,
} from "lucide-react";

import {
  coveragePercent,
  type Company,
} from "@/features/companies/data/companies-data";
import { loadOffers } from "@/features/offers/data/offers-data";
import { loadScreenings } from "@/features/screenings/data/screenings-data";
import { readStorage, writeStorage } from "@/lib/storage";

export type Section = {
  id: string;
  label: string;
  icon: LucideIcon;
  badge?: string;
};

export type Task = {
  id: number;
  done: boolean;
  title: string;
  meta: string;
  when: string;
};

export type ChartRangeKey = "7G" | "30G" | "12A";

export function getLiveSectionBadges(): Record<string, string> {
  const offersBadge = loadOffers().filter(
    (offer) => offer.status === "beklemede",
  ).length;
  const screeningsBadge = loadScreenings().filter(
    (screening) =>
      screening.status === "planlandi" || screening.status === "devam",
  ).length;
  return {
    ...(offersBadge > 0 ? { offers: String(offersBadge) } : {}),
    ...(screeningsBadge > 0 ? { screenings: String(screeningsBadge) } : {}),
  };
}

export const sections: Section[] = [
  { id: "overview", label: "Genel Bakış", icon: LayoutDashboard },
  { id: "companies", label: "Firmalar", icon: Building2 },
  { id: "offers", label: "Teklifler", icon: FileText },
  { id: "screenings", label: "Taramalar", icon: Stethoscope },
  { id: "calendar", label: "Takvim", icon: CalendarDays },
  { id: "team", label: "Ekip", icon: Users },
  { id: "tests", label: "Testler", icon: FlaskConical },
  { id: "equipment", label: "Ekipmanlar", icon: Wrench },
  { id: "statistics", label: "İstatistikler", icon: TrendingUp },
  { id: "settings", label: "Ayarlar", icon: Settings },
];

function isoDay(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function shiftDays(from: Date, days: number): Date {
  return new Date(from.getFullYear(), from.getMonth(), from.getDate() + days);
}

export type ActivitySeries = {
  labels: string[];
  values: number[];
  total: number;
  trendPercent: number | null;
};

export function buildActivitySeries(
  screenings: { date: string }[],
  range: ChartRangeKey,
  today: Date = new Date(),
): ActivitySeries {
  const countOn = (iso: string) =>
    screenings.filter((item) => item.date === iso).length;
  const countMonth = (year: number, month: number) =>
    screenings.filter((item) =>
      item.date.startsWith(`${year}-${String(month + 1).padStart(2, "0")}`),
    ).length;

  let labels: string[];
  let values: number[];
  let previousTotal: number;

  if (range === "7G") {
    labels = Array.from({ length: 7 }, (_, index) =>
      shiftDays(today, index - 6).toLocaleDateString("tr-TR", {
        weekday: "short",
      }),
    );
    values = Array.from({ length: 7 }, (_, index) =>
      countOn(isoDay(shiftDays(today, index - 6))),
    );
    previousTotal = Array.from({ length: 7 }, (_, index) =>
      countOn(isoDay(shiftDays(today, index - 13))),
    ).reduce((sum, value) => sum + value, 0);
  } else if (range === "30G") {
    labels = Array.from({ length: 5 }, (_, group) => {
      const date = shiftDays(today, group * 6 - 29);
      const raw = date.toLocaleDateString("tr-TR", {
        day: "numeric",
        month: "short",
      });
      return raw.replace(".", "");
    });
    values = Array.from({ length: 5 }, (_, group) =>
      Array.from({ length: 6 }, (_, day) =>
        countOn(isoDay(shiftDays(today, group * 6 - 29 + day))),
      ).reduce((sum, value) => sum + value, 0),
    );
    previousTotal = Array.from({ length: 30 }, (_, index) =>
      countOn(isoDay(shiftDays(today, index - 59))),
    ).reduce((sum, value) => sum + value, 0);
  } else {
    labels = Array.from({ length: 12 }, (_, index) => {
      const date = new Date(
        today.getFullYear(),
        today.getMonth() - (11 - index),
        1,
      );
      const raw = date.toLocaleDateString("tr-TR", { month: "short" });
      return raw.replace(".", "");
    });
    values = Array.from({ length: 12 }, (_, index) => {
      const date = new Date(
        today.getFullYear(),
        today.getMonth() - (11 - index),
        1,
      );
      return countMonth(date.getFullYear(), date.getMonth());
    });
    previousTotal = Array.from({ length: 12 }, (_, index) => {
      const date = new Date(
        today.getFullYear(),
        today.getMonth() - (23 - index),
        1,
      );
      return countMonth(date.getFullYear(), date.getMonth());
    }).reduce((sum, value) => sum + value, 0);
  }

  const total = values.reduce((sum, value) => sum + value, 0);
  return {
    labels: labels.map(
      (label) => label.charAt(0).toUpperCase() + label.slice(1),
    ),
    values,
    total,
    trendPercent:
      previousTotal > 0
        ? Math.round(((total - previousTotal) / previousTotal) * 100)
        : null,
  };
}

export type RiskBucket = {
  label: string;
  count: number;
  percent: number;
};

export function buildRiskDistribution(
  companies: Pick<Company, "employeeCount" | "screenedEmployees">[],
): RiskBucket[] {
  const labels = ["Düşük", "Orta", "Yüksek", "Kritik"];
  const counts = [0, 0, 0, 0];
  companies.forEach((company) => {
    const risk = 100 - coveragePercent(company);
    const index = risk < 25 ? 0 : risk < 50 ? 1 : risk < 75 ? 2 : 3;
    counts[index] += 1;
  });
  const total = companies.length;
  return labels.map((label, index) => ({
    label,
    count: counts[index],
    percent: total > 0 ? Math.round((counts[index] / total) * 100) : 0,
  }));
}

export const chartData: Record<
  ChartRangeKey,
  { values: number[]; labels: string[] }
> = {
  "7G": {
    values: [42, 58, 49, 72, 65, 88, 76],
    labels: ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"],
  },
  "30G": {
    values: [38, 55, 42, 68, 52, 80, 64, 92, 74, 100, 84, 96, 88, 79],
    labels: [
      "1",
      "3",
      "5",
      "7",
      "9",
      "11",
      "13",
      "15",
      "17",
      "19",
      "21",
      "23",
      "25",
      "27",
    ],
  },
  "12A": {
    values: [45, 60, 52, 70, 58, 82, 66, 90, 75, 98, 86, 94],
    labels: [
      "Oca",
      "Şub",
      "Mar",
      "Nis",
      "May",
      "Haz",
      "Tem",
      "Ağu",
      "Eyl",
      "Eki",
      "Kas",
      "Ara",
    ],
  },
};

export const team = [
  {
    initials: "EK",
    name: "Elif Kaya",
    role: "İş Güvenliği Uzmanı",
    status: "Çevrimiçi",
    online: true,
    avatarClass: "bg-blue-600",
  },
  {
    initials: "MA",
    name: "Mert Arslan",
    role: "İşyeri Hekimi",
    status: "Sahada",
    online: true,
    avatarClass: "bg-indigo-600",
  },
  {
    initials: "ZD",
    name: "Zeynep Demir",
    role: "Diğer Sağlık Personeli",
    status: "Toplantıda",
    online: false,
    avatarClass: "bg-neutral-600",
  },
  {
    initials: "KS",
    name: "Kerem Soylu",
    role: "İSG Katibi",
    status: "Çevrimiçi",
    online: true,
    avatarClass: "bg-blue-500",
  },
];

export const riskLegend = [
  { label: "Düşük", value: "%58", dotClass: "bg-blue-600" },
  { label: "Orta", value: "%27", dotClass: "bg-indigo-400" },
  { label: "Yüksek", value: "%10", dotClass: "bg-neutral-400" },
  {
    label: "Kritik",
    value: "%5",
    dotClass: "bg-neutral-700 dark:bg-neutral-600",
  },
];

export const initialTasks: Task[] = [
  {
    id: 1,
    done: true,
    title: "Liman sağlık taraması (devam)",
    meta: "İzmir • Liman sahası • 09:30",
    when: "Bugün",
  },
  {
    id: 2,
    done: false,
    title: "Atlas işe giriş taraması hazırlığı",
    meta: "İstanbul • Ana şantiye • 08:30",
    when: "Yarın",
  },
  {
    id: 3,
    done: false,
    title: "NovaFarma teklif takibi",
    meta: "Teklif • 340 kişi",
    when: "Bu hafta",
  },
];

export const extraTaskTitles = [
  "Yeni saha denetimi",
  "Yangın tatbikatı hazırlığı",
  "KKD teslim tutanağı",
  "Periyodik ölçüm planı",
];

export const DASHBOARD_TASKS_STORAGE_KEY = "osgbhub-dashboard-tasks-v1";
export const DASHBOARD_TASKS_RESET_EVENT = "osgbhub:dashboard-tasks-reset";

function isTask(value: unknown): value is Task {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const task = value as Partial<Task>;
  return (
    Number.isInteger(task.id) &&
    typeof task.done === "boolean" &&
    typeof task.title === "string" &&
    typeof task.meta === "string" &&
    typeof task.when === "string"
  );
}

export function loadTasks(): Task[] {
  const raw = readStorage(DASHBOARD_TASKS_STORAGE_KEY);
  if (!raw) {
    return initialTasks;
  }
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.every(isTask)
      ? parsed
      : initialTasks;
  } catch {
    return initialTasks;
  }
}

export function saveTasks(tasks: Task[]) {
  writeStorage(DASHBOARD_TASKS_STORAGE_KEY, JSON.stringify(tasks));
}

export const DASHBOARD_LAYOUT_STORAGE_KEY = "osgbhub-dashboard-layout-v1";

export type DashboardSectionId = "kpis" | "charts" | "tasks";

export const defaultDashboardSectionOrder: DashboardSectionId[] = [
  "kpis",
  "charts",
  "tasks",
];

export function loadDashboardSectionOrder(): DashboardSectionId[] {
  const raw = readStorage(DASHBOARD_LAYOUT_STORAGE_KEY);
  if (!raw) {
    return defaultDashboardSectionOrder;
  }
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return defaultDashboardSectionOrder;
    }
    const valid = parsed.filter(
      (value): value is DashboardSectionId =>
        value === "kpis" || value === "charts" || value === "tasks",
    );
    const unique = [...new Set(valid)];
    return [
      ...unique,
      ...defaultDashboardSectionOrder.filter((id) => !unique.includes(id)),
    ];
  } catch {
    return defaultDashboardSectionOrder;
  }
}

export function saveDashboardSectionOrder(order: DashboardSectionId[]) {
  writeStorage(DASHBOARD_LAYOUT_STORAGE_KEY, JSON.stringify(order));
}
