import { migrateStorageKey, readStorage, writeStorage } from "@/lib/storage";

export const TEAM_STORAGE_KEY = "osgbhub-team-v2";

export type TeamMemberStatus = "aktif" | "izinli" | "pasif";

export type TeamMember = {
  id: number;
  name: string;
  role: string;
  phone: string;
  email: string;
  branch: string;
  status: TeamMemberStatus;
  username?: string;
  password?: string;
  permissions?: string[];
};

export const memberPermissionSections = [
  {
    id: "overview",
    label: "Genel Bakış",
    description: "Panel karşılama ekranı ve özet göstergeler",
  },
  {
    id: "companies",
    label: "Firmalar",
    description: "Firma kayıtları ve detayları",
  },
  {
    id: "offers",
    label: "Teklifler",
    description: "Teklif oluşturma ve teklif detayları",
  },
  {
    id: "screenings",
    label: "Taramalar",
    description: "Tarama oluşturma ve detayları",
  },
  {
    id: "calendar",
    label: "Takvim",
    description: "Tarama takvimi ve yaklaşan planlar",
  },
  {
    id: "team",
    label: "Ekip",
    description: "Ekip üyeleri ve atamalar",
  },
  {
    id: "tests",
    label: "Testler",
    description: "Test kataloğu ve test paketleri",
  },
  {
    id: "equipment",
    label: "Ekipmanlar",
    description: "Cihaz envanteri ve kalibrasyon",
  },
  {
    id: "statistics",
    label: "İstatistikler",
    description: "Performans grafikleri ve raporlar",
  },
  {
    id: "settings",
    label: "Ayarlar",
    description: "Uygulama ve kurum ayarları",
  },
] as const;

export type MemberPermissionSectionId =
  (typeof memberPermissionSections)[number]["id"];

export const allMemberPermissionIds: MemberPermissionSectionId[] =
  memberPermissionSections.map((section) => section.id);

export const memberPermissionPresets: {
  id: string;
  label: string;
  description: string;
  sections: MemberPermissionSectionId[];
}[] = [
  {
    id: "full",
    label: "Tam Yetki",
    description: "Tüm bölümler",
    sections: [...allMemberPermissionIds],
  },
  {
    id: "saha",
    label: "Saha Personeli",
    description: "Tarama sahası odaklı",
    sections: ["overview", "screenings", "calendar", "team", "equipment"],
  },
  {
    id: "ofis",
    label: "Ofis Personeli",
    description: "Teklif ve firma süreçleri",
    sections: [
      "overview",
      "companies",
      "offers",
      "screenings",
      "calendar",
      "statistics",
    ],
  },
  {
    id: "minimum",
    label: "Minimum",
    description: "Yalnızca genel bakış ve taramalar",
    sections: ["overview", "screenings"],
  },
];

export function memberPermissions(
  member: Pick<TeamMember, "permissions">,
): MemberPermissionSectionId[] {
  if (!member.permissions || member.permissions.length === 0) {
    return [...allMemberPermissionIds];
  }
  const valid = member.permissions.filter(
    (id): id is MemberPermissionSectionId =>
      allMemberPermissionIds.includes(id as MemberPermissionSectionId),
  );
  return valid.length > 0 ? [...new Set(valid)] : [...allMemberPermissionIds];
}

export const teamRoles = [
  "İş Güvenliği Uzmanı",
  "İşyeri Hekimi",
  "Diğer Sağlık Personeli",
  "Hemşire",
  "Laboratuvar Teknisyeni",
  "İSG Katibi",
];

export const teamStatusMeta: Record<
  TeamMemberStatus,
  { label: string; chipClass: string; dotClass: string }
> = {
  aktif: {
    label: "Aktif",
    chipClass:
      "bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300",
    dotClass: "bg-blue-600 dark:bg-blue-400",
  },
  izinli: {
    label: "İzinli",
    chipClass:
      "bg-neutral-600/10 text-neutral-600 dark:bg-white/10 dark:text-neutral-300",
    dotClass: "bg-neutral-400 dark:bg-neutral-500",
  },
  pasif: {
    label: "Pasif",
    chipClass:
      "bg-red-600/10 text-red-700 dark:bg-red-400/15 dark:text-red-300",
    dotClass: "bg-red-500 dark:bg-red-400",
  },
};

export const demoTeam: TeamMember[] = [
  {
    id: 1,
    name: "Elif Kaya",
    role: "İş Güvenliği Uzmanı",
    phone: "0532 111 22 33",
    email: "elif.kaya@osgbhub.com",
    branch: "İstanbul",
    status: "aktif",
    username: "elif.kaya",
    password: "12345678",
  },
  {
    id: 2,
    name: "Mert Arslan",
    role: "İşyeri Hekimi",
    phone: "0533 222 33 44",
    email: "mert.arslan@osgbhub.com",
    branch: "Ankara",
    status: "aktif",
  },
  {
    id: 3,
    name: "Zeynep Demir",
    role: "Diğer Sağlık Personeli",
    phone: "0534 333 44 55",
    email: "zeynep.demir@osgbhub.com",
    branch: "İzmir",
    status: "aktif",
  },
  {
    id: 4,
    name: "Kerem Soylu",
    role: "İSG Katibi",
    phone: "0535 444 55 66",
    email: "kerem.soylu@osgbhub.com",
    branch: "İstanbul",
    status: "aktif",
  },
  {
    id: 5,
    name: "Selin Aksoy",
    role: "Hemşire",
    phone: "0536 555 66 77",
    email: "selin.aksoy@osgbhub.com",
    branch: "Antalya",
    status: "aktif",
  },
  {
    id: 6,
    name: "Burak Yılmaz",
    role: "Laboratuvar Teknisyeni",
    phone: "0537 666 77 88",
    email: "burak.yilmaz@osgbhub.com",
    branch: "Eskişehir",
    status: "izinli",
  },
  {
    id: 7,
    name: "Canan Yıldız",
    role: "Hemşire",
    phone: "0538 777 88 99",
    email: "canan.yildiz@osgbhub.com",
    branch: "İstanbul",
    status: "aktif",
  },
  {
    id: 8,
    name: "Emre Kaplan",
    role: "İş Güvenliği Uzmanı",
    phone: "0539 888 99 00",
    email: "emre.kaplan@osgbhub.com",
    branch: "İzmir",
    status: "aktif",
  },
];

export function loadTeam(): TeamMember[] {
  try {
    migrateStorageKey("osgbhub-team-v1", TEAM_STORAGE_KEY);
    const raw = readStorage(TEAM_STORAGE_KEY);
    if (!raw) {
      return demoTeam;
    }
    const parsed = JSON.parse(raw) as TeamMember[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : demoTeam;
  } catch {
    return demoTeam;
  }
}

export function saveTeam(members: TeamMember[]) {
  writeStorage(TEAM_STORAGE_KEY, JSON.stringify(members));
}

function normalizeUsername(username: string): string {
  return username.trim().toLowerCase();
}

export function findMemberByUsername(
  username: string,
  members: TeamMember[] = loadTeam(),
): TeamMember | undefined {
  const normalized = normalizeUsername(username);
  if (!normalized) {
    return undefined;
  }
  return members.find(
    (member) =>
      member.username !== undefined &&
      normalizeUsername(member.username) === normalized,
  );
}

export function isTeamUsernameTaken(
  username: string,
  members: TeamMember[] = loadTeam(),
  excludeId?: number,
): boolean {
  const found = findMemberByUsername(username, members);
  return found !== undefined && found.id !== excludeId;
}
