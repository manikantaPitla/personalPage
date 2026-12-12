"use client";

import { Check, Copy, Loader2, ShieldCheck, Smartphone } from "lucide-react";
import FormField from "@/components/cms/FormField";
import OtpCodeInput from "@/components/ui/OtpCodeInput";
import { Button } from "@/components/ui/Button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/Dialog";
import type { MfaEnrollmentSetup } from "../types";

interface MfaSetupDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    setupLoading: boolean;
    setupData: MfaEnrollmentSetup | null;
    password: string;
    onPasswordChange: (value: string) => void;
    otpCode: string;
    onOtpCodeChange: (value: string) => void;
    error: string;
    submitting: boolean;
    copiedManualKey: boolean;
    onCopyManualKey: () => void;
    onSubmit: (e: React.FormEvent) => void;
}

export default function MfaSetupDialog({
    open,
    onOpenChange,
    setupLoading,
    setupData,
    password,
    onPasswordChange,
    otpCode,
    onOtpCodeChange,
    error,
    submitting,
    copiedManualKey,
    onCopyManualKey,
    onSubmit,
}: MfaSetupDialogProps) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-xl bg-surface border border-border-custom p-6">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2 text-base font-bold">
                        <span className="w-8 h-8 rounded-lg bg-accent-soft text-accent border border-accent/25 flex items-center justify-center">
                            <Smartphone size={16} />
                        </span>
                        Set Up Two-Factor Authentication
                    </DialogTitle>
                    <DialogDescription className="text-xs text-text-muted">
                        Scan the QR code with your authenticator app, then confirm with your password and a 6-digit code.
                    </DialogDescription>
                </DialogHeader>

                {setupLoading ? (
                    <div className="py-12 flex flex-col items-center justify-center gap-3 text-xs text-text-muted">
                        <Loader2 size={22} className="animate-spin text-accent" />
                        <span>Generating encrypted TOTP secret...</span>
                    </div>
                ) : setupData ? (
                    <form onSubmit={onSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2 items-start">
                        <div className="flex flex-col items-center p-4 rounded-xl border border-border-custom bg-background/50 space-y-3">
                            <div className="p-2.5 bg-white rounded-xl border border-border-custom shadow-xs">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={setupData.qrDataUrl} alt="Authenticator QR Code" className="w-40 h-40 block" />
                            </div>
                            <div className="w-full space-y-1.5">
                                <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-text-muted block text-center">
                                    Manual Entry Key
                                </span>
                                <div className="flex items-center gap-1.5 p-2 rounded-lg border border-border-custom bg-surface">
                                    <code className="flex-1 text-[11px] font-mono text-foreground break-all select-all text-center">{setupData.manualKey}</code>
                                    <button
                                        type="button"
                                        onClick={onCopyManualKey}
                                        className="p-1.5 rounded-md text-text-muted hover:text-accent hover:bg-accent-soft transition-colors cursor-pointer flex-shrink-0"
                                        title="Copy setup key"
                                        aria-label="Copy setup key"
                                    >
                                        {copiedManualKey ? <Check size={13} className="text-emerald-500" /> : <Copy size={13} />}
                                    </button>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <FormField
                                label="Current Password"
                                type="password"
                                value={password}
                                onChange={(e) => onPasswordChange(e.target.value)}
                                placeholder="Confirm account password"
                                required
                                autoComplete="current-password"
                            />

                            <div className="space-y-2">
                                <label className="font-mono text-[10px] font-semibold tracking-widest uppercase text-text-muted block">
                                    6-Digit Verification Code
                                </label>
                                <OtpCodeInput value={otpCode} onChange={onOtpCodeChange} hasError={Boolean(error)} disabled={submitting} idPrefix="setup-otp" />
                            </div>

                            {error && <p className="text-xs font-medium text-red-500 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">{error}</p>}

                            <div className="flex items-center justify-end gap-2.5 pt-2">
                                <Button variant="outline" onClick={() => onOpenChange(false)}>
                                    Cancel
                                </Button>
                                <Button type="submit" loading={submitting} disabled={!password || otpCode.length !== 6}>
                                    {!submitting && <ShieldCheck size={14} />}
                                    Verify &amp; Enable
                                </Button>
                            </div>
                        </div>
                    </form>
                ) : (
                    <div className="space-y-4 py-2">
                        {error && <p className="text-xs font-medium text-red-500 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">{error}</p>}
                        <div className="flex justify-end">
                            <Button variant="outline" onClick={() => onOpenChange(false)}>
                                Close
                            </Button>
                        </div>
                    </div>
                )}
            </DialogContent>
        </Dialog>
    );
}
