import { useState, type MouseEvent } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowRight,
  Eye,
  EyeOff,
  LoaderCircle,
  Lock,
  User,
} from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DEMO_PASSWORD, DEMO_USERNAME } from "@/features/auth/auth.constants";
import {
  loginSchema,
  type LoginFormValues,
} from "@/features/auth/login.schema";
import { cn } from "@/lib/utils";

const themedInputClass =
  "h-12 rounded-xl border-neutral-300 bg-white pl-11 text-neutral-900 shadow-sm placeholder:text-neutral-400 hover:border-neutral-400 focus-visible:border-blue-600 focus-visible:ring-blue-600/25 dark:border-white/10 dark:bg-white/5 dark:text-white dark:shadow-none dark:placeholder:text-neutral-500 dark:hover:border-white/25 dark:focus-visible:border-blue-400 dark:focus-visible:ring-blue-400/30";

const errorInputClass =
  "border-red-400 focus-visible:border-red-500 focus-visible:ring-red-500/30 dark:border-red-400/60 dark:focus-visible:border-red-400 dark:focus-visible:ring-red-400/30";

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function LoginFormCard({
  onLogin,
}: {
  onLogin: (username: string, password: string, remember: boolean) => boolean;
}) {
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    setFocus,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: "",
      password: "",
      remember: true,
    },
  });

  function handleCardGlow(event: MouseEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty(
      "--mx",
      `${event.clientX - rect.left}px`,
    );
    event.currentTarget.style.setProperty(
      "--my",
      `${event.clientY - rect.top}px`,
    );
  }

  async function onSubmit(values: LoginFormValues) {
    setAuthError(null);
    await delay(900);

    const success = onLogin(values.username, values.password, values.remember);

    if (!success) {
      setAuthError(
        "Kullanıcı adı veya şifre hatalı. Demo hesap bilgilerini kullanmayı deneyin.",
      );
      setFocus("password");
      return;
    }

    toast.success("Giriş başarılı", {
      description: "osgbhub'a hoş geldiniz.",
    });
  }

  function fillDemoCredentials() {
    setValue("username", DEMO_USERNAME, { shouldValidate: true });
    setValue("password", DEMO_PASSWORD, { shouldValidate: true });
    setAuthError(null);
  }

  function handleForgotPassword() {
    toast.info("Şifre sıfırlama yakında", {
      description:
        "Backend olmadığı için bu demo sürümde şifre sıfırlama kapalı.",
    });
  }

  return (
    <section className="animate-in fade-in zoom-in-95 slide-in-from-bottom-6 relative mx-auto w-full max-w-[440px] duration-700 lg:mx-0 lg:justify-self-end">
      <div
        aria-hidden="true"
        className="absolute -inset-6 rounded-[36px] bg-blue-600/10 blur-2xl dark:bg-blue-500/10"
      />
      <div
        className="relative overflow-hidden rounded-[28px] border border-neutral-200 bg-white p-6 shadow-xl shadow-neutral-900/5 backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.06] dark:shadow-2xl dark:shadow-black/30 sm:p-8"
        onMouseMove={handleCardGlow}
      >
        <div
          aria-hidden="true"
          className="absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-blue-500/60 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 [background:radial-gradient(260px_circle_at_var(--mx,50%)_var(--my,50%),rgba(37,99,235,0.10),transparent_70%)] hover:opacity-100 dark:[background:radial-gradient(260px_circle_at_var(--mx,50%)_var(--my,50%),rgba(59,130,246,0.14),transparent_70%)]"
        />

        <div className="relative">
          <h2 className="text-[28px] font-semibold leading-tight tracking-tight">
            Tekrar hoş geldiniz
          </h2>
          <p className="mt-2 text-sm leading-6 text-neutral-500 dark:text-neutral-400">
            Hesabınıza giriş yaparak kaldığınız yerden devam edin.
          </p>

          <div className="mt-5 flex items-center justify-between gap-3 rounded-2xl border border-blue-600/20 bg-blue-50 px-4 py-3 dark:border-blue-400/20 dark:bg-blue-400/10">
            <p className="text-sm leading-6 text-blue-950 dark:text-blue-100">
              <span className="font-semibold">Demo erişim</span>
              <span className="mt-0.5 block font-mono text-[13px] text-blue-800 dark:text-blue-200/90">
                {DEMO_USERNAME} / {DEMO_PASSWORD}
              </span>
            </p>
            <button
              type="button"
              onClick={fillDemoCredentials}
              className="shrink-0 rounded-full bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/50 dark:bg-blue-400/20 dark:text-blue-100 dark:hover:bg-blue-400/30 dark:focus-visible:ring-blue-300/60"
            >
              Doldur
            </button>
          </div>

          <form
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            className="mt-6 space-y-4"
          >
            {authError ? (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-6 text-red-700 dark:border-red-400/25 dark:bg-red-500/10 dark:text-red-200"
              >
                {authError}
              </div>
            ) : null}

            <div className="space-y-2">
              <Label
                htmlFor="username"
                className="text-neutral-900 dark:text-neutral-200"
              >
                Kullanıcı adı
              </Label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-neutral-400 dark:text-neutral-500" />
                <Input
                  id="username"
                  type="text"
                  autoComplete="username"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  placeholder="kullanici_adi"
                  aria-invalid={errors.username ? true : undefined}
                  aria-describedby={
                    errors.username ? "username-error" : undefined
                  }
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

            <div className="space-y-2">
              <Label
                htmlFor="password"
                className="text-neutral-900 dark:text-neutral-200"
              >
                Şifre
              </Label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-neutral-400 dark:text-neutral-500" />
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  aria-invalid={errors.password ? true : undefined}
                  aria-describedby={
                    errors.password ? "password-error" : undefined
                  }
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

            <div className="flex items-center justify-between gap-4">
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
              disabled={isSubmitting}
              className="group h-12 w-full rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-base font-semibold text-white shadow-lg shadow-blue-600/25 transition hover:from-blue-500 hover:to-indigo-500 dark:shadow-blue-500/20 [&_svg]:size-5"
            >
              {isSubmitting ? (
                <>
                  <LoaderCircle className="animate-spin" />
                  Giriş yapılıyor...
                </>
              ) : (
                <>
                  Giriş yap
                  <ArrowRight className="transition-transform group-hover:translate-x-0.5" />
                </>
              )}
            </Button>
          </form>

          <p className="mt-5 flex items-center justify-center gap-1.5 text-xs text-neutral-500">
            <Lock className="size-3.5" />
            Bağlantınız güvenli bir şekilde şifrelenir.
          </p>
        </div>
      </div>
    </section>
  );
}
