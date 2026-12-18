import {
  loadCompanies,
  saveCompanies,
} from "@/features/companies/data/companies-data";
import type { CoverTemplate } from "@/features/offers/data/cover-templates-data";
import { formatDateTr, formatMoney } from "@/lib/format";
import { migrateStorageKey, readStorage, writeStorage } from "@/lib/storage";

export const SCREENINGS_STORAGE_KEY = "osgbhub-screenings-v2";

export type ScreeningStatus = "planlandi" | "devam" | "tamamlandi" | "iptal";

export type ScreeningType = "ise-giris" | "periyodik";

export const screeningTypeLabels: Record<ScreeningType, string> = {
  "ise-giris": "İşe Giriş",
  periyodik: "Periyodik Muayene",
};

export function buildScreeningTitle(
  companyName: string,
  type: ScreeningType,
  date?: string,
): string {
  const suffix =
    type === "ise-giris" ? "İşe Giriş Taraması" : "Periyodik Muayene";
  const base = companyName ? `${companyName} ${suffix}` : suffix;
  return date ? `${base} (${formatDateTr(date)})` : base;
}

export type ScreeningTestItem = {
  name: string;
  qty: number;
  price: number;
};

export type ScreeningScheduleSession = {
  date: string;
  time: string;
  endDate: string;
  endTime: string;
};

export type ScreeningDiscountType = "percent" | "amount";

export type ScreeningCondition = {
  id: string;
  text: string;
  enabled: boolean;
};

export type Screening = {
  offerId?: number;
  offerCode?: string;
  id: number;
  code?: string;
  companyId: number;
  companyName: string;
  title: string;
  type?: ScreeningType;
  tests?: string[];
  testItems?: ScreeningTestItem[];
  teamMembers?: string[];
  equipmentIds?: number[];
  equipmentNames?: string[];
  date: string;
  time: string;
  endDate?: string;
  endTime?: string;
  extraSessions?: ScreeningScheduleSession[];
  unitPrice?: number;
  vatRate?: number;
  discountRate?: number;
  discountType?: ScreeningDiscountType;
  discountAmount?: number;
  coverLetter?: string;
  conditions?: ScreeningCondition[];
  location: string;
  employeeCount: number;
  assignedTeam: string;
  durationMinutes: number;
  status: ScreeningStatus;
  notes: string;
};

export const screeningStatusMeta: Record<
  ScreeningStatus,
  { label: string; chipClass: string; dotClass: string }
> = {
  planlandi: {
    label: "Planlandı",
    chipClass:
      "bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300",
    dotClass: "bg-blue-600 dark:bg-blue-400",
  },
  devam: {
    label: "Devam Ediyor",
    chipClass:
      "bg-indigo-600/10 text-indigo-700 dark:bg-indigo-400/15 dark:text-indigo-300",
    dotClass: "bg-indigo-500 dark:bg-indigo-400",
  },
  tamamlandi: {
    label: "Tamamlandı",
    chipClass:
      "bg-emerald-600/10 text-emerald-800 dark:bg-emerald-400/15 dark:text-emerald-300",
    dotClass: "bg-emerald-600 dark:bg-emerald-400",
  },
  iptal: {
    label: "İptal Edildi",
    chipClass:
      "bg-red-600/10 text-red-700 dark:bg-red-400/15 dark:text-red-300",
    dotClass: "bg-red-500 dark:bg-red-400",
  },
};

export const demoScreenings: Screening[] = [
  {
    id: 1,
    companyId: 3,
    companyName: "Medica Hastanesi",
    title: "Yıllık periyodik kontrol",
    date: "2026-12-10",
    time: "09:00",
    location: "Ankara • Hastane kampüsü",
    employeeCount: 120,
    assignedTeam: "Mert Arslan",
    durationMinutes: 180,
    status: "tamamlandi",
    notes: "İlk grup tamamlandı.",
    type: "periyodik",
    tests: ["Albumin", "ALT", "AST", "Glukoz (Açlık)", "Hemoglobin"],
    teamMembers: ["Mert Arslan", "Selin Aksoy"],
    equipmentIds: [2, 4],
    equipmentNames: ["Portatif EKG", "Spirometre"],
  },
  {
    id: 2,
    companyId: 2,
    companyName: "Nova Lojistik Ltd.",
    title: "Genel sağlık taraması",
    date: "2026-12-08",
    time: "10:00",
    location: "Kocaeli • Depo sahası",
    employeeCount: 45,
    assignedTeam: "Elif Kaya",
    durationMinutes: 120,
    status: "tamamlandi",
    notes: "",
  },
  {
    id: 3,
    companyId: 8,
    companyName: "Liman Denizcilik Ltd.",
    title: "Genel sağlık taraması",
    date: "2026-12-14",
    time: "09:30",
    location: "İzmir • Liman sahası",
    employeeCount: 40,
    assignedTeam: "Zeynep Demir",
    durationMinutes: 150,
    status: "devam",
    notes: "Bugün devam ediyor.",
  },
  {
    id: 4,
    companyId: 1,
    companyName: "Atlas İnşaat A.Ş.",
    title: "İşe giriş sağlık taraması",
    date: "2026-12-16",
    time: "08:30",
    location: "İstanbul • Ana şantiye",
    employeeCount: 85,
    assignedTeam: "Elif Kaya",
    durationMinutes: 240,
    status: "planlandi",
    notes: "Gece vardiyası için erken başlangıç.",
    type: "ise-giris",
    tests: ["Albumin", "ALP", "ALT", "Amilaz", "AST", "BUN"],
    teamMembers: ["Elif Kaya", "Canan Yıldız"],
    equipmentIds: [1, 3],
    equipmentNames: ["Mobil Röntgen Cihazı", "Odyometre ve Sessiz Kabin"],
  },
  {
    id: 5,
    companyId: 5,
    companyName: "Kuzey Gıda A.Ş.",
    title: "Hijyen ve genel tarama",
    date: "2026-12-18",
    time: "11:00",
    location: "İzmir • Üretim tesisi",
    employeeCount: 60,
    assignedTeam: "Zeynep Demir",
    durationMinutes: 150,
    status: "planlandi",
    notes: "",
  },
  {
    id: 6,
    companyId: 13,
    companyName: "Tekno Makina Sanayi",
    title: "İşitme testi ağırlıklı tarama",
    date: "2026-12-20",
    time: "09:00",
    location: "Konya • Fabrika sahası",
    employeeCount: 90,
    assignedTeam: "Elif Kaya",
    durationMinutes: 200,
    status: "planlandi",
    notes: "Gürültülü hatlar öncelikli.",
  },
  {
    id: 7,
    companyId: 4,
    companyName: "Orion Tekstil Sanayi",
    title: "Genel sağlık taraması",
    date: "2026-12-05",
    time: "10:00",
    location: "Bursa • Fabrika sahası",
    employeeCount: 50,
    assignedTeam: "Mert Arslan",
    durationMinutes: 120,
    status: "iptal",
    notes: "Firma erteledi.",
  },
  {
    id: 8,
    companyId: 11,
    companyName: "Akdeniz Turizm Otelcilik",
    title: "Genel sağlık taraması",
    date: "2027-01-12",
    time: "09:00",
    location: "Antalya • Otel kampüsü",
    employeeCount: 150,
    assignedTeam: "Selin Aksoy",
    durationMinutes: 300,
    status: "planlandi",
    notes: "Sezon öncesi planlandı.",
  },
  {
    id: 9,
    companyId: 9,
    companyName: "NovaFarma İlaç",
    title: "İşe giriş sağlık taraması",
    date: "2027-01-08",
    time: "09:00",
    location: "İstanbul • Genel merkez",
    employeeCount: 60,
    assignedTeam: "Selin Aksoy",
    durationMinutes: 180,
    status: "planlandi",
    notes: "Teklif kabulüne bağlı ön planlama.",
  },
  {
    id: 10,
    companyId: 10,
    companyName: "Vertex Bilişim Ltd.",
    title: "Genel sağlık taraması",
    date: "2026-11-22",
    time: "10:00",
    location: "Eskişehir • Ofis kampüsü",
    employeeCount: 96,
    assignedTeam: "Kerem Soylu",
    durationMinutes: 240,
    status: "tamamlandi",
    notes: "Tüm çalışanlar tarandı.",
  },
];

function isoOf(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function hhmmOf(date: Date) {
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${hours}:${minutes}`;
}

function parseSchedule(date: string, time: string) {
  if (!date || !time) {
    return null;
  }
  const parsed = new Date(`${date}T${time}:00`);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function scheduleEnd(
  date: string,
  time: string,
  minutes: number,
): { endDate: string; endTime: string } {
  const start = parseSchedule(date, time);
  if (!start || !Number.isFinite(minutes)) {
    return { endDate: date, endTime: time };
  }
  const end = new Date(start.getTime() + Math.max(0, minutes) * 60_000);
  return { endDate: isoOf(end), endTime: hhmmOf(end) };
}

export function scheduleDurationMinutes(
  date: string,
  time: string,
  endDate: string,
  endTime: string,
): number {
  const start = parseSchedule(date, time);
  const end = parseSchedule(endDate, endTime);
  if (!start || !end) {
    return 0;
  }
  return Math.max(0, Math.round((end.getTime() - start.getTime()) / 60_000));
}

export function formatDurationMinutes(minutes: number): string {
  if (!Number.isFinite(minutes) || minutes <= 0) {
    return "—";
  }
  const totalHours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  const days = Math.floor(totalHours / 24);
  const hours = totalHours % 24;
  if (days > 0) {
    return `${days} gün${hours > 0 ? ` ${hours} sa` : ""}`;
  }
  if (totalHours === 0) {
    return `${rest} dk`;
  }
  return rest === 0 ? `${totalHours} sa` : `${totalHours} sa ${rest} dk`;
}

export function screeningEnd(
  screening: Pick<
    Screening,
    "date" | "time" | "endDate" | "endTime" | "durationMinutes"
  >,
): { endDate: string; endTime: string } {
  if (screening.endDate && screening.endTime) {
    return { endDate: screening.endDate, endTime: screening.endTime };
  }
  return scheduleEnd(screening.date, screening.time, screening.durationMinutes);
}

export function formatSessionRange(session: ScreeningScheduleSession): string {
  if (!session.date || !session.time) {
    return "—";
  }
  const endDate = session.endDate || session.date;
  const endTime = session.endTime || session.time;
  if (endDate === session.date) {
    return `${session.time} – ${endTime}`;
  }
  return `${formatScreeningDate(session.date)} ${session.time} – ${formatScreeningDate(endDate)} ${endTime}`;
}

export function sessionsDurationMinutes(
  sessions: ScreeningScheduleSession[],
): number {
  return sessions.reduce(
    (sum, session) =>
      sum +
      scheduleDurationMinutes(
        session.date,
        session.time,
        session.endDate || session.date,
        session.endTime || session.time,
      ),
    0,
  );
}

export function isScheduleSessionsValid(
  sessions: ScreeningScheduleSession[],
): boolean {
  if (sessions.length === 0) {
    return false;
  }
  const spans = sessions
    .map((session) => {
      const start = parseSchedule(session.date, session.time);
      const end = parseSchedule(
        session.endDate || session.date,
        session.endTime || session.time,
      );
      return start && end
        ? { start: start.getTime(), end: end.getTime() }
        : null;
    })
    .filter(
      (span): span is { start: number; end: number } =>
        span !== null && span.end > span.start,
    );
  if (spans.length !== sessions.length) {
    return false;
  }
  const sorted = [...spans].sort((a, b) => a.start - b.start);
  return sorted.every(
    (span, index) => index === 0 || span.start >= sorted[index - 1].end,
  );
}

export function scheduleSessionsOverlap(
  a: ScreeningScheduleSession[],
  b: ScreeningScheduleSession[],
): boolean {
  const spansOf = (sessions: ScreeningScheduleSession[]) =>
    sessions
      .map((session) => {
        const start = parseSchedule(session.date, session.time);
        const end = parseSchedule(
          session.endDate || session.date,
          session.endTime || session.time,
        );
        return start && end
          ? { start: start.getTime(), end: end.getTime() }
          : null;
      })
      .filter(
        (span): span is { start: number; end: number } =>
          span !== null && span.end > span.start,
      );
  const aSpans = spansOf(a);
  const bSpans = spansOf(b);
  return aSpans.some((x) =>
    bSpans.some((y) => x.start < y.end && y.start < x.end),
  );
}

export function allScreeningSessions(
  screening: Pick<
    Screening,
    "date" | "time" | "endDate" | "endTime" | "durationMinutes"
  > &
    Partial<Pick<Screening, "extraSessions">>,
): ScreeningScheduleSession[] {
  const end = screeningEnd(screening);
  const primary: ScreeningScheduleSession = {
    date: screening.date,
    time: screening.time,
    endDate: end.endDate,
    endTime: end.endTime,
  };
  const extras = (screening.extraSessions ?? [])
    .filter((session) => session.date && session.time)
    .map((session) => ({
      date: session.date,
      time: session.time,
      endDate: session.endDate || session.date,
      endTime: session.endTime || session.time,
    }));
  return [primary, ...extras].sort(
    (a, b) =>
      (parseSchedule(a.date, a.time)?.getTime() ?? 0) -
      (parseSchedule(b.date, b.time)?.getTime() ?? 0),
  );
}

export function formatTimeRange(
  date: string,
  time: string,
  endDate: string,
  endTime: string,
): string {
  if (!date || !time) {
    return "—";
  }
  const minutes = scheduleDurationMinutes(
    date,
    time,
    endDate || date,
    endTime || time,
  );
  if (minutes <= 0) {
    return `${time} • —`;
  }
  const sameDay = endDate === date || endDate === "";
  if (sameDay) {
    return `${time} – ${endTime} • ${formatDurationMinutes(minutes)}`;
  }
  return `${formatScreeningDate(date)} ${time} – ${formatScreeningDate(endDate)} ${endTime} • ${formatDurationMinutes(minutes)}`;
}

export function screeningScheduleLabel(
  screening: Pick<
    Screening,
    "date" | "time" | "endDate" | "endTime" | "durationMinutes"
  > &
    Partial<Pick<Screening, "extraSessions">>,
): {
  dateLabel: string;
  timeLabel: string;
  durationLabel: string;
  multiDay: boolean;
  endDate: string;
  endTime: string;
  sessionCount: number;
} {
  const sessions = allScreeningSessions(screening);
  const first = sessions[0];
  const lastByEnd = sessions.reduce((latest, session) => {
    const endMs =
      parseSchedule(session.endDate, session.endTime)?.getTime() ?? 0;
    const latestMs =
      parseSchedule(latest.endDate, latest.endTime)?.getTime() ?? 0;
    return endMs > latestMs ? session : latest;
  }, first);
  const minutes =
    sessionsDurationMinutes(sessions) || screening.durationMinutes;
  const multiDay = lastByEnd.endDate !== first.date;
  const single = sessions.length === 1;
  return {
    dateLabel: multiDay
      ? `${formatScreeningDate(first.date)} – ${formatScreeningDate(lastByEnd.endDate)}`
      : formatScreeningDate(first.date),
    timeLabel: single
      ? multiDay
        ? `${first.time} – ${formatScreeningDate(lastByEnd.endDate)} ${lastByEnd.endTime}`
        : `${first.time} – ${lastByEnd.endTime}`
      : sessions.map((session) => formatSessionRange(session)).join("  •  "),
    durationLabel: formatDurationMinutes(minutes),
    multiDay,
    endDate: lastByEnd.endDate,
    endTime: lastByEnd.endTime,
    sessionCount: sessions.length,
  };
}

export function syncScheduleEnd(
  startDate: string,
  startTime: string,
  endDate: string,
  endTime: string,
  fallbackMinutes: number,
): { endDate: string; endTime: string } | null {
  if (!startDate || !startTime) {
    return null;
  }
  if (!endDate || !endTime) {
    return scheduleEnd(startDate, startTime, Math.max(1, fallbackMinutes));
  }
  if (scheduleDurationMinutes(startDate, startTime, endDate, endTime) > 0) {
    return null;
  }
  return scheduleEnd(startDate, startTime, Math.max(1, fallbackMinutes));
}

function normalizeScreening(raw: Screening): Screening {
  const validType =
    raw.type && raw.type in screeningTypeLabels ? raw.type : undefined;
  const fallbackEnd = scheduleEnd(raw.date, raw.time, raw.durationMinutes);
  const candidateEndDate = raw.endDate || fallbackEnd.endDate;
  const candidateEndTime = raw.endTime || fallbackEnd.endTime;
  const rangeValid =
    scheduleDurationMinutes(
      raw.date,
      raw.time,
      candidateEndDate,
      candidateEndTime,
    ) > 0;
  const end = rangeValid
    ? { endDate: candidateEndDate, endTime: candidateEndTime }
    : fallbackEnd;
  const primaryDuration =
    scheduleDurationMinutes(raw.date, raw.time, end.endDate, end.endTime) ||
    raw.durationMinutes;
  const extraSessions = (raw.extraSessions ?? [])
    .filter((session) => session && session.date && session.time)
    .map((session) => {
      const fallback = scheduleEnd(
        session.date,
        session.time,
        primaryDuration || 240,
      );
      const cEndDate = session.endDate || fallback.endDate;
      const cEndTime = session.endTime || fallback.endTime;
      const valid =
        scheduleDurationMinutes(
          session.date,
          session.time,
          cEndDate,
          cEndTime,
        ) > 0;
      return {
        date: session.date,
        time: session.time,
        endDate: valid ? cEndDate : fallback.endDate,
        endTime: valid ? cEndTime : fallback.endTime,
      };
    })
    .sort(
      (a, b) =>
        (parseSchedule(a.date, a.time)?.getTime() ?? 0) -
        (parseSchedule(b.date, b.time)?.getTime() ?? 0),
    );
  const durationMinutes =
    primaryDuration + sessionsDurationMinutes(extraSessions) ||
    raw.durationMinutes;
  return {
    ...raw,
    type: validType,
    endDate: end.endDate,
    endTime: end.endTime,
    extraSessions: extraSessions.length > 0 ? extraSessions : undefined,
    durationMinutes,
  };
}

export const SCREENING_CODE_PREFIX = "TRM";

function screeningCodeYear(dateIso: string | undefined): string {
  const year = dateIso?.slice(0, 4);
  return year && /^\d{4}$/.test(year) ? year : String(new Date().getFullYear());
}

function parseScreeningCode(
  code: string | undefined,
): { year: string; seq: number } | null {
  if (!code) {
    return null;
  }
  const match = code.match(/^TRM-(\d{4})-(\d+)$/);
  return match ? { year: match[1], seq: Number(match[2]) } : null;
}

function formatScreeningCode(year: string, seq: number): string {
  return `${SCREENING_CODE_PREFIX}-${year}-${String(seq).padStart(3, "0")}`;
}

export function nextScreeningCode(
  screenings: Screening[],
  date?: string,
): string {
  const year = screeningCodeYear(date);
  let max = 0;
  screenings.forEach((screening) => {
    const parsed = parseScreeningCode(screening.code);
    if (parsed?.year === year) {
      max = Math.max(max, parsed.seq);
    }
  });
  return formatScreeningCode(year, max + 1);
}

export function withScreeningCodes(screenings: Screening[]): Screening[] {
  const counters = new Map<string, number>();
  screenings.forEach((screening) => {
    const parsed = parseScreeningCode(screening.code);
    if (parsed) {
      counters.set(
        parsed.year,
        Math.max(counters.get(parsed.year) ?? 0, parsed.seq),
      );
    }
  });

  const byDate = [...screenings].sort(
    (a, b) =>
      a.date.localeCompare(b.date) ||
      a.time.localeCompare(b.time) ||
      a.id - b.id,
  );
  const assigned = new Map<number, string>();
  byDate.forEach((screening) => {
    if (screening.code) {
      return;
    }
    const year = screeningCodeYear(screening.date);
    const seq = (counters.get(year) ?? 0) + 1;
    counters.set(year, seq);
    assigned.set(screening.id, formatScreeningCode(year, seq));
  });

  return screenings.map((screening) => {
    const code = assigned.get(screening.id);
    return code ? { ...screening, code } : screening;
  });
}

export function loadScreenings(): Screening[] {
  try {
    migrateStorageKey("osgbhub-screenings-v1", SCREENINGS_STORAGE_KEY);
    const raw = readStorage(SCREENINGS_STORAGE_KEY);
    if (!raw) {
      return withScreeningCodes(demoScreenings.map(normalizeScreening));
    }
    const parsed = JSON.parse(raw) as Screening[];
    const source =
      Array.isArray(parsed) && parsed.length > 0 ? parsed : demoScreenings;
    return withScreeningCodes(source.map(normalizeScreening));
  } catch {
    return withScreeningCodes(demoScreenings.map(normalizeScreening));
  }
}

export function saveScreenings(screenings: Screening[]) {
  writeStorage(SCREENINGS_STORAGE_KEY, JSON.stringify(screenings));
}

const monthNames = [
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
];

export function formatScreeningDate(iso: string) {
  const date = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(date.getTime())) {
    return iso;
  }
  return `${String(date.getDate()).padStart(2, "0")} ${monthNames[date.getMonth()]} ${date.getFullYear()}`;
}

export type ScreeningCostSummary = {
  testCount: number;
  totalQty: number;
  total: number;
  unitPrice: number;
};

export function screeningTestCosts(
  screening: Pick<Screening, "tests" | "testItems" | "employeeCount">,
): ScreeningCostSummary {
  const items = screening.testItems ?? [];
  const totalQty = items.reduce((sum, item) => sum + item.qty, 0);
  const total = items.reduce((sum, item) => sum + item.qty * item.price, 0);
  const testCount =
    items.length > 0 ? items.length : (screening.tests ?? []).length;
  const unitPrice =
    screening.employeeCount > 0
      ? Math.round((total / screening.employeeCount) * 100) / 100
      : total;
  return { testCount, totalQty, total, unitPrice };
}

export function screeningCountdown(
  dateIso: string,
  status: ScreeningStatus,
  today = new Date(),
): {
  tone: "done" | "cancelled" | "upcoming" | "today" | "overdue";
  label: string;
} | null {
  if (status === "tamamlandi") {
    return { tone: "done", label: "Tamamlandı" };
  }
  if (status === "iptal") {
    return { tone: "cancelled", label: "İptal edildi" };
  }
  const target = new Date(`${dateIso}T00:00:00`);
  if (Number.isNaN(target.getTime())) {
    return null;
  }
  const start = new Date(today);
  start.setHours(0, 0, 0, 0);
  const days = Math.round((target.getTime() - start.getTime()) / 86_400_000);
  if (days === 0) {
    return { tone: "today", label: "Bugün" };
  }
  if (days === 1) {
    return { tone: "upcoming", label: "Yarın" };
  }
  if (days > 1) {
    return { tone: "upcoming", label: `${days} gün kaldı` };
  }
  return { tone: "overdue", label: `${Math.abs(days)} gün gecikti` };
}

export function completeScreening(
  screenings: Screening[],
  screening: Screening,
): { screenings: Screening[]; companiesUpdated: boolean } {
  const nextScreenings = screenings.map((item) =>
    item.id === screening.id
      ? { ...item, status: "tamamlandi" as const }
      : item,
  );

  const companies = loadCompanies();
  const company =
    companies.find((item) => item.id === screening.companyId) ??
    companies.find((item) => item.name === screening.companyName);
  if (!company) {
    return { screenings: nextScreenings, companiesUpdated: false };
  }

  const today = new Date();
  const lastScreening = `${String(today.getDate()).padStart(2, "0")} ${monthNames[today.getMonth()]} ${today.getFullYear()}`;
  const nextCompanies = companies.map((item) =>
    item.id === company.id
      ? {
          ...item,
          screenedEmployees: Math.min(
            item.employeeCount,
            item.screenedEmployees + screening.employeeCount,
          ),
          screeningCount: item.screeningCount + 1,
          lastScreening,
        }
      : item,
  );
  saveCompanies(nextCompanies);
  return { screenings: nextScreenings, companiesUpdated: true };
}

export function screeningPricingTotals(input: {
  employeeCount: number;
  unitPrice: number;
  vatRate: number;
  discountRate?: number;
  discountType?: ScreeningDiscountType;
  discountAmount?: number;
}) {
  const subtotal = input.employeeCount * input.unitPrice;
  const discountAmount =
    input.discountType === "amount"
      ? Math.min(subtotal, Math.max(0, Math.round(input.discountAmount ?? 0)))
      : Math.round(subtotal * ((input.discountRate ?? 0) / 100));
  const netSubtotal = subtotal - discountAmount;
  const vatAmount = Math.round(netSubtotal * (input.vatRate / 100));
  return {
    subtotal,
    discountAmount,
    netSubtotal,
    vatAmount,
    grandTotal: netSubtotal + vatAmount,
  };
}

export function enabledScreeningConditions(screening: {
  conditions?: ScreeningCondition[];
}): ScreeningCondition[] {
  return (screening.conditions ?? []).filter(
    (condition) => condition.enabled && condition.text.trim(),
  );
}

export type ScreeningConditionContext = {
  companyName: string;
  screeningType: ScreeningType;
  employeeCount: number;
  tests: string[];
  packageName: string;
  date: string;
  scheduleLabel: string;
  location: string;
  teamCount: number;
  equipmentCount: number;
  paymentDays: string;
  unitPrice: number;
  vatRate: number;
  subtotal: number;
  grandTotal: number;
  discountText?: string;
  currency: string;
};

export function buildScreeningConditions(
  ctx: ScreeningConditionContext,
): ScreeningCondition[] {
  const company = ctx.companyName.trim() || "İlgili firma";
  const typePhrase =
    ctx.screeningType === "ise-giris"
      ? "İşe Giriş Muayenesi"
      : "Periyodik Muayene";
  const employeeText =
    ctx.employeeCount > 0
      ? `${ctx.employeeCount.toLocaleString("tr-TR")} çalışan`
      : "çalışanlar";
  const scopeText =
    ctx.tests.length > 0
      ? ctx.tests.length <= 3
        ? ctx.tests.join(", ")
        : `${ctx.tests.slice(0, 3).join(", ")} ve ${ctx.tests.length - 3} ek test`
      : ctx.packageName;
  const dateText = formatDateTr(ctx.date) || "belirtilecek tarih";
  const locationText = ctx.location.trim()
    ? `, ${ctx.location.trim()} konumunda`
    : "";

  const conditions: ScreeningCondition[] = [
    {
      id: "kapsam",
      enabled: true,
      text: `Bu tarama planı, ${company} bünyesinde ${employeeText} için ${typePhrase} kapsamında ${scopeText} hizmetlerini kapsar.`,
    },
    {
      id: "program",
      enabled: true,
      text: `Tarama ${dateText} tarihinde ${ctx.scheduleLabel} saatleri arasında${locationText} gerçekleştirilecektir; vardiya düzeni plana göre uygulanır.`,
    },
    {
      id: "odeme",
      enabled: true,
      text: `Ödeme koşulları ${ctx.paymentDays} gün vadeli olup fatura, hizmetin tamamlanmasının ardından düzenlenir.`,
    },
    {
      id: "fiyat",
      enabled: true,
      text:
        ctx.unitPrice > 0
          ? `Birim fiyat ${formatMoney(ctx.unitPrice, ctx.currency)} olup KDV (%${ctx.vatRate}) hariçtir; ara toplam ${formatMoney(ctx.subtotal, ctx.currency)}, KDV dahil genel toplam ${formatMoney(ctx.grandTotal, ctx.currency)} olarak hesaplanmıştır.`
          : `Birim fiyat, seçilen test ve hizmetlere göre hesaplanır; KDV oranı %${ctx.vatRate} olarak uygulanır.`,
    },
  ];

  if (ctx.discountText) {
    conditions.push({
      id: "indirim",
      enabled: true,
      text: `Tarama tutarına ${ctx.discountText} indirim uygulanmış olup fiyatlar indirimli tutarlar üzerinden hesaplanmıştır.`,
    });
  }

  if (ctx.teamCount > 0 || ctx.equipmentCount > 0) {
    conditions.push({
      id: "ekipman",
      enabled: true,
      text: `Tarama, ${ctx.teamCount} kişilik sağlık ekibi ve ${ctx.equipmentCount} cihaz/araç ile yürütülecektir; kullanılacak cihazların kalibrasyonları geçerlidir.`,
    });
  }

  conditions.push(
    {
      id: "erteleme",
      enabled: true,
      text: "Program değişiklikleri ve erteleme talepleri, tarama tarihinden en az 48 saat önce bildirilmelidir.",
    },
    {
      id: "gizlilik",
      enabled: true,
      text: "Çalışanlara ait kişisel sağlık verileri KVKK ve ilgili mevzuat kapsamında gizli tutulur; sonuçlar yalnızca gerekli kişilerle paylaşılır.",
    },
  );

  return conditions;
}

export type ScreeningCoverTemplate = CoverTemplate;

export const SCREENING_COVER_TEMPLATES_KEY =
  "osgbhub-screening-cover-templates-v1";

const screeningResmiBody = `Sayın {firma} Yönetimi,

{firma} bünyesinde gerçekleştirilecek {turUzun} taramasına ilişkin planımızı bilgilerinize sunarız.

{kapsam}

Taramamız {tarih} tarihinde başlayıp {gecerlilik} tarihine kadar sürecektir. Kapsam; {kisi} çalışan için {testSayisi} test/tetkik kaleminden oluşan {paket} içeriğini içermektedir. Kişi başı birim fiyatımız {birim} olup KDV dahil genel toplam {toplam} olarak hesaplanmıştır. Ödeme koşulları {odeme} gün vadedir.

Muayene ve test süreçleri, işyeri hekimlerimiz ve sağlık ekibimizce mevzuata uygun şekilde mobil sağlık tarama araçlarımızla tesisinizde gerçekleştirilecektir. Sonuçlar gizlilik esasına göre değerlendirilecek, toplu rapor işveren bilgisine sunulacaktır.

Planımızı değerlendirdiğiniz için teşekkür eder, çalışmalarınızda başarılar dileriz.

Saygılarımızla`;

const screeningKisaBody = `Sayın {firma} Yönetimi,

{firma} için hazırladığımız {tur} tarama planımız ektedir. {ozet} Taramamız {kisi} çalışanı kapsamakta olup {tarih} tarihinde başlayıp {gecerlilik} tarihine kadar sürecektir; KDV dahil genel toplam {toplam}’dır (birim fiyat {birim}).

Planımızın değerlendirilmesini rica eder, saygılar sunarız.`;

const screeningDetayliBody = `Sayın {firma} Yönetimi,

Bu ön yazı; {firma} bünyesinde gerçekleştirilecek {turUzun} taramasının kapsamını, fiyatlandırmasını ve uygulama esaslarını özetlemek amacıyla hazırlanmıştır.

{kapsam}

Tarama Kapsamı:
• Test içeriği: {testler}
• Kapsanan çalışan sayısı: {kisi}
• Test/tetkik kalemi: {testSayisi}
• Tarama başlangıç tarihi: {tarih}
• Tarama bitiş tarihi: {gecerlilik}
• Birim fiyat: {birim}
• KDV dahil genel toplam: {toplam}
• Uygulanan indirim: {indirim}
• Ödeme koşulları: {odeme} gün vade

Muayene ve test süreçleri, işyeri hekimlerimiz ve sağlık ekibimizce mevzuata uygun şekilde mobil sağlık tarama araçlarımızla tesisinizde gerçekleştirilecektir. Sonuçlar gizlilik esasına göre değerlendirilecek, toplu rapor işveren bilgisine sunulacaktır.

Planımızı değerlendirdiğiniz için teşekkür eder, çalışmalarınızda başarılar dileriz.

Saygılarımızla`;

export const defaultScreeningCoverTemplates: ScreeningCoverTemplate[] = [
  {
    id: "resmi",
    label: "Resmi",
    description: "Kurumsal ve detaylı standart metin",
    body: screeningResmiBody,
    builtin: true,
  },
  {
    id: "kisa",
    label: "Kısa ve Net",
    description: "Bir bakışta özetleyen kısa metin",
    body: screeningKisaBody,
    builtin: true,
  },
  {
    id: "detayli",
    label: "Detaylı",
    description: "Kapsam maddeleriyle ayrıntılı metin",
    body: screeningDetayliBody,
    builtin: true,
  },
];

function isScreeningCoverTemplate(
  value: unknown,
): value is ScreeningCoverTemplate {
  if (!value || typeof value !== "object") {
    return false;
  }
  const template = value as Partial<ScreeningCoverTemplate>;
  return (
    typeof template.id === "string" &&
    typeof template.label === "string" &&
    typeof template.body === "string"
  );
}

export function loadScreeningCoverTemplates(): ScreeningCoverTemplate[] {
  try {
    const raw = readStorage(SCREENING_COVER_TEMPLATES_KEY);
    if (!raw) {
      return defaultScreeningCoverTemplates.map((template) => ({
        ...template,
      }));
    }
    const parsed = JSON.parse(raw) as unknown[];
    if (Array.isArray(parsed)) {
      const templates = parsed.filter(isScreeningCoverTemplate);
      if (templates.length > 0) {
        return templates;
      }
    }
    return defaultScreeningCoverTemplates.map((template) => ({
      ...template,
    }));
  } catch {
    return defaultScreeningCoverTemplates.map((template) => ({ ...template }));
  }
}

export function saveScreeningCoverTemplates(
  templates: ScreeningCoverTemplate[],
) {
  writeStorage(SCREENING_COVER_TEMPLATES_KEY, JSON.stringify(templates));
}

export type ScreeningCoverContext = {
  companyName: string;
  screeningType: ScreeningType;
  employeeCount: number;
  packageName: string;
  tests: string[];
  date: string;
  endDate: string;
  paymentDays: string;
  currency?: string;
  unitPrice?: number;
  grandTotal?: number;
  discountText?: string;
};

export function renderScreeningCoverTemplate(
  body: string,
  ctx: ScreeningCoverContext,
): string {
  const typeLabel = screeningTypeLabels[ctx.screeningType];
  const isIseGiris = ctx.screeningType === "ise-giris";
  const typePhrase = isIseGiris ? "İşe Giriş Muayenesi" : "Periyodik Muayene";
  const employeeText =
    ctx.employeeCount > 0
      ? `${ctx.employeeCount.toLocaleString("tr-TR")} çalışanı`
      : "çalışanlarınızı";
  const testsText =
    ctx.tests.length > 0
      ? ctx.tests.length <= 4
        ? ctx.tests.join(", ")
        : `${ctx.tests.slice(0, 4).join(", ")} ve ${ctx.tests.length - 4} ek test`
      : ctx.packageName;
  const endText = ctx.endDate
    ? formatDateTr(ctx.endDate)
    : "belirtilecek tarihe kadar";
  const currency = ctx.currency ?? "TRY";

  const scopeText = isIseGiris
    ? "İşe giriş muayenelerinde; çalışanın işe uygunluğu, yapacağı işin gerektirdiği sağlık şartlarına uygunluğu ve yasal yükümlülüklere uygunluğu mevzuata göre değerlendirilir. Muayene; fizik muayene, gerekli laboratuvar ve görüntüleme tetkikleri ile işyeri hekimi değerlendirmesini kapsar. Uygunluk durumuna göre işe giriş sağlık raporu düzenlenir ve periyodik takip planı oluşturulur."
    : "Periyodik muayenelerde; çalışanların sağlık durumları, maruz kaldıkları riskler ve işin gerektirdiği takip aralıklarına göre düzenli aralıklarla izlenir. Her dönem bulgular önceki dönemlerle karşılaştırılarak değerlendirilir; gerekli görülen durumlarda ileri tetkik ve uzmana yönlendirme önerilir. Böylece olası sağlık risklerinin erken dönemde tespit edilmesi amaçlanır.";
  const summaryText = isIseGiris
    ? "İşe giriş sağlık raporu ve işe uygunluk değerlendirmesini kapsar."
    : "Düzenli sağlık gözetimi ve takip muayenelerini kapsar.";

  const values: Record<string, string> = {
    "{firma}": ctx.companyName,
    "{tur}": typeLabel,
    "{turUzun}": typePhrase,
    "{kapsam}": scopeText,
    "{ozet}": summaryText,
    "{calisan}": employeeText,
    "{kisi}":
      ctx.employeeCount > 0 ? ctx.employeeCount.toLocaleString("tr-TR") : "—",
    "{paket}": ctx.packageName,
    "{testler}": testsText,
    "{testSayisi}": ctx.tests.length.toLocaleString("tr-TR"),
    "{birim}":
      ctx.unitPrice && ctx.unitPrice > 0
        ? formatMoney(ctx.unitPrice, currency)
        : "—",
    "{toplam}":
      ctx.grandTotal && ctx.grandTotal > 0
        ? formatMoney(ctx.grandTotal, currency)
        : "—",
    "{indirim}": ctx.discountText ?? "Yok",
    "{tarih}": formatDateTr(ctx.date),
    "{gecerlilik}": endText,
    "{odeme}": ctx.paymentDays,
  };

  return Object.entries(values).reduce(
    (text, [token, value]) => text.split(token).join(value),
    body,
  );
}

export function isAssignedTo(
  screening: Pick<Screening, "assignedTeam" | "teamMembers">,
  name: string,
) {
  return (
    screening.assignedTeam === name || !!screening.teamMembers?.includes(name)
  );
}
