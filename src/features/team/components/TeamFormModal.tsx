import photo from "@/assets/field-day.webp";
import { useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ModalShell } from "@/components/layout/ModalShell";
import {
  SettingsField,
  settingsInputClass,
  settingsSelectClass,
} from "@/features/settings/components/SettingsControls";
import { DEMO_USERNAME } from "@/features/auth/auth.constants";
import {
  isTeamUsernameTaken,
  loadTeam,
  teamRoles,
  type TeamMember,
  type TeamMemberStatus,
} from "@/features/team/data/team-data";

export type TeamFormValues = {
  name: string;
  role: string;
  phone: string;
  email: string;
  branch: string;
  status: TeamMemberStatus;
  username?: string;
  password?: string;
};

function Field({
  label,
  htmlFor,
  error,
  className,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <SettingsField label={label} htmlFor={htmlFor} className={className}>
      {children}
      {error ? (
        <p
          role="alert"
          className="mt-1.5 text-xs text-red-600 dark:text-red-300"
        >
          {error}
        </p>
      ) : null}
    </SettingsField>
  );
}

export function TeamFormModal({
  initialMember,
  onClose,
  onSave,
}: {
  initialMember: TeamMember | null;
  onClose: () => void;
  onSave: (values: TeamFormValues) => void;
}) {
  const [values, setValues] = useState<TeamFormValues>({
    name: initialMember?.name ?? "",
    role: initialMember?.role ?? teamRoles[0],
    phone: initialMember?.phone ?? "",
    email: initialMember?.email ?? "",
    branch: initialMember?.branch ?? "",
    status: initialMember?.status ?? "aktif",
    username: initialMember?.username ?? "",
    password: initialMember?.password ?? "",
  });
  const [nameError, setNameError] = useState<string | null>(null);
  const [usernameError, setUsernameError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  const isEditing = initialMember !== null;

  function update<K extends keyof TeamFormValues>(
    key: K,
    value: TeamFormValues[K],
  ) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();

    if (values.name.trim().length < 2) {
      setNameError("Ad Soyad gerekli (en az 2 karakter).");
      return;
    }
    setNameError(null);

    const username = (values.username ?? "").trim();
    const password = values.password ?? "";
    if (username !== "") {
      if (username.length < 3 || username.length > 32) {
        setUsernameError("Kullanıcı adı 3-32 karakter arasında olmalıdır.");
        return;
      }
      if (!/^[A-Za-z0-9_.]+$/.test(username)) {
        setUsernameError(
          "Kullanıcı adı yalnızca harf, rakam, nokta ve alt çizgi içerebilir.",
        );
        return;
      }
      if (username.toLocaleLowerCase("tr-TR") === DEMO_USERNAME) {
        setUsernameError("Bu kullanıcı adı ayrılmıştır.");
        return;
      }
      if (isTeamUsernameTaken(username, loadTeam(), initialMember?.id)) {
        setUsernameError("Bu kullanıcı adı başka bir üyede kullanılıyor.");
        return;
      }
      if (password.length < 8) {
        setPasswordError("Şifre en az 8 karakter olmalıdır.");
        return;
      }
    } else if (password !== "") {
      setUsernameError("Şifre belirlemek için önce bir kullanıcı adı girin.");
      return;
    }
    setUsernameError(null);
    setPasswordError(null);

    onSave({
      ...values,
      name: values.name.trim(),
      username: username !== "" ? username : undefined,
      password: username !== "" ? password : undefined,
    });
  }

  return (
    <ModalShell
      image={photo}
      wide
      className="max-w-2xl"
      title={isEditing ? "Ekip Üyesini Düzenle" : "Yeni Ekip Üyesi"}
      description="Görev, şube ve isteğe bağlı giriş bilgilerini belirleyin."
      onClose={onClose}
    >
      <form onSubmit={handleSubmit}>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field
            label="Ad Soyad"
            htmlFor="member-name"
            error={nameError ?? undefined}
            className="min-w-0"
          >
            <Input
              id="member-name"
              value={values.name}
              onChange={(event) => update("name", event.target.value)}
              placeholder="Ad Soyad"
              className={settingsInputClass}
            />
          </Field>

          <Field label="Unvan" htmlFor="member-role">
            <select
              id="member-role"
              value={values.role}
              onChange={(event) => update("role", event.target.value)}
              className={settingsSelectClass}
            >
              {teamRoles.map((role) => (
                <option key={role} value={role}>
                  {role}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Durum" htmlFor="member-status">
            <select
              id="member-status"
              value={values.status}
              onChange={(event) =>
                update("status", event.target.value as TeamMemberStatus)
              }
              className={settingsSelectClass}
            >
              <option value="aktif">Aktif</option>
              <option value="izinli">İzinli</option>
              <option value="pasif">Pasif</option>
            </select>
          </Field>

          <Field label="Telefon" htmlFor="member-phone">
            <Input
              id="member-phone"
              type="tel"
              value={values.phone}
              onChange={(event) => update("phone", event.target.value)}
              placeholder="05__ ___ __ __"
              className={settingsInputClass}
            />
          </Field>

          <Field label="Şube" htmlFor="member-branch">
            <Input
              id="member-branch"
              value={values.branch}
              onChange={(event) => update("branch", event.target.value)}
              placeholder="İstanbul"
              className={settingsInputClass}
            />
          </Field>

          <Field label="E-posta" htmlFor="member-email" className="min-w-0">
            <Input
              id="member-email"
              type="email"
              value={values.email}
              onChange={(event) => update("email", event.target.value)}
              placeholder="ad.soyad@osgbhub.com"
              className={settingsInputClass}
            />
          </Field>

          <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500 sm:col-span-2 dark:text-neutral-400">
            Uygulama Girişi (İsteğe Bağlı)
          </p>

          <Field
            label="Kullanıcı adı"
            htmlFor="member-username"
            error={usernameError ?? undefined}
          >
            <Input
              id="member-username"
              autoComplete="off"
              value={values.username ?? ""}
              onChange={(event) => {
                update("username", event.target.value);
                setUsernameError(null);
              }}
              placeholder="örn. elif.kaya"
              className={settingsInputClass}
            />
          </Field>

          <Field
            label="Şifre"
            htmlFor="member-password"
            error={passwordError ?? undefined}
          >
            <Input
              id="member-password"
              type="password"
              autoComplete="new-password"
              value={values.password ?? ""}
              onChange={(event) => {
                update("password", event.target.value);
                setPasswordError(null);
              }}
              placeholder="En az 8 karakter"
              className={settingsInputClass}
            />
          </Field>

          <p className="text-[11px] leading-4 text-neutral-400 sm:col-span-2 dark:text-neutral-500">
            Kullanıcı adı ve şifre belirlerseniz personel bu bilgilerle
            uygulamaya giriş yapabilir. Boş bırakırsanız giriş bilgisi oluşmaz.
          </p>
        </div>

        <div className="mt-5 flex justify-end border-t border-neutral-200 pt-4 dark:border-white/10 gap-2.5">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            className="h-10 rounded-xl px-4"
          >
            Vazgeç
          </Button>
          <Button
            type="submit"
            className="h-10 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-5 shadow-lg shadow-blue-600/25 hover:from-blue-500 hover:to-indigo-500"
          >
            {isEditing ? "Değişiklikleri Kaydet" : "Ekip Üyesini Kaydet"}
          </Button>
        </div>
      </form>
    </ModalShell>
  );
}
