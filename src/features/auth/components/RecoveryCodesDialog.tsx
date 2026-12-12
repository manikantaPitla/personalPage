"use client";

import { AlertTriangle, Check, Copy, Download, KeyRound } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/Dialog";

interface RecoveryCodesDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    recoveryCodes: string[];
    copiedCodes: boolean;
    onCopyAll: () => void;
    onDownload: () => void;
}

export default function RecoveryCodesDialog({ open, onOpenChange, recoveryCodes, copiedCodes, onCopyAll, onDownload }: RecoveryCodesDialogProps) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-md bg-surface border border-border-custom p-6">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2 text-base font-bold">
                        <span className="w-8 h-8 rounded-lg bg-emerald-500/15 text-emerald-500 border border-emerald-500/25 flex items-center justify-center">
                            <KeyRound size={16} />
                        </span>
                        Save Your Backup Recovery Codes
                    </DialogTitle>
                    <DialogDescription className="text-xs text-text-muted">
                        Store these single-use codes safely. For security, they cannot be viewed again after closing this window.
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-4 pt-1">
                    <div className="p-3 rounded-xl border border-amber-500/25 bg-amber-500/10 flex items-center gap-2.5 text-[11px] text-foreground">
                        <AlertTriangle size={15} className="text-amber-500 flex-shrink-0" />
                        <span>Each code works once if your authenticator device is unavailable.</span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 p-3.5 rounded-xl border border-border-custom bg-background/60">
                        {recoveryCodes.map((code) => (
                            <div
                                key={code}
                                className="px-3 py-2 rounded-lg bg-surface border border-border-custom/70 font-mono text-xs font-semibold text-center tracking-wider text-foreground select-all"
                            >
                                {code}
                            </div>
                        ))}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <div className="flex items-center gap-2">
                            <Button variant="outline" size="sm" onClick={onCopyAll}>
                                {copiedCodes ? <Check size={13} className="text-emerald-500" /> : <Copy size={13} />}
                                {copiedCodes ? "Copied" : "Copy All"}
                            </Button>
                            <Button variant="outline" size="sm" onClick={onDownload}>
                                <Download size={13} />
                                Download .txt
                            </Button>
                        </div>
                        <Button onClick={() => onOpenChange(false)}>I&apos;ve Saved Them</Button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
