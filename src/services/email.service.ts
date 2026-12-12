/**
 * Centralized, reusable Email & Security Notification Service.
 * Provides unified email dispatching for portfolio contact messages,
 * security alerts, and administrative notifications.
 */

import type { DeviceTelemetry } from "@/features/auth/types";
import { envConfig } from "@/lib/envConfig";

export interface ContactMessagePayload {
    name: string;
    email: string;
    message: string;
    botcheck?: boolean;
}

export interface SecurityAlertPayload {
    attemptedEmail: string;
    telemetry: DeviceTelemetry;
    attempts: number;
    retryAfterSeconds: number;
}

export interface GenericEmailPayload {
    subject: string;
    fromName?: string;
    replyTo?: string;
    message: string;
}

export interface EmailServiceResult {
    success: boolean;
    message: string;
}

/**
 * Safely parses response text to JSON, avoiding SyntaxError on HTML error pages.
 */
async function parseResponseSafely(response: Response): Promise<{ ok: boolean; data: Record<string, unknown>; text: string }> {
    const text = await response.text();
    try {
        const data = JSON.parse(text);
        return { ok: response.ok, data, text };
    } catch {
        return {
            ok: false,
            data: { message: response.statusText || text.slice(0, 150) },
            text,
        };
    }
}

function formatDuration(seconds: number): string {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    if (mins === 0) return `${secs} seconds (${seconds}s)`;
    if (secs === 0) return `${mins} minutes (${seconds}s)`;
    return `${mins}m ${secs}s (${seconds}s)`;
}

/**
 * Formats structured incident message with comprehensive device & attacker telemetry.
 */
export function formatSecurityAlertMessage(payload: SecurityAlertPayload): {
    subject: string;
    message: string;
} {
    const { attemptedEmail, telemetry, attempts, retryAfterSeconds } = payload;
    const locationStr = telemetry.isLocalhost
        ? "Localhost / Loopback Environment (Non-routed)"
        : [telemetry.city, telemetry.region, telemetry.country, telemetry.continent].filter(Boolean).join(", ") || "Unknown Location";

    const subject = telemetry.isLocalhost
        ? "🚨 [SECURITY ALERT] CMS Rate Limit Exceeded on Localhost (::1)"
        : `🚨 [SECURITY ALERT] CMS Rate Limit Exceeded on ${telemetry.ip}`;

    const message = `
SECURITY INCIDENT: CMS LOGIN RATE LIMIT EXCEEDED
────────────────────────────────────────────────────────────────
A client has repeatedly failed authentication and triggered the
sliding-window rate limit barrier.

INCIDENT DETAILS:
• Targeted Account : ${attemptedEmail}
• Failed Attempts  : ${attempts} consecutive attempts
• Client IP        : ${telemetry.displayIp || telemetry.ip}
• Proxy Chain      : ${telemetry.proxyChain || "Direct"}
• Location         : ${locationStr}
• ASN / Network    : ${telemetry.asn ? `AS${telemetry.asn}` : "N/A (Local / Unrouted)"}
• Timezone         : ${telemetry.timezone || (telemetry.isLocalhost ? "Local System Timezone" : "Unknown")}
• Coordinates      : ${telemetry.latitude && telemetry.longitude ? `${telemetry.latitude}, ${telemetry.longitude}` : "N/A"}

DEVICE FINGERPRINT:
• Device Type      : ${telemetry.deviceType}
• Operating System : ${telemetry.os}
• Browser / Client : ${telemetry.browser}
• Language         : ${telemetry.language || "Unknown"}
• Raw User-Agent   : ${telemetry.userAgent}

SECURITY ACTION ENFORCED:
• The IP ${telemetry.ip} has been automatically locked out.
• Authentication attempts from this address are rejected for: ${formatDuration(retryAfterSeconds)}.
• Incident Timestamp: ${telemetry.timestamp}

ADMIN RECOVERY & MITIGATION:
• If this was you: Wait for the 15-minute window to expire or restart your local server to reset limits.
• If this was an attack: Consider blocking this IP at your DNS / CDN firewall level.
────────────────────────────────────────────────────────────────
Generated automatically by Portfolio CMS Security Sentinel.
`.trim();

    return { subject, message };
}

class EmailService {
    private get accessKey(): string {
        return envConfig.email.web3FormsKey;
    }

    /**
     * Dispatches a portfolio visitor contact inquiry.
     */
    async sendContactMessage(payload: ContactMessagePayload): Promise<EmailServiceResult> {
        const key = this.accessKey;
        if (!key) {
            console.error("[EmailService] WEB3FORMS access key is missing.");
            return {
                success: false,
                message: "Email dispatch service is temporarily unconfigured.",
            };
        }

        if (payload.botcheck) {
            return { success: true, message: "Message received." };
        }

        try {
            const response = await fetch("https://api.web3forms.com/submit", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Accept: "application/json",
                },
                body: JSON.stringify({
                    access_key: key,
                    subject: `Portfolio Message from ${payload.name}`,
                    from_name: "Portfolio Contact Form",
                    name: payload.name,
                    email: payload.email,
                    message: payload.message,
                }),
            });

            const parsed = await parseResponseSafely(response);

            if (parsed.ok && (parsed.data.success || response.status === 200)) {
                return {
                    success: true,
                    message: "Message sent successfully! I'll get back to you soon.",
                };
            }

            return {
                success: false,
                message: (parsed.data.message as string) || "Failed to deliver message.",
            };
        } catch (error) {
            console.error("[EmailService] Contact message dispatch failed:", error);
            return {
                success: false,
                message: "Network error occurred while sending message. Please try again later.",
            };
        }
    }

    /**
     * Dispatches an urgent security incident alert when CMS login rate limits are hit.
     */
    async sendRateLimitSecurityAlert(payload: SecurityAlertPayload): Promise<EmailServiceResult> {
        const key = this.accessKey;
        if (!key) {
            console.warn("[EmailService] WEB3FORMS access key missing; security alert not dispatched.");
            return { success: false, message: "Access key missing." };
        }

        const { subject, message } = formatSecurityAlertMessage(payload);

        try {
            const response = await fetch("https://api.web3forms.com/submit", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Accept: "application/json",
                },
                body: JSON.stringify({
                    access_key: key,
                    subject,
                    from_name: "Portfolio Security Sentinel",
                    name: "Security Sentinel",
                    email: envConfig.auth.adminEmail || "security-alerts@portfolio-cms.local",
                    message,
                }),
            });

            const parsed = await parseResponseSafely(response);
            return {
                success: parsed.ok,
                message: (parsed.data.message as string) || "Alert dispatched.",
            };
        } catch (error) {
            console.error("[EmailService] Security alert dispatch error:", error);
            return { success: false, message: "Failed to dispatch security alert." };
        }
    }

    /**
     * Generic reusable email dispatch for custom notifications, alerts, or activities.
     */
    async sendEmail(payload: GenericEmailPayload): Promise<EmailServiceResult> {
        const key = this.accessKey;
        if (!key) {
            return { success: false, message: "WEB3FORMS access key missing." };
        }

        try {
            const response = await fetch("https://api.web3forms.com/submit", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Accept: "application/json",
                },
                body: JSON.stringify({
                    access_key: key,
                    subject: payload.subject,
                    from_name: payload.fromName || "Portfolio Notification",
                    replyto: payload.replyTo,
                    message: payload.message,
                }),
            });

            const parsed = await parseResponseSafely(response);
            return {
                success: parsed.ok,
                message: (parsed.data.message as string) || "Email delivered.",
            };
        } catch (error) {
            console.error("[EmailService] Generic dispatch error:", error);
            return { success: false, message: "Delivery failed." };
        }
    }
}

export const emailService = new EmailService();

/**
 * Client-side browser dispatcher for Security Alerts.
 * Runs in the user's browser with real browser TLS to guarantee delivery
 * without being challenged by Cloudflare bot protection.
 */
export async function dispatchBrowserSecurityAlert(payload: SecurityAlertPayload, accessKey?: string): Promise<EmailServiceResult> {
    const key = accessKey || envConfig.email.web3FormsKey;
    if (!key) {
        return { success: false, message: "Access key missing." };
    }

    const { subject, message } = formatSecurityAlertMessage(payload);

    try {
        const response = await fetch("https://api.web3forms.com/submit", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Accept: "application/json",
            },
            body: JSON.stringify({
                access_key: key,
                subject,
                from_name: "Portfolio Security Sentinel",
                name: "Security Sentinel",
                email: envConfig.auth.adminEmail || "security-alerts@portfolio-cms.local",
                message,
            }),
        });

        const parsed = await parseResponseSafely(response);
        return {
            success: parsed.ok,
            message: (parsed.data.message as string) || "Alert dispatched from browser.",
        };
    } catch (error) {
        console.error("[EmailService] Browser security alert dispatch error:", error);
        return { success: false, message: "Failed to dispatch from browser." };
    }
}
