import { useState } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowRight,
  Eye,
  EyeOff,
  Lock,
  FlaskConical,
  User,
} from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { readStorage } from "@/lib/storage";
import {
  DEMO_PASSWORD,
  DEMO_USERNAME,
  PASSWORD_STORAGE_KEY,
} from "@/features/auth/auth.constants";
import {
  loginSchema,
  type LoginFormValues,
} from "@/features/auth/login.schema";
import { cn } from "@/lib/utils";

const themedInputClass =
  "h-[52px] rounded-xl border-neutral-200 text-base sm:text-[15px] bg-white pl-11 text-neutral-900 shadow-sm placeholder:text-neutral-400 hover:border-neutral-400 focus-visible:border-blue-600 focus-visible:ring-blue-600/25 dark:border-white/25 dark:bg-white/[.07] dark:text-white dark:shadow-none dark:placeholder:text-slate-400 dark:hover:border-white/25 dark:focus-visible:border-blue-400 dark:focus-visible:ring-blue-400/30";

const errorInputClass =
  "border-red-400 focus-visible:border-red-500 focus-visible:ring-red-500/30 dark:border-red-400/60 dark:focus-visible:border-red-400 dark:focus-visible:ring-red-400/30";

export function LoginFormCard({
  onLogin,
}: {
  onLogin: (username: string, password: string, remember: boolean) => boolean;
}) {
  const showDemo = !readStorage(PASSWORD_STORAGE_KEY);
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    setFocus,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: "",
      password: "",
      remember: true,
    },
  });

  function onSubmit(values: LoginFormValues) {
    setAuthError(null);

    const success = onLogin(values.username, values.password, values.remember);

    if (!success) {
      setAuthError(
        "Kullanıcı adı veya şifre hatalı. Bilgilerinizi kontrol edip tekrar deneyin.",
      );
      setFocus("password");
      return;
    }

    toast.success("Oturum açıldı");
  }

  function fillDemoCredentials() {
    setValue("username", DEMO_USERNAME, { shouldValidate: true });
    setValue("password", DEMO_PASSWORD, { shouldValidate: true });
    setAuthError(null);
    setFocus("username");
  }

  function handleForgotPassword() {
    toast.info("Bu sürümde şifre sıfırlama kapalı", {
      description: showDemo
        ? "Paneli incelemek için “Demo bilgilerini doldur” düğmesini kullanın."
        : "Ekip hesabınız için kurum yöneticinizle iletişime geçin.",
    });
  }

  return (
    <div className="login-form w-full max-w-[396px]">
      <header>
        <h1 className="text-[clamp(2.15rem,3.5vw,3.6rem)] font-extrabold leading-[1.12] tracking-[-0.055em]">
          Hoş geldiniz
          <span className="text-blue-600 dark:text-blue-400">.</span>
        </h1>
        <p className="mt-3 text-[15px] font-medium text-slate-600 dark:text-slate-300">
          Mobil sağlık yönetim panelinize giriş yapın.
        </p>
      </header>
      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="mt-8 space-y-5"
      >
        {authError ? (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-6 text-red-700 dark:border-red-400/25 dark:bg-red-500/10 dark:text-red-200"
          >
            {authError}
          </div>
        ) : null}

        <div className="grid gap-2">
          <Label
            htmlFor="username"
            className="block font-bold text-neutral-900 dark:text-neutral-200"
          >
            Kullanıcı adı
          </Label>
          <div className="relative">
            <User className="pointer-events-none absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-neutral-400 dark:text-slate-400" />
            <Input
              id="username"
              type="text"
              autoComplete="username"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              placeholder="Kullanıcı adınız"
              aria-invalid={errors.username ? true : undefined}
              aria-describedby={errors.username ? "username-error" : undefined}
              className={cn(
                themedInputClass,
                errors.username && errorInputClass,
              )}
              {...register("username")}
            />
          </div>
          {errors.username ? (
            <p
              id="username-error"
              role="alert"
              className="text-sm text-red-600 dark:text-red-300"
            >
              {errors.username.message}
            </p>
          ) : null}
        </div>

        <div className="grid gap-2">
          <Label
            htmlFor="password"
            className="block font-bold text-neutral-900 dark:text-neutral-200"
          >
            Şifre
          </Label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-neutral-400 dark:text-slate-400" />
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Şifreniz"
              aria-invalid={errors.password ? true : undefined}
              aria-describedby={errors.password ? "password-error" : undefined}
              className={cn(
                themedInputClass,
                "pr-11",
                errors.password && errorInputClass,
              )}
              {...register("password")}
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={showPassword ? "Şifreyi gizle" : "Şifreyi göster"}
              className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-neutral-400 transition-colors hover:text-neutral-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:hover:text-white dark:focus-visible:ring-blue-300/60"
            >
              {showPassword ? (
                <EyeOff className="size-5" />
              ) : (
                <Eye className="size-5" />
              )}
            </button>
          </div>
          {errors.password ? (
            <p
              id="password-error"
              role="alert"
              className="text-sm text-red-600 dark:text-red-300"
            >
              {errors.password.message}
            </p>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <input
              id="remember"
              type="checkbox"
              className="size-4 rounded border-neutral-300 accent-blue-600 dark:border-white/20 dark:bg-white/5 dark:accent-blue-400"
              {...register("remember")}
            />
            <Label
              htmlFor="remember"
              className="cursor-pointer font-normal text-neutral-600 dark:text-neutral-300"
            >
              Beni hatırla
            </Label>
          </div>
          <button
            type="button"
            onClick={handleForgotPassword}
            className="shrink-0 text-sm font-medium text-blue-700 underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:text-blue-300 dark:focus-visible:ring-blue-300/60"
          >
            Şifremi unuttum
          </button>
        </div>

        <Button
          type="submit"
          className="group h-[52px] w-full rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-base font-bold text-white shadow-lg shadow-blue-600/25 transition hover:from-blue-500 hover:to-indigo-500 dark:shadow-blue-500/20 [&_svg]:size-5"
        >
          Giriş yap
          <ArrowRight className="transition-transform group-hover:translate-x-0.5" />
        </Button>
      </form>

      {showDemo && (
        <button
          type="button"
          onClick={fillDemoCredentials}
          className="login-demo flex w-full items-center justify-center gap-2 rounded-lg text-sm font-semibold text-slate-700 transition hover:text-blue-700 dark:text-blue-100 dark:hover:text-white"
        >
          <FlaskConical size={17} />
          Demo bilgilerini doldur
        </button>
      )}
    </div>
  );
}
