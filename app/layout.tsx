import type React from "react";
import { StackProvider, StackTheme } from "@stackframe/stack";
import { stackClientApp } from "../stack/client";
import type { Metadata, Viewport } from "next";
import { Syne } from "next/font/google";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { Toaster } from "@/components/ui/toaster";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { GoogleAnalytics, MicrosoftClarity } from "@/components/analytics";
import { AuthProvider } from "@/components/auth-provider";
import StoreProvider from "@/lib/redux/StoreProvider";
import Footer from "@/components/Footer";
import { PwaRegister } from "@/components/pwa-register";
import { DEFAULT_OG_IMAGE, SITE_NAME, SITE_URL } from "@/lib/seo";

const syne = Syne({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-syne",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#07090d",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

const verification: Metadata["verification"] = {
  ...(process.env.NEXT_PUBLIC_GOOGLE_VERIFICATION
    ? { google: process.env.NEXT_PUBLIC_GOOGLE_VERIFICATION }
    : {}),
  ...(process.env.NEXT_PUBLIC_YANDEX_VERIFICATION
    ? { yandex: process.env.NEXT_PUBLIC_YANDEX_VERIFICATION }
    : {}),
  ...(process.env.NEXT_PUBLIC_BING_VERIFICATION
    ? { other: { "msvalidate.01": process.env.NEXT_PUBLIC_BING_VERIFICATION } }
    : {}),
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: SITE_NAME,
  title: {
    default:
      "Overturn — Play Othello (Reversi) Online Free | Strategy Board Game",
    template: "%s | Overturn",
  },
  description:
    "Play Othello (Reversi) online for free at Overturn. Challenge adaptive AI opponents, create private rooms with friends, or compete in ranked ELO matches.",
  keywords: [
    "othello",
    "reversi",
    "othello online",
    "reversi online",
    "play othello free",
    "strategy board game",
    "black and white disc game",
    "othello ai",
    "multiplayer othello",
    "ranked othello",
    "overturn",
  ],
  authors: [{ name: "Animesh Acharya", url: "https://www.animeshacharya.com.np" }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_URL,
    title: "Overturn — Play Othello (Reversi) Online Free",
    description:
      "Master the classic black and white strategy board game. Challenge AI, host private friend rooms, or climb the ranked ELO leaderboard.",
    siteName: SITE_NAME,
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: "Overturn — Play Othello (Reversi) Online Free",
    description:
      "Play classic Othello (Reversi) online for free with adaptive AI, private friend rooms, and ranked ELO matches.",
    images: [DEFAULT_OG_IMAGE.url],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  verification,
  category: "games",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icons/icon-192x192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512x512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: SITE_NAME,
  },
  manifest: "/manifest.json",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: SITE_NAME,
    alternateName: ["Reversi Online", "Othello Game", "Reversi Game"],
    url: SITE_URL,
    description:
      "Play Othello (Reversi) online for free at Overturn. Challenge AI opponents, play with friends, or compete in ranked ELO matches.",
    applicationCategory: "GameApplication",
    genre: "Board Game",
    operatingSystem: "Any",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    featureList: [
      "Play against adaptive AI with Easy, Medium, and Hard difficulty levels",
      "Private multiplayer rooms with live chat and rematches",
      "Ranked competitive matchmaking with ELO rating system",
      "Installable Progressive Web App with offline support",
    ],
    screenshot: `${SITE_URL}/og-image.png`,
    author: {
      "@type": "Organization",
      name: SITE_NAME,
    },
  };

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${GeistSans.variable} ${GeistMono.variable} ${syne.variable}`}
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="font-sans antialiased min-h-[100dvh] overscroll-none touch-manipulation bg-background text-foreground">
        <StackProvider app={stackClientApp}>
          <StackTheme>
            <StoreProvider>
              <ThemeProvider
                attribute="class"
                defaultTheme="dark"
                enableSystem={false}
                disableTransitionOnChange
              >
                <AuthProvider>
                  <PwaRegister />
                  <GoogleAnalytics />
                  <MicrosoftClarity />
                  {children}
                  <Footer />
                  <Toaster />
                </AuthProvider>
              </ThemeProvider>
            </StoreProvider>
          </StackTheme>
        </StackProvider>
      </body>
    </html>
  );
}
