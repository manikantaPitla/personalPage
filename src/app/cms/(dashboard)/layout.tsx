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
                <div className="flex min-h-screen bg-background text-foreground relative">
                    <Sidebar />
                    <div className="flex-1 flex flex-col min-w-0 w-full overflow-hidden">
                        <Topbar />
                        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto w-full max-w-full">{children}</main>
                    </div>
                </div>
                <Toaster />
            </SidebarProvider>
        </AuthProvider>
    );
}
