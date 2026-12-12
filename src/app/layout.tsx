import type { Metadata, Viewport } from "next";
import { Space_Grotesk, DM_Mono } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { ThemeProvider } from "@/components/ui/ThemeProvider";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Analytics } from "@vercel/analytics/next";
import SplashWrapper from "@/components/layout/SplashWrapper";
import { getPortfolioData } from "@/features/portfolio/queries/portfolio.queries";
import { envConfig } from "@/lib/envConfig";

const spaceGrotesk = Space_Grotesk({
    subsets: ["latin"],
    weight: ["300", "400", "500", "600", "700"],
    variable: "--font-space",
    display: "swap",
});

const dmMono = DM_Mono({
    subsets: ["latin"],
    weight: ["400", "500"],
    variable: "--font-mono",
    display: "swap",
});

const siteUrl = envConfig.site.url || "https://manikantapitla.in";

export const dynamic = "force-dynamic";

export const viewport: Viewport = {
    width: "device-width",
    initialScale: 1,
};

// ── Dynamic metadata — reads from DB so CMS SEO changes take effect immediately ──
export async function generateMetadata(): Promise<Metadata> {
    const data = await getPortfolioData();
    const { seoTitle, seoDescription } = data.config;
    const { name, email, githubUsername, socials } = data;

    const sameAs = socials.map((s) => s.url).filter(Boolean);
    const skillsList = data.skills.flatMap((group) => group.skills);

    const jsonLd = {
        "@context": "https://schema.org",
        "@type": "Person",
        name,
        url: siteUrl,
        jobTitle: data.role,
        description: seoDescription,
        address: {
            "@type": "PostalAddress",
            addressLocality: data.location,
        },
        email,
        sameAs: sameAs.length ? sameAs : [`https://github.com/${githubUsername}`],
        knowsAbout: skillsList.length ? skillsList : ["Software Engineering", "Full-Stack Development"],
    };

    return {
        metadataBase: new URL(siteUrl),
        title: {
            default: seoTitle,
            template: `%s | ${name}`,
        },
        description: seoDescription,
        authors: [{ name, url: siteUrl }],
        creator: name,
        publisher: name,
        category: "Technology",
        openGraph: {
            type: "website",
            url: siteUrl,
            siteName: name,
            title: seoTitle,
            description: seoDescription,
            images: [
                {
                    url: "/og-image.png",
                    width: 1200,
                    height: 630,
                    alt: seoTitle,
                    type: "image/png",
                },
            ],
            locale: "en_US",
        },
        twitter: {
            card: "summary_large_image",
            title: seoTitle,
            description: seoDescription,
            images: ["/og-image.png"],
            creator: `@${githubUsername}`,
        },
        robots: {
            index: true,
            follow: true,
            googleBot: {
                index: true,
                follow: true,
                "max-image-preview": "large",
                "max-snippet": -1,
            },
        },
        alternates: {
            canonical: siteUrl,
        },
        other: {
            "application/ld+json": JSON.stringify(jsonLd),
        },
    };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
    const data = await getPortfolioData();
    const { appearance, analytics } = data.config;

    // ── Appearance CSS injection ──
    // Overrides CSS custom properties from globals.css with DB values.
    // Falls back to globals.css defaults if DB values match the defaults (no-op).
    const appearanceCss = `
    :root {
      --accent: ${appearance.accentColorLight};
      --accent-hover: color-mix(in srgb, ${appearance.accentColorLight} 80%, black);
      --accent-soft: color-mix(in srgb, ${appearance.accentColorLight} 10%, transparent);
      --accent-glow: color-mix(in srgb, ${appearance.accentColorLight} 8%, transparent);
    }
    .dark {
      --accent: ${appearance.accentColor};
      --accent-hover: color-mix(in srgb, ${appearance.accentColor} 80%, black);
      --accent-soft: color-mix(in srgb, ${appearance.accentColor} 10%, transparent);
      --accent-glow: color-mix(in srgb, ${appearance.accentColor} 15%, transparent);
    }
    body, h1, h2, h3, h4, h5 {
      font-family: '${appearance.fontBody}', ui-sans-serif, system-ui, sans-serif;
    }
    .font-mono, code, pre, kbd {
      font-family: '${appearance.fontMono}', ui-monospace, monospace;
    }
  `
        .replace(/\s+/g, " ")
        .trim();

    // ── localStorage appearance cache script ──
    // Runs synchronously in <head> before React hydration.
    // On subsequent visits, applies cached CSS instantly before paint.
    const lsCacheScript = `(function(){try{var c=JSON.parse(localStorage.getItem('appearance_cache')||'{}');if(c.version===${JSON.stringify(appearance.appearanceVersion)}&&c.css){var s=document.createElement('style');s.id='ls-appearance';s.textContent=c.css;document.head.appendChild(s);}}catch(e){}})();`;

    // ── Theme init script ──
    const themeInitScript = `(function(){try{var t=localStorage.getItem('theme')||${JSON.stringify(appearance.defaultTheme)};if(t==='system'){t=window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';}document.documentElement.className=t;}catch(e){}})();`;

    return (
        <html lang="en" suppressHydrationWarning>
            <head>
                <link rel="icon" href="/favicon.ico" sizes="any" />
                <link rel="icon" href="/favicon.ico" type="image/x-icon" />
                <meta name="theme-color" media="(prefers-color-scheme: dark)" content="#09090b" />
                <meta name="theme-color" media="(prefers-color-scheme: light)" content="#fafaf9" />

                <link rel="preconnect" href="https://fonts.googleapis.com" />
                <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
                <link
                    rel="stylesheet"
                    href={`https://fonts.googleapis.com/css2?family=${encodeURIComponent(appearance.fontBody.replace(/ /g, "+"))}:wght@300;400;500;600;700&family=${encodeURIComponent(appearance.fontMono.replace(/ /g, "+"))}:wght@400;500;600&display=swap`}
                />

                {/* Appearance + theme: must run before paint to prevent flash */}
                <script id="ls-appearance-cache" dangerouslySetInnerHTML={{ __html: lsCacheScript }} suppressHydrationWarning />
                <script id="theme-init" dangerouslySetInnerHTML={{ __html: themeInitScript }} suppressHydrationWarning />

                {/* DB-sourced appearance — overrides globals.css CSS vars */}
                <style id="db-appearance" dangerouslySetInnerHTML={{ __html: appearanceCss }} />
            </head>

            <body className={`${spaceGrotesk.variable} ${dmMono.variable}`}>
                <ThemeProvider defaultTheme={appearance.defaultTheme} appearanceCss={appearanceCss} appearanceVersion={appearance.appearanceVersion}>
                    <SplashWrapper>{children}</SplashWrapper>
                </ThemeProvider>

                <SpeedInsights />
                <Analytics />

                {/* Google Analytics 4 — only injected when configured and enabled */}
                {analytics.analyticsEnabled && analytics.ga4MeasurementId && (
                    <>
                        <Script src={`https://www.googletagmanager.com/gtag/js?id=${analytics.ga4MeasurementId}`} strategy="afterInteractive" />
                        <Script
                            id="gtag-init"
                            strategy="afterInteractive"
                            dangerouslySetInnerHTML={{
                                __html: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${analytics.ga4MeasurementId}',{page_path:window.location.pathname});`,
                            }}
                        />
                    </>
                )}
            </body>
        </html>
    );
}
