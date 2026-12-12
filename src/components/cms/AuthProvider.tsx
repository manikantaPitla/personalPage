"use client";

import { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import { useRouter, usePathname } from "next/navigation";

interface AuthContextValue {
    isAuthenticated: boolean;
    logout: () => Promise<void>;
    checkSession: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
    isAuthenticated: false,
    logout: async () => {},
    checkSession: async () => {},
});

export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const router = useRouter();
    const pathname = usePathname();

    const checkSession = async () => {
        try {
            const res = await fetch("/api/auth/me", { cache: "no-store" });
            if (res.ok) {
                setIsAuthenticated(true);
            } else {
                setIsAuthenticated(false);
            }
        } catch {
            setIsAuthenticated(false);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        let active = true;
        fetch("/api/auth/me", { cache: "no-store" })
            .then((res) => {
                if (active) setIsAuthenticated(res.ok);
            })
            .catch(() => {
                if (active) setIsAuthenticated(false);
            })
            .finally(() => {
                if (active) setIsLoading(false);
            });
        return () => {
            active = false;
        };
    }, [pathname]);

    const logout = async () => {
        try {
            await fetch("/api/auth/logout", { method: "POST" });
        } finally {
            setIsAuthenticated(false);
            router.replace("/cms/login");
            router.refresh();
        }
    };

    if (isLoading && pathname !== "/cms/login") {
        return (
            <div className="min-h-screen flex items-center justify-center bg-background">
                <div className="w-6 h-6 border-2 border-accent border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    return <AuthContext.Provider value={{ isAuthenticated, logout, checkSession }}>{children}</AuthContext.Provider>;
}
