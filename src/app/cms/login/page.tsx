"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Logo from "@/components/ui/Logo";
import { Eye, EyeOff, LogIn } from "lucide-react";
import ThemeToggle from "@/components/ui/ThemeToggle";
import { dispatchBrowserSecurityAlert } from "@/services/email.service";

export default function CMSLoginPage() {
    const router = useRouter();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setIsSubmitting(true);

        try {
            const res = await fetch("/api/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: email.trim(), password }),
            });

            const data = await res.json();

            if (res.ok && data.ok) {
                router.replace("/cms");
                router.refresh();
            } else {
                if (res.status === 429 && data.alertData) {
                    const alertKey = `alert_sent_${data.alertData.telemetry?.ip || "unknown"}`;
                    if (typeof window !== "undefined" && !sessionStorage.getItem(alertKey)) {
                        sessionStorage.setItem(alertKey, "true");
                        dispatchBrowserSecurityAlert(data.alertData).catch((err) => console.error("[CMS Security] Client alert dispatch error:", err));
                    }
                }
                setError(data.error || "Invalid email or password.");
            }
        } catch {
            setError("An unexpected error occurred. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen flex flex-col bg-background text-foreground transition-colors duration-200 relative overflow-hidden">
            {/* Backg round glow */}
            <div
                aria-hidden
                className="absolute top-0 right-0 w-[500px] h-[500px] pointer-events-none"
                style={{
                    background: "radial-gradient(ellipse at top right, var(--accent-glow) 0%, transparent 65%)",
                }}
            />

            {/* Header */}
            <header className="w-full max-w-6xl mx-auto px-6 py-6 flex items-center justify-between z-10">
                <Link href="/" className="flex items-center gap-2 no-underline">
                    <Logo logoText="MP" size="md" />
                </Link>
                <ThemeToggle />
            </header>

            {/* Login Card */}
            <main className="flex-1 flex items-center justify-center px-6 py-16 z-10">
                <div className="w-full max-w-sm">
                    <div className="text-center mb-8">
                        <span className="font-mono text-xs font-semibold tracking-widest uppercase text-accent mb-3 inline-block px-3 py-1 rounded-full bg-accent-soft border border-accent/25">
                            CMS
                        </span>
                        <h1 className="text-3xl font-bold tracking-tight text-foreground mt-3">Welcome back</h1>
                        <p className="text-text-muted text-sm mt-2">Sign in to manage your portfolio content.</p>
                    </div>

                    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                        {/* Email */}
                        <div className="flex flex-col gap-2">
                            <label htmlFor="cms-email" className="font-mono text-[10px] font-semibold tracking-widest uppercase text-text-muted">
                                Email
                            </label>
                            <input
                                id="cms-email"
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="you@company.com"
                                required
                                autoComplete="email"
                                className="w-full bg-transparent border-b border-border-custom py-2.5 text-foreground placeholder:text-text-muted/50 focus:outline-none focus:border-accent transition-colors duration-200 text-sm"
                            />
                        </div>

                        {/* Password */}
                        <div className="flex flex-col gap-2">
                            <label htmlFor="cms-password" className="font-mono text-[10px] font-semibold tracking-widest uppercase text-text-muted">
                                Password
                            </label>
                            <div className="relative">
                                <input
                                    id="cms-password"
                                    type={showPassword ? "text" : "password"}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="••••••••"
                                    required
                                    autoComplete="current-password"
                                    className="w-full bg-transparent border-b border-border-custom py-2.5 pr-10 text-foreground placeholder:text-text-muted/50 focus:outline-none focus:border-accent transition-colors duration-200 text-sm"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-0 top-1/2 -translate-y-1/2 p-2 text-text-muted hover:text-foreground transition-colors duration-200"
                                    aria-label={showPassword ? "Hide password" : "Show password"}
                                >
                                    {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                                </button>
                            </div>
                        </div>

                        {/* Error */}
                        {error && <p className="text-red-500 text-xs font-medium">{error}</p>}

                        {/* Submit */}
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="inline-flex items-center justify-center gap-2 bg-accent hover:bg-accent-hover disabled:bg-accent/50 disabled:cursor-not-allowed text-text-inverse font-semibold text-sm px-6 py-3 transition-all duration-200 mt-2 w-full"
                        >
                            {isSubmitting ? (
                                <>
                                    <div className="w-4 h-4 border-2 border-text-inverse border-t-transparent rounded-full animate-spin" />
                                    Signing in...
                                </>
                            ) : (
                                <>
                                    <LogIn size={14} />
                                    Sign in
                                </>
                            )}
                        </button>
                    </form>
                </div>
            </main>

            {/* Footer */}
            <footer className="w-full py-6 text-center text-xs font-mono text-text-muted border-t border-border-custom z-10">
                Portfolio CMS — For admin use only
            </footer>
        </div>
    );
}
