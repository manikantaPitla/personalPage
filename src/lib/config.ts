import { envConfig } from "./envConfig";

export { envConfig };

export const serverConfig = {
    get databaseUrl(): string {
        return envConfig.database.url;
    },
    get jwtSecret(): string {
        return envConfig.auth.jwtSecret;
    },
    cloudinary: envConfig.cloudinary,
} as const;

export const clientConfig = {
    web3FormsKey: envConfig.email.web3FormsKey,
    cloudinaryCloudName: envConfig.cloudinary.cloudName,
    siteUrl: envConfig.site.url,
    cloudinaryRootFolder: envConfig.cloudinary.rootFolder,
} as const;
