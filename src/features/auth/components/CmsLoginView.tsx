"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Eye, EyeOff, LogIn, ShieldCheck } from "lucide-react";
import Logo from "@/components/ui/Logo";
import ThemeToggle from "@/components/ui/ThemeToggle";
import OtpCodeInput from "@/components/ui/OtpCodeInput";
import { dispatchBrowserSecurityAlert } from "@/services/email.service";

type LoginStep = "credentials" | "mfa";

export default function CmsLoginView() {
    const router = useRouter();
    const [step, setStep] = useState<LoginStep>("credentials");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);

    const [otpCode, setOtpCode] = useState("");
    const [recoveryCode, setRecoveryCode] = useState("");
    const [useRecoveryMode, setUseRecoveryMode] = useState(false);

    const [error, setError] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    const triggerRateLimitAlertIfNeeded = (status: number, data: { alertData?: Parameters<typeof dispatchBrowserSecurityAlert>[0] }) => {
        if (status === 429 && data.alertData && typeof window !== "undefined") {
            const alertKey = `alert_sent_${data.alertData.telemetry?.ip}`;
            if (!sessionStorage.getItem(alertKey)) {
                sessionStorage.setItem(alertKey, "true");
                dispatchBrowserSecurityAlert(data.alertData).catch((err) => console.error("[CMS Security] Client alert dispatch error:", err));
            }
        }
    };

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
                if (data.mfaRequired) {
                    setOtpCode("");
                    setRecoveryCode("");
                    setUseRecoveryMode(false);
                    setStep("mfa");
                    return;
                }
                router.replace("/cms");
                router.refresh();
            } else {
                triggerRateLimitAlertIfNeeded(res.status, data);
                setError(data.error || "Invalid email or password.");
            }
        } catch {
            setError("An unexpected error occurred. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const submitMfaCode = async (overrideCode?: string) => {
        const candidate = (overrideCode ?? (useRecoveryMode ? recoveryCode : otpCode)).trim();
        if (!candidate || isSubmitting) return;

        setError("");
        setIsSubmitting(true);

        try {
            const res = await fetch("/api/auth/mfa/verify", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    code: candidate,
                    mode: useRecoveryMode ? "recovery" : "totp",
                }),
            });

            const data = await res.json();

            if (res.ok && data.ok) {
                router.replace("/cms");
                router.refresh();
            } else {
                triggerRateLimitAlertIfNeeded(res.status, data);
                setError(data.error || "Invalid verification code.");
                if (res.status === 401 && data.error?.includes("expired")) {
                    setStep("credentials");
                }
            }
        } catch {
            setError("An unexpected error occurred. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleMfaSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        await submitMfaCode();
    };

    return (
        <div className="min-h-screen flex flex-col bg-background text-foreground transition-colors duration-200 relative overflow-hidden">
            <div aria-hidden className="absolute top-0 right-0 w-[500px] h-[500px] pointer-events-none bg-ambient-glow" />

            <header className="w-full max-w-6xl mx-auto px-6 py-6 flex items-center justify-between z-10">
                <Link href="/" className="flex items-center gap-2 no-underline">
                    <Logo logoText="MP" size="md" />
                </Link>
                <ThemeToggle />
            </header>

            <main className="flex-1 flex items-center justify-center px-6 py-16 z-10">
                <div className="w-full max-w-sm">
                    <div className="text-center mb-8">
                        <span className="font-mono text-xs font-semibold tracking-widest uppercase text-accent mb-3 inline-block px-3 py-1 rounded-full bg-accent-soft border border-accent/25">
                            {step === "mfa" ? "2FA" : "CMS"}
                        </span>
                        <h1 className="text-3xl font-bold tracking-tight text-foreground mt-3">
                            {step === "mfa" ? (useRecoveryMode ? "Recovery code" : "Verify identity") : "Welcome back"}
                        </h1>
                        <p className="text-text-muted text-sm mt-2">
                            {step === "mfa"
                                ? useRecoveryMode
                                    ? "Enter one of your single-use backup codes."
                                    : "Enter the 6-digit code from your authenticator app."
                                : "Sign in to manage your portfolio content."}
                        </p>
                    </div>

                    {step === "credentials" ? (
                        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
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
                                        className="absolute right-0 top-1/2 -translate-y-1/2 p-2 text-text-muted hover:text-foreground transition-colors duration-200 cursor-pointer"
                                        aria-label={showPassword ? "Hide password" : "Show password"}
                                    >
                                        {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                                    </button>
                                </div>
                            </div>

                            {error && <p className="text-red-500 text-xs font-medium">{error}</p>}

                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="inline-flex items-center justify-center gap-2 bg-accent hover:bg-accent-hover disabled:bg-accent/50 disabled:cursor-not-allowed text-text-inverse font-semibold text-sm px-6 py-3 transition-all duration-200 mt-2 w-full cursor-pointer"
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
                    ) : (
                        <form onSubmit={handleMfaSubmit} className="flex flex-col gap-5">
                            {useRecoveryMode ? (
                                <div className="flex flex-col gap-2">
                                    <label
                                        htmlFor="cms-recovery-code"
                                        className="font-mono text-[10px] font-semibold tracking-widest uppercase text-text-muted"
                                    >
                                        Recovery Code
                                    </label>
                                    <input
                                        id="cms-recovery-code"
                                        type="text"
                                        value={recoveryCode}
                                        onChange={(e) => setRecoveryCode(e.target.value.toUpperCase())}
                                        placeholder="ABCD-EFGH"
                                        required
                                        autoFocus
                                        autoComplete="off"
                                        className="w-full bg-transparent border-b border-border-custom py-2.5 font-mono uppercase tracking-widest text-foreground placeholder:text-text-muted/50 focus:outline-none focus:border-accent transition-colors duration-200 text-sm"
                                    />
                                </div>
                            ) : (
                                <div className="py-1">
                                    <OtpCodeInput
                                        value={otpCode}
                                        onChange={(val) => {
                                            setOtpCode(val);
                                            if (error) setError("");
                                        }}
                                        onComplete={(val) => submitMfaCode(val)}
                                        disabled={isSubmitting}
                                        hasError={Boolean(error)}
                                        autoFocus
                                        idPrefix="login-otp"
                                    />
                                </div>
                            )}

                            {error && <p className="text-red-500 text-xs font-medium">{error}</p>}

                            <button
                                type="submit"
                                disabled={isSubmitting || (useRecoveryMode ? recoveryCode.trim().length < 6 : otpCode.length !== 6)}
                                className="inline-flex items-center justify-center gap-2 bg-accent hover:bg-accent-hover disabled:bg-accent/50 disabled:cursor-not-allowed text-text-inverse font-semibold text-sm px-6 py-3 transition-all duration-200 mt-1 w-full cursor-pointer"
                            >
                                {isSubmitting ? (
                                    <>
                                        <div className="w-4 h-4 border-2 border-text-inverse border-t-transparent rounded-full animate-spin" />
                                        Verifying...
                                    </>
                                ) : (
                                    <>
                                        <ShieldCheck size={14} />
                                        Verify &amp; Sign in
                                    </>
                                )}
                            </button>

                            <div className="flex items-center justify-between pt-2 border-t border-border-custom text-xs">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setStep("credentials");
                                        setError("");
                                        setOtpCode("");
                                        setRecoveryCode("");
                                    }}
                                    className="inline-flex items-center gap-1 text-text-muted hover:text-foreground transition-colors cursor-pointer"
                                >
                                    <ArrowLeft size={13} />
                                    Back
                                </button>

                                <button
                                    type="button"
                                    onClick={() => {
                                        setUseRecoveryMode((v) => !v);
                                        setError("");
                                    }}
                                    className="text-accent hover:underline cursor-pointer"
                                >
                                    {useRecoveryMode ? "Use authenticator code" : "Use recovery code"}
                                </button>
                            </div>
                        </form>
                    )}
                </div>
            </main>

            <footer className="w-full py-6 text-center text-xs font-mono text-text-muted border-t border-border-custom z-10">
                Portfolio CMS — For admin use only
            </footer>
        </div>
    );
}
