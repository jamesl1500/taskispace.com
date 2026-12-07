"use client";

import React from "react";
import Header from "@/components/layout/Header";
import { AppSidebar } from "@/components/layout/AppSidebar";
import { SidebarProvider } from "@/components/ui/sidebar";
import Toolbox from "@/components/layout/Toolbox";
import { useAuthWithProfile } from "@/hooks/useAuth";

export default function AppShell({ children }: { children: React.ReactNode }) {
  const { user, profile, loading } = useAuthWithProfile();

  return (
    <SidebarProvider defaultOpen={false}>
      <AppSidebar />
      <div className="flex-1 flex flex-col w-full">
        <Header />
        <main className="flex-1 pt-[70px]">
          {children}
          {user && profile && !loading && <Toolbox />}
        </main>
      </div>
    </SidebarProvider>
  );
}
