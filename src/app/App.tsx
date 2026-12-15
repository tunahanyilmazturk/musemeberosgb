import { toast } from "sonner";

import { ThemeProvider } from "@/app/providers/ThemeProvider";
import { LoginPage } from "@/features/auth/LoginPage";
import { useDemoAuth } from "@/features/auth/useDemoAuth";
import { DashboardPage } from "@/features/dashboard/DashboardPage";

function AuthGate() {
  const { sessionUser, login, logout } = useDemoAuth();

  function handleLogout() {
    logout();
    toast.success("Çıkış yapıldı");
  }

  if (sessionUser) {
    return <DashboardPage username={sessionUser} onLogout={handleLogout} />;
  }

  return <LoginPage onLogin={login} />;
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthGate />
    </ThemeProvider>
  );
}
