"use client";

import { RefreshCw, ShieldOff } from "lucide-react";
import FormField from "@/components/cms/FormField";
import OtpCodeInput from "@/components/ui/OtpCodeInput";
import { Button } from "@/components/ui/Button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/Dialog";

interface MfaActionDialogProps {
    mode: "disable" | "regenerate" | null;
    onOpenChange: (open: boolean) => void;
    password: string;
    onPasswordChange: (value: string) => void;
    otpCode: string;
    onOtpCodeChange: (value: string) => void;
    recoveryInput: string;
    onRecoveryInputChange: (value: string) => void;
    useRecoveryCode: boolean;
    onToggleRecoveryCode: () => void;
    error: string;
    submitting: boolean;
    onSubmit: (e: React.FormEvent) => void;
}

export default function MfaActionDialog({
    mode,
    onOpenChange,
    password,
    onPasswordChange,
    otpCode,
    onOtpCodeChange,
    recoveryInput,
    onRecoveryInputChange,
    useRecoveryCode,
    onToggleRecoveryCode,
    error,
    submitting,
    onSubmit,
}: MfaActionDialogProps) {
    const isDisable = mode === "disable";
    const canSubmit = Boolean(password) && (isDisable && useRecoveryCode ? recoveryInput.trim().length >= 6 : otpCode.length === 6);

    return (
        <Dialog open={mode !== null} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-md bg-surface border border-border-custom p-6">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2 text-base font-bold">
                        <span
                            className={`w-8 h-8 rounded-lg flex items-center justify-center border ${
                                isDisable ? "bg-red-500/10 text-red-500 border-red-500/25" : "bg-accent-soft text-accent border-accent/25"
                            }`}
                        >
                            {isDisable ? <ShieldOff size={16} /> : <RefreshCw size={16} />}
                        </span>
                        {isDisable ? "Disable Two-Factor Authentication" : "Regenerate Recovery Codes"}
                    </DialogTitle>
                    <DialogDescription className="text-xs text-text-muted">
                        {isDisable
                            ? "Confirm your password and authenticator code to remove 2FA protection from this CMS account."
                            : "Confirm your identity to generate 8 fresh backup codes. Existing unused codes will stop working."}
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={onSubmit} className="space-y-4 pt-1">
                    <FormField
                        label="Current Password"
                        type="password"
                        value={password}
                        onChange={(e) => onPasswordChange(e.target.value)}
                        placeholder="Enter account password"
                        required
                        autoComplete="current-password"
                    />

                    {isDisable && useRecoveryCode ? (
                        <FormField
                            label="Backup Recovery Code"
                            value={recoveryInput}
                            onChange={(e) => onRecoveryInputChange(e.target.value.toUpperCase())}
                            placeholder="ABCD-EFGH"
                            required
                            className="font-mono uppercase tracking-wider"
                        />
                    ) : (
                        <div className="space-y-2">
                            <label className="font-mono text-[10px] font-semibold tracking-widest uppercase text-text-muted block">
                                6-Digit Authenticator Code
                            </label>
                            <OtpCodeInput value={otpCode} onChange={onOtpCodeChange} hasError={Boolean(error)} disabled={submitting} idPrefix="manage-otp" />
                        </div>
                    )}

                    {isDisable && (
                        <button type="button" onClick={onToggleRecoveryCode} className="text-[11px] font-medium text-accent hover:underline cursor-pointer">
                            {useRecoveryCode ? "Use 6-digit authenticator code instead" : "Use a backup recovery code instead"}
                        </button>
                    )}

                    {error && <p className="text-xs font-medium text-red-500 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">{error}</p>}

                    <div className="flex items-center justify-end gap-2.5 pt-2">
                        <Button variant="outline" onClick={() => onOpenChange(false)}>
                            Cancel
                        </Button>
                        <Button type="submit" variant={isDisable ? "danger" : "primary"} loading={submitting} disabled={!canSubmit}>
                            {isDisable ? "Disable 2FA" : "Generate New Codes"}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}
