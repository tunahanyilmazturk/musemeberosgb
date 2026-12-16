import { useMemo, useState } from "react";

import { KeyRound, Search, ShieldCheck, Users } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  companyAvatarGradients,
  companyInitials,
} from "@/features/companies/data/companies-data";
import { ToggleSwitch } from "@/features/settings/components/SettingsControls";
import {
  allMemberPermissionIds,
  loadTeam,
  memberPermissionPresets,
  memberPermissionSections,
  memberPermissions,
  saveTeam,
  type MemberPermissionSectionId,
  type TeamMember,
} from "@/features/team/data/team-data";
import { cn } from "@/lib/utils";

export function PermissionsSettings() {
  const [members, setMembers] = useState<TeamMember[]>(loadTeam);
  const [selectedId, setSelectedId] = useState<number | null>(
    members[0]?.id ?? null,
  );
  const [draft, setDraft] = useState<MemberPermissionSectionId[]>(() =>
    members[0] ? memberPermissions(members[0]) : [...allMemberPermissionIds],
  );
  const [search, setSearch] = useState("");
  const [error, setError] = useState<string | null>(null);

  const selectedMember =
    members.find((member) => member.id === selectedId) ?? members[0] ?? null;

  const query = search.trim().toLocaleLowerCase("tr-TR");
  const visibleMembers = useMemo(
    () =>
      members.filter(
        (member) =>
          query === "" ||
          `${member.name} ${member.role} ${member.branch} ${member.username ?? ""}`
            .toLocaleLowerCase("tr-TR")
            .includes(query),
      ),
    [members, query],
  );

  function selectMember(member: TeamMember) {
    setSelectedId(member.id);
    setDraft(memberPermissions(member));
    setError(null);
  }

  function toggleSection(id: MemberPermissionSectionId, enabled: boolean) {
    setError(null);
    setDraft((current) => {
      if (enabled) {
        return current.includes(id) ? current : [...current, id];
      }
      const next = current.filter((entry) => entry !== id);
      if (next.length === 0) {
        setError("Personelin en az bir bölüme erişimi olmalıdır.");
        return current;
      }
      return next;
    });
  }

  function applyPreset(sectionIds: MemberPermissionSectionId[]) {
    setError(null);
    setDraft(sectionIds);
  }

  function handleSave() {
    if (!selectedMember || draft.length === 0) {
      setError("Personelin en az bir bölüme erişimi olmalıdır.");
      return;
    }
    const next = members.map((member) =>
      member.id === selectedMember.id
        ? {
            ...member,
            permissions:
              draft.length === allMemberPermissionIds.length
                ? undefined
                : draft,
          }
        : member,
    );
    setMembers(next);
    saveTeam(next);
    toast.success("Yetkiler kaydedildi", {
      description: `${selectedMember.name} için bölüm yetkileri güncellendi.`,
    });
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="shrink-0">
        <h2 className="flex items-center gap-2 text-lg font-semibold">
          <ShieldCheck className="size-5 text-blue-700 dark:text-blue-300" />
          Yetki Yönetimi
        </h2>
        <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
          Ekip üyesini seçin ve hangi bölümleri görebileceğini belirleyin.
          Kısıtlanan bölümler menüden gizlenir.
        </p>
      </div>

      <div className="mt-4 grid min-h-0 flex-1 gap-3 lg:grid-cols-[300px_minmax(0,1fr)]">
        <section className="flex min-h-0 flex-col overflow-hidden rounded-2xl border border-neutral-200 dark:border-white/10">
          <div className="flex shrink-0 items-center gap-2 border-b border-neutral-200 bg-neutral-50/70 px-3.5 py-2.5 dark:border-white/10 dark:bg-white/[0.03]">
            <span className="flex size-7 items-center justify-center rounded-lg bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
              <Users className="size-4" />
            </span>
            <h3 className="text-sm font-semibold">Ekip Üyeleri</h3>
            <span className="ml-auto rounded-full bg-blue-600/10 px-2 py-0.5 text-[10px] font-bold text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
              {members.length} kişi
            </span>
          </div>

          <div className="shrink-0 border-b border-neutral-100 p-2.5 dark:border-white/5">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-neutral-400" />
              <Input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Personel ara..."
                aria-label="Personel ara"
                className="h-9 rounded-full pl-9 text-[13px]"
              />
            </div>
          </div>

          <div className="max-h-80 min-h-0 flex-1 divide-y divide-neutral-100 overflow-y-auto overscroll-contain dark:divide-white/5 lg:max-h-none">
            {visibleMembers.length > 0 ? (
              visibleMembers.map((member) => {
                const isSelected =
                  selectedMember !== null && member.id === selectedMember.id;
                return (
                  <button
                    key={member.id}
                    type="button"
                    onClick={() => selectMember(member)}
                    aria-pressed={isSelected}
                    className={cn(
                      "flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-600/40 dark:focus-visible:ring-blue-300/60",
                      isSelected
                        ? "bg-blue-600/[0.06] dark:bg-blue-400/[0.08]"
                        : "hover:bg-neutral-50 dark:hover:bg-white/5",
                    )}
                  >
                    <span
                      className={cn(
                        "flex size-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-[11px] font-bold text-white",
                        companyAvatarGradients[
                          member.id % companyAvatarGradients.length
                        ],
                      )}
                    >
                      {companyInitials(member.name)}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px] font-medium">
                        {member.name}
                      </span>
                      <span className="block truncate text-[11px] text-neutral-500 dark:text-neutral-400">
                        {member.role} • {member.branch}
                      </span>
                    </span>
                    {member.username ? (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-neutral-600/10 px-2 py-0.5 text-[10px] font-semibold text-neutral-600 dark:bg-white/10 dark:text-neutral-300">
                        <KeyRound className="size-3" />
                        {member.username}
                      </span>
                    ) : (
                      <span className="shrink-0 text-[10px] text-neutral-400 dark:text-neutral-500">
                        Giriş yok
                      </span>
                    )}
                  </button>
                );
              })
            ) : (
              <p className="px-4 py-8 text-center text-sm text-neutral-500 dark:text-neutral-400">
                Aramanıza uygun personel bulunamadı.
              </p>
            )}
          </div>
        </section>

        <section className="flex min-h-0 flex-col overflow-hidden rounded-2xl border border-neutral-200 dark:border-white/10">
          {selectedMember ? (
            <>
              <div className="flex shrink-0 flex-wrap items-center gap-2.5 border-b border-neutral-200 bg-neutral-50/70 px-4 py-3 dark:border-white/10 dark:bg-white/[0.03]">
                <span
                  className={cn(
                    "flex size-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-[11px] font-bold text-white",
                    companyAvatarGradients[
                      selectedMember.id % companyAvatarGradients.length
                    ],
                  )}
                >
                  {companyInitials(selectedMember.name)}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold">
                    {selectedMember.name}
                  </span>
                  <span className="block truncate text-[11px] text-neutral-500 dark:text-neutral-400">
                    {selectedMember.role} • {selectedMember.branch}
                    {selectedMember.username
                      ? ` • Giriş: ${selectedMember.username}`
                      : " • Giriş bilgisi yok (Ekip bölümünden tanımlanabilir)"}
                  </span>
                </span>
                <span className="rounded-full bg-blue-600/10 px-2 py-0.5 text-[10px] font-bold text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                  {draft.length} / {allMemberPermissionIds.length} bölüm
                </span>
              </div>

              <div className="shrink-0 border-b border-neutral-100 px-4 py-3 dark:border-white/5">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-neutral-400 dark:text-neutral-500">
                  Hazır Yetki Paketleri
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {memberPermissionPresets.map((preset) => {
                    const isActive =
                      draft.length === preset.sections.length &&
                      preset.sections.every((id) => draft.includes(id));
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => applyPreset(preset.sections)}
                        aria-pressed={isActive}
                        title={preset.description}
                        className={cn(
                          "rounded-full px-3 py-1.5 text-[11px] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:focus-visible:ring-blue-300/60",
                          isActive
                            ? "bg-blue-600 text-white shadow-md shadow-blue-600/25"
                            : "border border-neutral-300 bg-white text-neutral-600 hover:border-blue-600/40 hover:text-blue-700 dark:border-white/10 dark:bg-white/5 dark:text-neutral-300 dark:hover:text-blue-300",
                        )}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid min-h-0 flex-1 content-start gap-2 overflow-y-auto overscroll-contain p-3 sm:grid-cols-2">
                {memberPermissionSections.map((section) => {
                  const enabled = draft.includes(section.id);
                  return (
                    <div
                      key={section.id}
                      className={cn(
                        "flex items-center gap-3 rounded-xl border p-3 transition",
                        enabled
                          ? "border-blue-600/25 bg-blue-600/[0.04] dark:border-blue-400/25 dark:bg-blue-400/[0.06]"
                          : "border-neutral-200 dark:border-white/10",
                      )}
                    >
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[13px] font-semibold">
                          {section.label}
                        </span>
                        <span className="block truncate text-[11px] text-neutral-500 dark:text-neutral-400">
                          {section.description}
                        </span>
                      </span>
                      <ToggleSwitch
                        label={`${section.label} yetkisi`}
                        checked={enabled}
                        onChange={(checked) =>
                          toggleSection(section.id, checked)
                        }
                      />
                    </div>
                  );
                })}
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-2 border-t border-neutral-200 px-4 py-3 dark:border-white/10">
                {error ? (
                  <p className="text-xs font-medium text-red-600 dark:text-red-300">
                    {error}
                  </p>
                ) : (
                  <p className="text-[11px] text-neutral-400 dark:text-neutral-500">
                    Değişiklikler Kaydet ile uygulanır; kısıtlanan bölümler
                    menüden gizlenir.
                  </p>
                )}
                <Button
                  type="button"
                  onClick={handleSave}
                  className="ml-auto h-9 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-4 shadow-lg shadow-blue-600/25 hover:from-blue-500 hover:to-indigo-500"
                >
                  Yetkileri Kaydet
                </Button>
              </div>
            </>
          ) : (
            <div className="flex flex-1 items-center justify-center p-6 text-center text-sm text-neutral-500 dark:text-neutral-400">
              Yetki düzenlemek için soldan bir personel seçin.
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
