import type { Metadata, Viewport } from "next";
import { Space_Grotesk, DM_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/ui/ThemeProvider";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Analytics } from "@vercel/analytics/next";
import SplashWrapper from "@/components/layout/SplashWrapper";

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

const BASE_URL = "https://manikantapitla.in";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
  title: {
    default: "Manikanta Pitla — Full Stack Developer",
    template: "%s | Manikanta Pitla",
  },
  description: "Full Stack Developer with 1+ year of experience building production web apps using React, Next.js, NestJS and PostgreSQL. Based in Hyderabad, India.",
  keywords: ["Manikanta Pitla", "Full Stack Developer", "React Developer", "Next.js Developer", "Node.js", "NestJS", "TypeScript", "PostgreSQL", "Hyderabad", "India", "Web Developer Portfolio"],
  authors: [{ name: "Manikanta Pitla", url: BASE_URL }],
  creator: "Manikanta Pitla",
  publisher: "Manikanta Pitla",
  category: "Technology",
  openGraph: {
    type: "website",
    url: BASE_URL,
    siteName: "Manikanta Pitla",
    title: "Manikanta Pitla — Full Stack Developer",
    description: "Full Stack Developer building production web apps with React, Next.js, NestJS and PostgreSQL. Based in Hyderabad, India.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Manikanta Pitla — Full Stack Developer",
        type: "image/png",
      },
    ],
    locale: "en_IN",
  },
  twitter: {
    card: "summary_large_image",
    title: "Manikanta Pitla — Full Stack Developer",
    description: "Full Stack Developer building production web apps with React, Next.js, NestJS and PostgreSQL.",
    images: ["/og-image.png"],
    creator: "@manikantapitla",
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
    canonical: BASE_URL,
  },
  verification: {
    google: "",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Manikanta Pitla",
  url: BASE_URL,
  jobTitle: "Full Stack Developer",
  description: "Full Stack Developer with 1+ year of experience building production web apps using React, Next.js, NestJS and PostgreSQL.",
  address: {
    "@type": "PostalAddress",
    addressLocality: "Hyderabad",
    addressCountry: "IN",
  },
  email: "pitlamanikanta81@gmail.com",
  sameAs: ["https://github.com/manikantaPitla", "https://www.linkedin.com/in/manikantapitla/"],
  knowsAbout: ["React", "Next.js", "Node.js", "NestJS", "TypeScript", "PostgreSQL", "AWS"],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" href="/favicon.ico" type="image/x-icon" />
        <meta name="theme-color" media="(prefers-color-scheme: dark)" content="#09090b" />
        <meta name="theme-color" media="(prefers-color-scheme: light)" content="#fafaf9" />
        <script
          id="theme-init"
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('theme')||'dark';document.documentElement.className=t;}catch(e){}})();`,
          }}
          suppressHydrationWarning
        />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} suppressHydrationWarning />
      </head>
      <body className={`${spaceGrotesk.variable} ${dmMono.variable}`}>
        <ThemeProvider>
          <SplashWrapper>{children}</SplashWrapper>
        </ThemeProvider>
        <SpeedInsights />
        <Analytics />
      </body>
    </html>
  );
}
