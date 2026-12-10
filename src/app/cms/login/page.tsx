"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Eye, EyeOff, LogIn } from "lucide-react";
import FormField from "@/components/cms/FormField";
import Button from "@/components/cms/ui/Button";
import IconButton from "@/components/cms/ui/IconButton";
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
            dispatchBrowserSecurityAlert(data.alertData).catch((err) =>
              console.error("[CMS Security] Client alert dispatch error:", err)
            );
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
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-5">
        <a href="/" className="flex items-center no-underline">
          <Image
            src="/logo-white.svg"
            alt="Manikanta Pitla"
            width={120}
            height={40}
            style={{ width: "auto" }}
            className="hidden h-8 dark:block"
          />
          <Image
            src="/logo-dark.svg"
            alt="Manikanta Pitla"
            width={120}
            height={40}
            style={{ width: "auto" }}
            className="block h-8 dark:hidden"
          />
        </a>
        <ThemeToggle />
      </header>

      <main className="flex flex-1 items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          <div className="mb-6 text-center">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">Sign in</h1>
            <p className="mt-1.5 text-[13px] text-text-muted">
              Use your admin account to manage your site.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="card space-y-4 p-6">
            <FormField
              label="Email"
              id="cms-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              required
              autoComplete="email"
            />
            <FormField
              label="Password"
              id="cms-password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Your password"
              required
              autoComplete="current-password"
              rightAction={
                <IconButton
                  label={showPassword ? "Hide password" : "Show password"}
                  icon={showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  onClick={() => setShowPassword((value) => !value)}
                />
              }
            />

            {error && (
              <p role="alert" className="text-xs font-medium text-red-500">
                {error}
              </p>
            )}

            <Button
              type="submit"
              variant="primary"
              className="w-full"
              loading={isSubmitting}
              icon={isSubmitting ? undefined : <LogIn size={14} />}
            >
              {isSubmitting ? "Signing in…" : "Sign in"}
            </Button>
          </form>
        </div>
      </main>

      <footer className="py-5 text-center text-xs text-text-muted">Admin access only</footer>
    </div>
  );
}
