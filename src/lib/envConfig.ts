/**
 * Authoritative, centralized environment configuration.
 * Single source of truth for all environment variables across server and client.
 */

// In standalone CLI scripts (e.g. tsx db/seed.ts), ensure .env is loaded.
if (typeof window === "undefined" && !process.env.DATABASE_URL) {
    try {
        // eslint-disable-next-line @typescript-eslint/no-require-imports
        const { loadEnvConfig } = require("@next/env");
        loadEnvConfig(process.cwd());
    } catch {
        // Ignore in non-Node or browser environments
    }
}

export const envConfig = {
    get database() {
        return {
            get url() {
                return process.env.DATABASE_URL || "";
            },
        };
    },
    get auth() {
        return {
            get jwtSecret() {
                return process.env.JWT_SECRET || "";
            },
            get adminEmail() {
                return process.env.ADMIN_EMAIL || "";
            },
            get adminPassword() {
                return process.env.ADMIN_PASSWORD || "";
            },
            get mfaEncryptionKey() {
                return process.env.MFA_ENCRYPTION_KEY || "";
            },
        };
    },
    get email() {
        return {
            get web3FormsKey() {
                return process.env.NEXT_PUBLIC_WEB3FORMS_KEY || "";
            },
        };
    },
    get cloudinary() {
        return {
            get cloudName() {
                return process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || "";
            },
            get apiKey() {
                return process.env.CLOUDINARY_API_KEY || "";
            },
            get apiSecret() {
                return process.env.CLOUDINARY_API_SECRET || "";
            },
            rootFolder: "portfolio-page",
        };
    },
    get site() {
        return {
            get url() {
                return process.env.NEXT_PUBLIC_SITE_URL || "";
            },
        };
    },
} as const;
