import { useState } from "react";

import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  SettingsField,
  settingsInputClass,
  settingsTextareaClass,
} from "@/features/settings/components/SettingsControls";
import {
  PROFILE_STORAGE_KEY,
  defaultProfile,
  loadSettings,
  saveSettings,
  type ProfileSettings as ProfileSettingsType,
} from "@/features/settings/data/settings-data";

function initialsOf(name: string, username: string) {
  const source = name.trim() || username;
  return source
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

export function ProfileSettings({ username }: { username: string }) {
  const [form, setForm] = useState<ProfileSettingsType>(() =>
    loadSettings(PROFILE_STORAGE_KEY, defaultProfile),
  );

  function update(key: keyof ProfileSettingsType, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function handleSave() {
    saveSettings(PROFILE_STORAGE_KEY, form);
    toast.success("Profil kaydedildi");
  }

  return (
    <div>
      <h2 className="text-lg font-semibold">Profil Bilgileri</h2>
      <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
        Panelde görünecek kişisel bilgilerinizi düzenleyin.
      </p>

      <div className="mt-5 flex items-center gap-4">
        <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-indigo-700 text-lg font-bold text-white shadow-lg shadow-blue-600/25">
          {initialsOf(form.displayName, username)}
        </span>
        <div className="min-w-0">
          <p className="truncate font-semibold">{form.displayName}</p>
          <p className="font-mono text-xs text-neutral-500 dark:text-neutral-400">
            @{username}
          </p>
          <p className="mt-0.5 text-[11px] text-neutral-400 dark:text-neutral-500">
            Giriş kullanıcı adı değiştirilemez (demo).
          </p>
        </div>
      </div>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          handleSave();
        }}
        className="mt-6"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <SettingsField label="Ad Soyad" htmlFor="settings-display-name">
            <Input
              id="settings-display-name"
              value={form.displayName}
              onChange={(event) => update("displayName", event.target.value)}
              placeholder="Adınız Soyadınız"
              className={settingsInputClass}
            />
          </SettingsField>

          <SettingsField label="E-posta" htmlFor="settings-email">
            <Input
              id="settings-email"
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={(event) => update("email", event.target.value)}
              placeholder="ornek@firma.com"
              className={settingsInputClass}
            />
          </SettingsField>

          <SettingsField label="Telefon" htmlFor="settings-phone">
            <Input
              id="settings-phone"
              type="tel"
              autoComplete="tel"
              value={form.phone}
              onChange={(event) => update("phone", event.target.value)}
              placeholder="05__ ___ __ __"
              className={settingsInputClass}
            />
          </SettingsField>

          <SettingsField label="Unvan" htmlFor="settings-title">
            <Input
              id="settings-title"
              value={form.title}
              onChange={(event) => update("title", event.target.value)}
              placeholder="İSG Uzmanı"
              className={settingsInputClass}
            />
          </SettingsField>

          <SettingsField label="Şube" htmlFor="settings-branch">
            <Input
              id="settings-branch"
              value={form.branch}
              onChange={(event) => update("branch", event.target.value)}
              placeholder="Merkez Şube"
              className={settingsInputClass}
            />
          </SettingsField>

          <SettingsField label="Kullanıcı adı" htmlFor="settings-username">
            <Input
              id="settings-username"
              value={username}
              disabled
              className={settingsInputClass}
            />
          </SettingsField>

          <SettingsField
            label="Hakkımda"
            htmlFor="settings-bio"
            className="sm:col-span-2"
          >
            <textarea
              id="settings-bio"
              rows={3}
              value={form.bio}
              onChange={(event) => update("bio", event.target.value)}
              placeholder="Kendinizden kısaca bahsedin (isteğe bağlı)"
              className={settingsTextareaClass}
            />
          </SettingsField>
        </div>

        <div className="mt-6 flex justify-end">
          <Button
            type="submit"
            className="h-10 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-5 shadow-lg shadow-blue-600/25 hover:from-blue-500 hover:to-indigo-500"
          >
            Kaydet
          </Button>
        </div>
      </form>
    </div>
  );
}
