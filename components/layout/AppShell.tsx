"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { isMarketingPath } from "@/lib/marketing/routes";
import Header from "@/components/layout/Header";
import Toolbox from "@/components/layout/Toolbox";
import AppFooter from "@/components/layout/AppFooter";
import SessionGuard from "@/components/layout/SessionGuard";
import { isProtectedPath } from "@/lib/auth/redirect";
import { useAuthWithProfile } from "@/hooks/useAuth";

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, profile, loading } = useAuthWithProfile();

  // The public marketing site and the auth and onboarding pages render their own chrome, outside the app shell.
  if (isMarketingPath(pathname) || pathname?.startsWith("/auth") || pathname?.startsWith("/onboarding")) {
    return <>{children}</>;
  }

  return (
    <div className="flex min-h-screen w-full flex-col">
      {isProtectedPath(pathname) && <SessionGuard />}
      <div className="flex flex-1 flex-col w-full">
        <Header />
        <main id="main-content" className="flex-1 pt-[70px]">
          {children}
          {user && profile && !loading && <Toolbox />}
        </main>
        <AppFooter />
      </div>
    </div>
  );
}
