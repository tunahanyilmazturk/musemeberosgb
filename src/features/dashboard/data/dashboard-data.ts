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

import { loadOffers } from "@/features/offers/data/offers-data";
import { loadScreenings } from "@/features/screenings/data/screenings-data";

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
