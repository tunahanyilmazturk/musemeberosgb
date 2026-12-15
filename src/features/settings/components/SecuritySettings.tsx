import { useState } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DEMO_PASSWORD,
  PASSWORD_STORAGE_KEY,
} from "@/features/auth/auth.constants";
import {
  SettingsField,
  SettingsRow,
  ToggleSwitch,
  settingsInputClass,
  settingsSelectClass,
} from "@/features/settings/components/SettingsControls";
import {
  SECURITY_STORAGE_KEY,
  defaultSecurity,
  loadSettings,
  saveSettings,
  type SecuritySettings as SecuritySettingsType,
} from "@/features/settings/data/settings-data";
import { readStorage, writeStorage } from "@/lib/storage";
import { cn } from "@/lib/utils";

const passwordSchema = z
  .object({
    current: z.string().min(1, "Mevcut şifre gerekli."),
    next: z.string().min(8, "Yeni şifre en az 8 karakter olmalıdır."),
    confirm: z.string().min(1, "Yeni şifreyi tekrar girin."),
  })
  .refine((values) => values.next === values.confirm, {
    message: "Yeni şifreler eşleşmiyor.",
    path: ["confirm"],
  });

type PasswordFormValues = z.infer<typeof passwordSchema>;

const sessionOptions = [
  { value: "15dk", label: "15 dakika" },
  { value: "1sa", label: "1 saat" },
  { value: "8sa", label: "8 saat" },
  { value: "30g", label: "30 gün" },
];

export function SecuritySettings() {
  const [prefs, setPrefs] = useState<SecuritySettingsType>(() =>
    loadSettings(SECURITY_STORAGE_KEY, defaultSecurity),
  );
  const [authError, setAuthError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    setFocus,
    formState: { errors },
  } = useForm<PasswordFormValues>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { current: "", next: "", confirm: "" },
  });

  function updatePrefs(
    key: keyof SecuritySettingsType,
    value: string | boolean,
  ) {
    const next = { ...prefs, [key]: value };
    setPrefs(next);
    saveSettings(SECURITY_STORAGE_KEY, next);
  }

  function handlePasswordSubmit(values: PasswordFormValues) {
    const expectedPassword = readStorage(PASSWORD_STORAGE_KEY) ?? DEMO_PASSWORD;

    if (values.current !== expectedPassword) {
      setAuthError("Mevcut şifre hatalı. Tekrar deneyin.");
      setFocus("current");
      return;
    }

    writeStorage(PASSWORD_STORAGE_KEY, values.next);
    setAuthError(null);
    reset();
    toast.success("Şifre güncellendi", {
      description: "Yeni şifreniz bir sonraki girişte geçerli olacak (demo).",
    });
  }

  return (
    <div>
      <h2 className="text-lg font-semibold">Güvenlik</h2>
      <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
        Oturum ve şifre güvenliğinizi yönetin.
      </p>

      <h3 className="mt-6 text-sm font-semibold">Oturum güvenliği</h3>
      <div className="mt-2">
        <SettingsRow
          title="İki faktörlü doğrulama"
          description="Girişlerde ek doğrulama adımı istenir (demo tercih)."
        >
          <ToggleSwitch
            label="İki faktörlü doğrulama"
            checked={prefs.twoFactor}
            onChange={(value) => updatePrefs("twoFactor", value)}
          />
        </SettingsRow>

        <SettingsRow
          title="Giriş uyarıları"
          description="Yeni bir cihazdan giriş yapıldığında bildirim gönderilir."
        >
          <ToggleSwitch
            label="Giriş uyarıları"
            checked={prefs.loginAlerts}
            onChange={(value) => updatePrefs("loginAlerts", value)}
          />
        </SettingsRow>

        <div className="flex items-center justify-between gap-4 py-3">
          <div className="min-w-0">
            <p className="text-sm font-medium">Oturum süresi</p>
            <p className="mt-0.5 text-xs leading-5 text-neutral-500 dark:text-neutral-400">
              İşlem yapılmadığında oturumun ne zaman kapanacağı.
            </p>
          </div>
          <select
            aria-label="Oturum süresi"
            value={prefs.sessionDuration}
            onChange={(event) =>
              updatePrefs("sessionDuration", event.target.value)
            }
            className={cn(settingsSelectClass, "w-40 shrink-0")}
          >
            {sessionOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="my-5 border-t border-neutral-200 dark:border-white/10" />

      <h3 className="text-sm font-semibold">Şifre değiştir</h3>
      <p className="mt-1 text-xs leading-5 text-neutral-500 dark:text-neutral-400">
        Şifre yalnızca bu demo cihazında saklanır; bir sonraki girişte yeni
        şifreniz geçerli olur.
      </p>

      <form
        onSubmit={handleSubmit(handlePasswordSubmit)}
        noValidate
        className="mt-4"
      >
        {authError ? (
          <div
            role="alert"
            className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-6 text-red-700 dark:border-red-400/25 dark:bg-red-500/10 dark:text-red-200"
          >
            {authError}
          </div>
        ) : null}

        <div className="grid gap-4 sm:grid-cols-2">
          <SettingsField
            label="Mevcut şifre"
            htmlFor="settings-current-password"
            className="sm:col-span-2"
          >
            <Input
              id="settings-current-password"
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              aria-invalid={errors.current ? true : undefined}
              className={cn(
                settingsInputClass,
                errors.current &&
                  "border-red-400 focus-visible:border-red-500 focus-visible:ring-red-500/30 dark:border-red-400/60",
              )}
              {...register("current")}
            />
            {errors.current ? (
              <p
                role="alert"
                className="mt-1.5 text-sm text-red-600 dark:text-red-300"
              >
                {errors.current.message}
              </p>
            ) : null}
          </SettingsField>

          <SettingsField label="Yeni şifre" htmlFor="settings-new-password">
            <Input
              id="settings-new-password"
              type="password"
              autoComplete="new-password"
              placeholder="••••••••"
              aria-invalid={errors.next ? true : undefined}
              className={cn(
                settingsInputClass,
                errors.next &&
                  "border-red-400 focus-visible:border-red-500 focus-visible:ring-red-500/30 dark:border-red-400/60",
              )}
              {...register("next")}
            />
            {errors.next ? (
              <p
                role="alert"
                className="mt-1.5 text-sm text-red-600 dark:text-red-300"
              >
                {errors.next.message}
              </p>
            ) : null}
          </SettingsField>

          <SettingsField
            label="Yeni şifre (tekrar)"
            htmlFor="settings-confirm-password"
          >
            <Input
              id="settings-confirm-password"
              type="password"
              autoComplete="new-password"
              placeholder="••••••••"
              aria-invalid={errors.confirm ? true : undefined}
              className={cn(
                settingsInputClass,
                errors.confirm &&
                  "border-red-400 focus-visible:border-red-500 focus-visible:ring-red-500/30 dark:border-red-400/60",
              )}
              {...register("confirm")}
            />
            {errors.confirm ? (
              <p
                role="alert"
                className="mt-1.5 text-sm text-red-600 dark:text-red-300"
              >
                {errors.confirm.message}
              </p>
            ) : null}
          </SettingsField>
        </div>

        <div className="mt-5 flex justify-end">
          <Button
            type="submit"
            className="h-10 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-5 shadow-lg shadow-blue-600/25 hover:from-blue-500 hover:to-indigo-500"
          >
            Şifreyi Güncelle
          </Button>
        </div>
      </form>
    </div>
  );
}
