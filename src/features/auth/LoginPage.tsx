import { BrandShield } from "@/components/layout/BrandShield";
import { useEffect } from "react";
import { Sun, Moon } from "lucide-react";
import { Toaster } from "sonner";
import { useTheme } from "@/app/providers/theme-context";
import { LoginFormCard } from "./LoginFormCard";
import { FieldGallery } from "./components/FieldGallery";
import "@fontsource-variable/manrope";
import "./login.css";

export function LoginPage({
  onLogin,
}: {
  onLogin: (username: string, password: string, remember: boolean) => boolean;
}) {
  const { isDark, toggleTheme } = useTheme();
  useEffect(() => {
    document.title = "Giriş yap · osgbhub | Mobil Sağlık Yönetimi";
  }, []);
  const themeLabel = isDark ? "Aydınlık moda geç" : "Karanlık moda geç";
  return (
    <>
      <main className="login-screen text-slate-950 dark:text-white">
        <header className="login-brand">
          <BrandShield />
          <span>
            osgb<span className="text-blue-600 dark:text-blue-400">hub</span>
          </span>
        </header>
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={themeLabel}
          title={themeLabel}
          className="field-control login-theme"
        >
          {isDark ? <Sun size={20} /> : <Moon size={19} />}
        </button>
        <LoginFormCard onLogin={onLogin} />
        <footer className="text-xs font-medium tracking-wide text-slate-600 dark:text-slate-400">
          © {new Date().getFullYear()} osgbhub · Mobil Sağlık Yönetimi
        </footer>
        <FieldGallery />
      </main>
      <Toaster
        richColors
        position="top-center"
        theme={isDark ? "dark" : "light"}
      />
    </>
  );
}
