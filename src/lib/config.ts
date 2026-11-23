/**
 * Centralized environment and site configuration.
 * Validates required variables and provides typed access across server and client.
 */

export const serverConfig = {
  get databaseUrl(): string {
    return process.env.DATABASE_URL || "";
  },

  get jwtSecret(): string {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
      throw new Error(
        "CRITICAL SECURITY CONFIGURATION ERROR: JWT_SECRET environment variable is missing. You must define JWT_SECRET in your .env or deployment environment."
      );
    }
    return secret;
  },

  cloudinary: {
    get cloudName(): string {
      return (
        process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || process.env.CLOUDINARY_CLOUD_NAME || ""
      );
    },
    get apiKey(): string {
      return process.env.CLOUDINARY_API_KEY || "";
    },
    get apiSecret(): string {
      return process.env.CLOUDINARY_API_SECRET || "";
    },
    rootFolder: "portfolio-page",
  },
} as const;

export const clientConfig = {
  web3FormsKey: process.env.NEXT_PUBLIC_WEB3FORMS_KEY || "",
  cloudinaryCloudName: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || "",
  siteUrl: "https://manikantapitla.in",
  cloudinaryRootFolder: "portfolio-page",
} as const;
