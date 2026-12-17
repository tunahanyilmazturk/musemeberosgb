import { lazy, Suspense, useEffect, useState } from "react";

import { toast } from "sonner";

import { ThemeProvider } from "@/app/providers/ThemeProvider";
import { useDemoAuth } from "@/features/auth/useDemoAuth";

const DashboardPage = lazy(() =>
  import("@/features/dashboard/DashboardPage").then((module) => ({
    default: module.DashboardPage,
  })),
);

const LoginPage = lazy(() =>
  import("@/features/auth/LoginPage").then((module) => ({
    default: module.LoginPage,
  })),
);
const OfferPdfPreview = lazy(() =>
  import("@/features/offers/components/OfferPdfPreview").then((module) => ({
    default: module.OfferPdfPreview,
  })),
);
const ScreeningPdfPreview = lazy(() =>
  import("@/features/screenings/components/ScreeningPdfPreview").then(
    (module) => ({
      default: module.ScreeningPdfPreview,
    }),
  ),
);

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

function RouteFallback() {
  return (
    <div
      role="status"
      aria-label="Sayfa yükleniyor"
      className="flex h-dvh items-center justify-center bg-neutral-100 dark:bg-neutral-950"
    >
      <span className="size-6 animate-spin rounded-full border-2 border-neutral-400/40 border-t-blue-600 dark:border-white/15 dark:border-t-blue-400" />
    </div>
  );
}

export default function App() {
  const [hash, setHash] = useState(() => window.location.hash);

  useEffect(() => {
    const syncHash = () => setHash(window.location.hash);
    window.addEventListener("hashchange", syncHash);
    return () => window.removeEventListener("hashchange", syncHash);
  }, []);

  const isOfferPdfPreview = hash === "#/offer-pdf";
  const isScreeningPdfPreview = hash === "#/screening-pdf";

  return (
    <ThemeProvider>
      <Suspense fallback={<RouteFallback />}>
        {isOfferPdfPreview ? (
          <OfferPdfPreview />
        ) : isScreeningPdfPreview ? (
          <ScreeningPdfPreview />
        ) : (
          <AuthGate />
        )}
      </Suspense>
    </ThemeProvider>
  );
}
