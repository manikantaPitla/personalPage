/**
 * Telemetry and device intelligence extraction utility.
 * Extracts network, geographic, and client device metadata from HTTP requests.
 */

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

export function extractClientIp(request: Request): string {
    const forwarded = request.headers.get("x-forwarded-for");
    if (forwarded) {
        return forwarded.split(",")[0].trim();
    }
    return request.headers.get("cf-connecting-ip") || request.headers.get("x-real-ip") || "127.0.0.1";
}

export function parseUserAgent(uaString: string): {
    os: string;
    browser: string;
    deviceType: DeviceTelemetry["deviceType"];
} {
    const ua = uaString.toLowerCase();

    // Detect Automated Scrapers / CLI Tools / Bots
    if (
        ua.includes("curl") ||
        ua.includes("python") ||
        ua.includes("postman") ||
        ua.includes("insomnia") ||
        ua.includes("wget") ||
        ua.includes("httpclient") ||
        ua.includes("bot") ||
        ua.includes("crawl") ||
        ua.includes("spider")
    ) {
        let botName = "Bot/Script";
        if (ua.includes("curl")) botName = "cURL CLI Tool";
        else if (ua.includes("python")) botName = "Python Script";
        else if (ua.includes("postman")) botName = "Postman Runtime";
        return { os: "Automated Tool", browser: botName, deviceType: "Bot/Script" };
    }

    // Detect Operating System
    let os = "Unknown OS";
    if (ua.includes("windows nt 10.0")) os = "Windows 10/11";
    else if (ua.includes("windows nt 6.3")) os = "Windows 8.1";
    else if (ua.includes("windows nt 6.1")) os = "Windows 7";
    else if (ua.includes("mac os x")) {
        const match = ua.match(/mac os x ([\d_]+)/);
        os = match ? `macOS ${match[1].replace(/_/g, ".")}` : "macOS";
    } else if (ua.includes("android")) os = "Android";
    else if (ua.includes("iphone") || ua.includes("ipad") || ua.includes("ipod")) os = "iOS";
    else if (ua.includes("linux")) os = "Linux";
    else if (ua.includes("cros")) os = "Chrome OS";

    // Detect Browser with Major Version
    let browser = "Unknown Browser";
    const edgeMatch = ua.match(/edg\/([\d.]+)/);
    const operaMatch = ua.match(/(?:opr|opera)\/([\d.]+)/);
    const chromeMatch = ua.match(/chrome\/([\d.]+)/);
    const safariMatch = ua.match(/version\/([\d.]+).*safari/);
    const firefoxMatch = ua.match(/firefox\/([\d.]+)/);

    if (edgeMatch) {
        browser = `Microsoft Edge ${edgeMatch[1].split(".")[0]}`;
    } else if (operaMatch) {
        browser = `Opera ${operaMatch[1].split(".")[0]}`;
    } else if (chromeMatch) {
        browser = `Google Chrome ${chromeMatch[1].split(".")[0]}`;
    } else if (safariMatch) {
        browser = `Apple Safari ${safariMatch[1].split(".")[0]}`;
    } else if (firefoxMatch) {
        browser = `Mozilla Firefox ${firefoxMatch[1].split(".")[0]}`;
    } else if (ua.includes("safari/") && !ua.includes("chrome/")) {
        browser = "Apple Safari";
    }

    // Detect Form Factor
    let deviceType: DeviceTelemetry["deviceType"] = "Desktop";
    if (ua.includes("tablet") || ua.includes("ipad")) {
        deviceType = "Tablet";
    } else if (ua.includes("mobile") || ua.includes("iphone") || ua.includes("android")) {
        deviceType = "Mobile";
    }

    return { os, browser, deviceType };
}

export function extractDeviceTelemetry(request: Request): DeviceTelemetry {
    const ip = extractClientIp(request);
    const isLocalhost = ip === "::1" || ip === "127.0.0.1" || ip === "localhost";
    const displayIp = isLocalhost ? `${ip} (Localhost / Loopback)` : ip;

    const userAgent = request.headers.get("user-agent") || "Unknown (No User-Agent sent)";
    const { os, browser, deviceType } = parseUserAgent(userAgent);

    const city = request.headers.get("x-vercel-ip-city") || undefined;
    const region = request.headers.get("x-vercel-ip-country-region") || undefined;
    const country = request.headers.get("x-vercel-ip-country") || request.headers.get("cf-ipcountry") || undefined;
    const continent = request.headers.get("x-vercel-ip-continent") || request.headers.get("cf-ipcontinent") || undefined;
    const asn = request.headers.get("x-vercel-ip-as-number") || undefined;
    const timezone = request.headers.get("x-vercel-ip-timezone") || undefined;
    const latitude = request.headers.get("x-vercel-ip-latitude") || undefined;
    const longitude = request.headers.get("x-vercel-ip-longitude") || undefined;
    const language = request.headers.get("accept-language") || undefined;
    const proxyChain = request.headers.get("x-forwarded-for") || undefined;

    return {
        ip,
        displayIp,
        isLocalhost,
        proxyChain,
        city,
        region,
        country,
        continent,
        asn,
        timezone,
        latitude,
        longitude,
        userAgent,
        os,
        browser,
        deviceType,
        language,
        timestamp: new Date().toISOString(),
    };
}
