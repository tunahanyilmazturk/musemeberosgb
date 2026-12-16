import { toast } from "sonner";

import { ThemeProvider } from "@/app/providers/ThemeProvider";
import { LoginPage } from "@/features/auth/LoginPage";
import { OfferPdfPreview } from "@/features/offers/components/OfferPdfPreview";
import { ScreeningPdfPreview } from "@/features/screenings/components/ScreeningPdfPreview";
import { useDemoAuth } from "@/features/auth/useDemoAuth";
import { DashboardPage } from "@/features/dashboard/DashboardPage";

function AuthGate() {
  const { sessionUser, sessionMemberId, login, logout } = useDemoAuth();

  function handleLogout() {
    logout();
    toast.success("Çıkış yapıldı");
  }

  if (sessionUser) {
    return (
      <DashboardPage
        username={sessionUser}
        sessionMemberId={sessionMemberId}
        onLogout={handleLogout}
      />
    );
  }

  return <LoginPage onLogin={login} />;
}

export default function App() {
  const isOfferPdfPreview = window.location.hash === "#/offer-pdf";
  const isScreeningPdfPreview = window.location.hash === "#/screening-pdf";

  return (
    <ThemeProvider>
      {isOfferPdfPreview ? (
        <OfferPdfPreview />
      ) : isScreeningPdfPreview ? (
        <ScreeningPdfPreview />
      ) : (
        <AuthGate />
      )}
    </ThemeProvider>
  );
}
