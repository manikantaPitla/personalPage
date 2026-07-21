import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/ui/ThemeProvider";

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Manikanta Pitla — Full Stack Developer",
  description:
    "Portfolio of Manikanta Pitla, a full stack developer building polished web applications with React, Node.js, Next.js, and cloud technologies.",
  keywords: ["Manikanta Pitla", "Full Stack Developer", "React", "Next.js", "Node.js", "TypeScript", "Portfolio"],
  authors: [{ name: "Manikanta Pitla" }],
  creator: "Manikanta Pitla",
  openGraph: {
    type: "website",
    title: "Manikanta Pitla — Full Stack Developer",
    description: "Full stack developer building polished web apps with React, Node.js, and cloud technologies.",
    images: [{ url: "/og-image.png", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Manikanta Pitla — Full Stack Developer",
    images: ["/og-image.png"],
  },
  robots: { index: true, follow: true },
  metadataBase: new URL("https://manikantapitla.netlify.app"),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <link rel="icon" href="/favicon.ico" />
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('theme')||'dark';document.documentElement.className=t;}catch(e){}})();`,
          }}
        />
      </head>
      <body className={`${inter.variable}`}>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
