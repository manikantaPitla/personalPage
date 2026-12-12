"use client";

import { useEffect, useState } from "react";
import { KeyRound, Loader2, RefreshCw, ShieldAlert, ShieldCheck, ShieldOff, Smartphone } from "lucide-react";
import { toast } from "sonner";
import CMSCard from "@/components/cms/CMSCard";
import { Button } from "@/components/ui/Button";
import { useCopyToClipboard } from "@/hooks/useCopyToClipboard";
import MfaSetupDialog from "./MfaSetupDialog";
import RecoveryCodesDialog from "./RecoveryCodesDialog";
import MfaActionDialog from "./MfaActionDialog";
import type { MfaEnrollmentSetup, MfaModalMode, MfaStatus } from "../types";

export default function MfaSettingsCard({ embedded = false }: { embedded?: boolean }) {
    const [status, setStatus] = useState<MfaStatus | null>(null);
    const [loading, setLoading] = useState(true);
    const [modalMode, setModalMode] = useState<MfaModalMode>(null);

    const [setupData, setSetupData] = useState<MfaEnrollmentSetup | null>(null);
    const [setupLoading, setSetupLoading] = useState(false);

    const [password, setPassword] = useState("");
    const [otpCode, setOtpCode] = useState("");
    const [recoveryInput, setRecoveryInput] = useState("");
    const [disableUseRecovery, setDisableUseRecovery] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [modalError, setModalError] = useState("");

    const [recoveryCodes, setRecoveryCodes] = useState<string[]>([]);
    const { copiedKey, copy } = useCopyToClipboard();

    const fetchStatus = async () => {
        try {
            const res = await fetch("/api/auth/mfa/status", { cache: "no-store" });
            if (res.ok) {
                setStatus(await res.json());
            }
        } catch {
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        let active = true;
        fetch("/api/auth/mfa/status", { cache: "no-store" })
            .then((res) => (res.ok ? res.json() : null))
            .then((data: MfaStatus | null) => {
                if (active && data) setStatus(data);
            })
            .catch(() => {})
            .finally(() => {
                if (active) setLoading(false);
            });
        return () => {
            active = false;
        };
    }, []);

    const resetCredentialsState = () => {
        setPassword("");
        setOtpCode("");
        setRecoveryInput("");
        setDisableUseRecovery(false);
        setModalError("");
    };

    const startEnrollment = async () => {
        resetCredentialsState();
        setSetupData(null);
        setModalMode("setup");
        setSetupLoading(true);
        try {
            const res = await fetch("/api/auth/mfa/setup", { method: "POST" });
            const data = await res.json();
            if (!res.ok) {
                setModalError(data.error || "Failed to generate QR setup.");
                return;
            }
            setSetupData(data);
        } catch {
            setModalError("Network error while preparing authenticator setup.");
        } finally {
            setSetupLoading(false);
        }
    };

    const handleEnableSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setModalError("");
        setSubmitting(true);
        try {
            const res = await fetch("/api/auth/mfa/enable", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ password, code: otpCode }),
            });
            const data = await res.json();
            if (!res.ok) {
                setModalError(data.error || "Verification failed.");
                return;
            }
            setRecoveryCodes(data.recoveryCodes);
            resetCredentialsState();
            setModalMode("recovery-vault");
            await fetchStatus();
            toast.success("Two-factor authentication enabled", {
                description: "Save your single-use backup recovery codes in a secure place.",
            });
        } catch {
            setModalError("Unexpected error while enabling 2FA.");
        } finally {
            setSubmitting(false);
        }
    };

    const handleManageActionSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setModalError("");
        setSubmitting(true);
        const isDisable = modalMode === "disable";

        try {
            const res = await fetch(isDisable ? "/api/auth/mfa/disable" : "/api/auth/mfa/recovery-codes", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(
                    isDisable
                        ? {
                              password,
                              code: disableUseRecovery ? recoveryInput.trim() : otpCode,
                              mode: disableUseRecovery ? "recovery" : "totp",
                          }
                        : { password, code: otpCode }
                ),
            });
            const data = await res.json();
            if (!res.ok) {
                setModalError(data.error || "Request failed.");
                return;
            }

            if (isDisable) {
                resetCredentialsState();
                setModalMode(null);
                await fetchStatus();
                toast.success("Two-factor authentication disabled");
            } else {
                setRecoveryCodes(data.recoveryCodes);
                resetCredentialsState();
                setModalMode("recovery-vault");
                await fetchStatus();
                toast.success("Recovery codes regenerated", {
                    description: "Previous unused recovery codes are no longer valid.",
                });
            }
        } catch {
            setModalError("Unexpected network error.");
        } finally {
            setSubmitting(false);
        }
    };

    const downloadRecoveryCodes = () => {
        if (recoveryCodes.length === 0) return;
        const content = [
            "Portfolio CMS — Backup Recovery Codes",
            `Account: ${status?.email}`,
            `Generated: ${new Date().toISOString()}`,
            "",
            "Each code can only be used once if you lose access to your authenticator app:",
            "",
            ...recoveryCodes.map((c, idx) => `${idx + 1}. ${c}`),
        ].join("\n");
        const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "portfolio-cms-recovery-codes.txt";
        a.click();
        URL.revokeObjectURL(url);
    };

    const formattedEnabledDate = status?.enabledAt
        ? new Date(status.enabledAt).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })
        : null;

    return (
        <>
            <CMSCard
                variant={embedded ? "section" : "default"}
                title={
                    <span className="inline-flex items-center gap-2">
                        <ShieldCheck size={16} className="text-accent" />
                        <span>Account Security &amp; Two-Factor Authentication</span>
                    </span>
                }
                description="Require a time-based 6-digit authenticator code alongside your password when signing into CMS."
                action={
                    status ? (
                        <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-mono text-[10px] font-semibold uppercase tracking-wider border ${
                                status.enabled
                                    ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/25"
                                    : "bg-amber-500/10 text-amber-500 border-amber-500/25"
                            }`}
                        >
                            <span className={`w-1.5 h-1.5 rounded-full ${status.enabled ? "bg-emerald-500" : "bg-amber-500"}`} />
                            {status.enabled ? "2FA Active" : "Password Only"}
                        </span>
                    ) : null
                }
            >
                {loading ? (
                    <div className="flex items-center gap-2.5 py-4 text-xs text-text-muted">
                        <Loader2 size={15} className="animate-spin text-accent" />
                        <span>Checking authentication security status...</span>
                    </div>
                ) : !status ? (
                    <p className="text-xs text-text-muted">Unable to load security status right now. Refresh the page to retry.</p>
                ) : status.enabled ? (
                    <div className="space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                            <div className="p-4 rounded-xl border border-emerald-500/20 bg-emerald-500/[0.04] flex items-start gap-3">
                                <div className="w-9 h-9 rounded-lg bg-emerald-500/15 text-emerald-500 flex items-center justify-center flex-shrink-0">
                                    <Smartphone size={18} />
                                </div>
                                <div className="min-w-0">
                                    <p className="text-xs font-semibold text-foreground">Authenticator App (TOTP)</p>
                                    <p className="text-[11px] text-text-muted mt-0.5 leading-relaxed">
                                        {formattedEnabledDate ? `Enabled on ${formattedEnabledDate} for ${status.email}` : `Active for ${status.email}`}
                                    </p>
                                </div>
                            </div>

                            <div
                                className={`p-4 rounded-xl border flex items-start gap-3 ${
                                    status.remainingRecoveryCodes <= 2 ? "border-amber-500/30 bg-amber-500/[0.05]" : "border-border-custom bg-background/50"
                                }`}
                            >
                                <div
                                    className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${
                                        status.remainingRecoveryCodes <= 2 ? "bg-amber-500/15 text-amber-500" : "bg-accent-soft text-accent"
                                    }`}
                                >
                                    <KeyRound size={18} />
                                </div>
                                <div className="min-w-0">
                                    <p className="text-xs font-semibold text-foreground">Backup Recovery Codes</p>
                                    <p className="text-[11px] text-text-muted mt-0.5 leading-relaxed">
                                        <span className="font-mono font-semibold text-foreground">{status.remainingRecoveryCodes}</span> unused single-use{" "}
                                        {status.remainingRecoveryCodes === 1 ? "code" : "codes"} remaining
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                            <p className="text-[11px] text-text-muted">Regenerating codes invalidates any previously saved unused backup codes.</p>
                            <div className="flex items-center gap-2.5 flex-wrap">
                                <Button
                                    variant="outline"
                                    onClick={() => {
                                        resetCredentialsState();
                                        setModalMode("regenerate");
                                    }}
                                >
                                    <RefreshCw size={13} />
                                    Regenerate Codes
                                </Button>
                                <Button
                                    variant="danger"
                                    onClick={() => {
                                        resetCredentialsState();
                                        setModalMode("disable");
                                    }}
                                >
                                    <ShieldOff size={13} />
                                    Disable 2FA
                                </Button>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {!status.encryptionConfigured && (
                            <div className="p-3.5 rounded-xl border border-amber-500/30 bg-amber-500/10 flex items-start gap-2.5">
                                <ShieldAlert size={16} className="text-amber-500 flex-shrink-0 mt-0.5" />
                                <div className="text-xs text-foreground space-y-1">
                                    <p className="font-semibold">Server encryption key required before enabling 2FA</p>
                                    <p className="text-[11px] text-text-muted leading-relaxed">
                                        Add{" "}
                                        <code className="px-1.5 py-0.5 rounded bg-background border border-border-custom font-mono">MFA_ENCRYPTION_KEY</code>{" "}
                                        (64-character hex string) to your environment variables locally and on Vercel to encrypt authenticator secrets.
                                    </p>
                                </div>
                            </div>
                        )}

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <div className="p-3.5 rounded-xl border border-border-custom bg-background/40">
                                <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-accent">01 · Scan QR</span>
                                <p className="text-xs font-semibold text-foreground mt-1">Link Authenticator</p>
                                <p className="text-[11px] text-text-muted mt-0.5 leading-relaxed">Use Google Authenticator, 1Password, or Bitwarden.</p>
                            </div>
                            <div className="p-3.5 rounded-xl border border-border-custom bg-background/40">
                                <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-accent">02 · Verify</span>
                                <p className="text-xs font-semibold text-foreground mt-1">Confirm 6-Digit Code</p>
                                <p className="text-[11px] text-text-muted mt-0.5 leading-relaxed">Ensures your app clock and secret match cleanly.</p>
                            </div>
                            <div className="p-3.5 rounded-xl border border-border-custom bg-background/40">
                                <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-accent">03 · Backup</span>
                                <p className="text-xs font-semibold text-foreground mt-1">Store Recovery Codes</p>
                                <p className="text-[11px] text-text-muted mt-0.5 leading-relaxed">Receive 8 single-use codes in case you switch phones.</p>
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                            <p className="text-[11px] text-text-muted">Your email &amp; password sign-in stays active as Step 1 of login.</p>
                            <Button disabled={!status.encryptionConfigured} onClick={startEnrollment}>
                                <ShieldCheck size={14} />
                                Enable 2FA
                            </Button>
                        </div>
                    </div>
                )}
            </CMSCard>

            <MfaSetupDialog
                open={modalMode === "setup"}
                onOpenChange={(open) => !open && setModalMode(null)}
                setupLoading={setupLoading}
                setupData={setupData}
                password={password}
                onPasswordChange={setPassword}
                otpCode={otpCode}
                onOtpCodeChange={setOtpCode}
                error={modalError}
                submitting={submitting}
                copiedManualKey={copiedKey === "manual-key"}
                onCopyManualKey={() => setupData?.manualKey && void copy(setupData.manualKey, "manual-key")}
                onSubmit={handleEnableSubmit}
            />

            <RecoveryCodesDialog
                open={modalMode === "recovery-vault"}
                onOpenChange={(open) => !open && setModalMode(null)}
                recoveryCodes={recoveryCodes}
                copiedCodes={copiedKey === "recovery-codes"}
                onCopyAll={() => recoveryCodes.length > 0 && void copy(recoveryCodes.join("\n"), "recovery-codes")}
                onDownload={downloadRecoveryCodes}
            />

            <MfaActionDialog
                mode={modalMode === "disable" || modalMode === "regenerate" ? modalMode : null}
                onOpenChange={(open) => !open && setModalMode(null)}
                password={password}
                onPasswordChange={setPassword}
                otpCode={otpCode}
                onOtpCodeChange={setOtpCode}
                recoveryInput={recoveryInput}
                onRecoveryInputChange={setRecoveryInput}
                useRecoveryCode={disableUseRecovery}
                onToggleRecoveryCode={() => {
                    setDisableUseRecovery((v) => !v);
                    setModalError("");
                }}
                error={modalError}
                submitting={submitting}
                onSubmit={handleManageActionSubmit}
            />
        </>
    );
}
