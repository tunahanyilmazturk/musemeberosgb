import { describe, expect, it } from "vitest";

import {
  allMemberPermissionIds,
  findMemberByUsername,
  isTeamUsernameTaken,
  memberPermissionPresets,
  memberPermissions,
  type TeamMember,
} from "@/features/team/data/team-data";

const members: TeamMember[] = [
  {
    id: 1,
    name: "Elif Kaya",
    role: "İş Güvenliği Uzmanı",
    phone: "",
    email: "",
    branch: "İstanbul",
    status: "aktif",
    username: "elif.kaya",
    password: "12345678",
  },
  {
    id: 2,
    name: "Mert Arslan",
    role: "İşyeri Hekimi",
    phone: "",
    email: "",
    branch: "Ankara",
    status: "aktif",
  },
];

describe("findMemberByUsername", () => {
  it("büyük/küçük harf ve boşluk duyarsız bulur", () => {
    expect(findMemberByUsername("  ELIF.KAYA ", members)?.id).toBe(1);
    expect(findMemberByUsername("elif.kaya", members)?.name).toBe("Elif Kaya");
  });

  it("kullanıcı adı olmayan üyeyi eşleştirmez", () => {
    expect(findMemberByUsername("mert", members)).toBeUndefined();
    expect(findMemberByUsername("", members)).toBeUndefined();
  });
});

describe("memberPermissions", () => {
  it("yetki tanımlı değilse tüm bölümleri döner", () => {
    expect(memberPermissions({ permissions: undefined })).toEqual(
      allMemberPermissionIds,
    );
    expect(memberPermissions({ permissions: [] })).toEqual(
      allMemberPermissionIds,
    );
  });

  it("kayıtlı alt kümeyi ve geçersiz kimlikleri eler", () => {
    expect(
      memberPermissions({
        permissions: ["overview", "screenings", "bilinmeyen-bolum"],
      }),
    ).toEqual(["overview", "screenings"]);
    expect(memberPermissions({ permissions: ["bilinmeyen-bolum"] })).toEqual(
      allMemberPermissionIds,
    );
  });

  it("hazır paketler geçerli bölüm kimlikleri içerir", () => {
    const full = memberPermissionPresets.find((p) => p.id === "full");
    expect(full?.sections).toEqual(allMemberPermissionIds);
    memberPermissionPresets.forEach((preset) => {
      expect(preset.sections.length).toBeGreaterThan(0);
      preset.sections.forEach((id) => {
        expect(allMemberPermissionIds).toContain(id);
      });
    });
  });
});

describe("isTeamUsernameTaken", () => {
  it("başka üyedeki kullanıcı adını dolu sayar", () => {
    expect(isTeamUsernameTaken("elif.kaya", members)).toBe(true);
    expect(isTeamUsernameTaken("ELIF.KAYA", members)).toBe(true);
    expect(isTeamUsernameTaken("yeni.user", members)).toBe(false);
  });

  it("kendi kullanıcı adını düzenlemede dolu saymaz", () => {
    expect(isTeamUsernameTaken("elif.kaya", members, 1)).toBe(false);
    expect(isTeamUsernameTaken("elif.kaya", members, 2)).toBe(true);
  });
});
