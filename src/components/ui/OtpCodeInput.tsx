"use client";

import { useRef, type ClipboardEvent, type KeyboardEvent } from "react";

interface OtpCodeInputProps {
    value: string;
    onChange: (value: string) => void;
    onComplete?: (value: string) => void;
    disabled?: boolean;
    hasError?: boolean;
    autoFocus?: boolean;
    idPrefix?: string;
}

export default function OtpCodeInput({
    value,
    onChange,
    onComplete,
    disabled = false,
    hasError = false,
    autoFocus = false,
    idPrefix = "otp",
}: OtpCodeInputProps) {
    const inputRefs = useRef<Array<HTMLInputElement | null>>([]);
    const digits = Array.from({ length: 6 }, (_, i) => value[i] ?? "");

    const focusAt = (index: number) => {
        const clamped = Math.max(0, Math.min(5, index));
        inputRefs.current[clamped]?.focus();
        inputRefs.current[clamped]?.select();
    };

    const commitValue = (next: string) => {
        onChange(next);
        if (next.length === 6 && onComplete) {
            onComplete(next);
        }
    };

    const handleDigitChange = (index: number, raw: string) => {
        const cleaned = raw.replace(/\D/g, "");
        if (!cleaned) {
            const nextDigits = [...digits];
            nextDigits[index] = "";
            commitValue(nextDigits.join(""));
            return;
        }

        if (cleaned.length > 1) {
            const merged = cleaned.slice(0, 6);
            commitValue(merged);
            focusAt(Math.min(merged.length, 5));
            return;
        }

        const nextDigits = [...digits];
        nextDigits[index] = cleaned;
        const nextValue = nextDigits.join("");
        commitValue(nextValue);
        if (index < 5) {
            focusAt(index + 1);
        }
    };

    const handleKeyDown = (index: number, e: KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Backspace") {
            e.preventDefault();
            const nextDigits = [...digits];
            if (nextDigits[index]) {
                nextDigits[index] = "";
                commitValue(nextDigits.join(""));
            } else if (index > 0) {
                nextDigits[index - 1] = "";
                commitValue(nextDigits.join(""));
                focusAt(index - 1);
            }
            return;
        }

        if (e.key === "ArrowLeft" && index > 0) {
            e.preventDefault();
            focusAt(index - 1);
        } else if (e.key === "ArrowRight" && index < 5) {
            e.preventDefault();
            focusAt(index + 1);
        }
    };

    const handlePaste = (e: ClipboardEvent<HTMLInputElement>) => {
        e.preventDefault();
        const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
        if (!pasted) return;
        commitValue(pasted);
        focusAt(Math.min(pasted.length, 5));
    };

    return (
        <div className="flex items-center justify-center gap-1.5 sm:gap-2" role="group" aria-label="6-digit verification code">
            {digits.map((digit, index) => (
                <div key={index} className="contents">
                    {index === 3 && <span className="text-text-muted/60 font-mono text-sm px-0.5 select-none">-</span>}
                    <input
                        id={`${idPrefix}-${index}`}
                        ref={(el) => {
                            inputRefs.current[index] = el;
                        }}
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        autoComplete={index === 0 ? "one-time-code" : "off"}
                        maxLength={6}
                        value={digit}
                        disabled={disabled}
                        autoFocus={autoFocus && index === 0}
                        aria-label={`Digit ${index + 1} of 6`}
                        onChange={(e) => handleDigitChange(index, e.target.value)}
                        onKeyDown={(e) => handleKeyDown(index, e)}
                        onPaste={handlePaste}
                        onFocus={(e) => e.target.select()}
                        className={`w-10 h-12 sm:w-11 sm:h-13 rounded-xl border bg-background text-center font-mono text-lg font-bold tracking-wider text-foreground transition-all duration-150 focus:outline-none focus:ring-2 disabled:opacity-50 ${
                            hasError
                                ? "border-red-500/70 focus:border-red-500 focus:ring-red-500/20"
                                : digit
                                  ? "border-accent/60 focus:border-accent focus:ring-accent/20"
                                  : "border-border-custom focus:border-accent focus:ring-accent/20"
                        }`}
                    />
                </div>
            ))}
        </div>
    );
}
