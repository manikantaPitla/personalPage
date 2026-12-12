export type TokenPurpose = "cms_session" | "mfa_challenge" | "mfa_setup";

export interface SessionPayload {
    sub: string;
    email: string;
    purpose: "cms_session";
    iat?: number;
    exp?: number;
}

export interface MfaChallengePayload {
    sub: string;
    email: string;
    purpose: "mfa_challenge";
    iat?: number;
    exp?: number;
}

export interface MfaSetupTokenPayload {
    sub: string;
    encryptedSecret: string;
    purpose: "mfa_setup";
    iat?: number;
    exp?: number;
}

export interface MfaStatus {
    enabled: boolean;
    enabledAt: string | null;
    remainingRecoveryCodes: number;
    encryptionConfigured: boolean;
    email: string;
}

export interface MfaEnrollmentSetup {
    qrDataUrl: string;
    manualKey: string;
    issuer: string;
    accountName: string;
}

export type MfaModalMode = null | "setup" | "recovery-vault" | "regenerate" | "disable";

export interface DeviceTelemetry {
    ip: string;
    displayIp: string;
    isLocalhost: boolean;
    proxyChain?: string;
    city?: string;
    region?: string;
    country?: string;
    continent?: string;
    asn?: string;
    timezone?: string;
    latitude?: string;
    longitude?: string;
    userAgent: string;
    os: string;
    browser: string;
    deviceType: "Desktop" | "Mobile" | "Tablet" | "Bot/Script" | "Unknown";
    language?: string;
    timestamp: string;
}
