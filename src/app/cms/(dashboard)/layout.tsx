"use client";

import { AuthProvider } from "@/components/cms/AuthProvider";
import { SidebarProvider } from "@/components/cms/SidebarContext";
import Sidebar from "@/components/cms/Sidebar";
import Topbar from "@/components/cms/Topbar";
import { Toaster } from "@/components/ui/Toaster";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <SidebarProvider>
        <div className="flex min-h-screen bg-background text-foreground">
          <Sidebar />
          <div className="flex min-w-0 flex-1 flex-col">
            <Topbar />
            <main className="min-w-0 flex-1">{children}</main>
          </div>
        </div>
        <Toaster />
      </SidebarProvider>
    </AuthProvider>
  );
}
