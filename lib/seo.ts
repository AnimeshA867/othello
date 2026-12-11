import type { Metadata } from "next";

export const SITE_NAME = "Overturn";

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://othello-game.online"
).replace(/\/+$/, "");

export const DEFAULT_OG_IMAGE = {
  url: `${SITE_URL}/og-image.png`,
  width: 1200,
  height: 630,
  alt: "Overturn — Classic Othello & Reversi Strategy Board Game",
};

interface BuildPageMetadataOptions {
  title: string;
  description: string;
  path: string;
  noIndex?: boolean;
  keywords?: string[];
}

export function buildPageMetadata({
  title,
  description,
  path,
  noIndex = false,
  keywords,
}: BuildPageMetadataOptions): Metadata {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const canonicalUrl = `${SITE_URL}${normalizedPath === "/" ? "" : normalizedPath}`;

  return {
    title,
    description,
    ...(keywords ? { keywords } : {}),
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      type: "website",
      locale: "en_US",
      url: canonicalUrl,
      siteName: SITE_NAME,
      title: `${title} | ${SITE_NAME}`,
      description,
      images: [DEFAULT_OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ${SITE_NAME}`,
      description,
      images: [DEFAULT_OG_IMAGE.url],
    },
    ...(noIndex
      ? {
          robots: {
            index: false,
            follow: false,
          },
        }
      : {}),
  };
}

export function getWebsiteSchema(siteUrl: string = SITE_URL) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    alternateName: ["Othello Online", "Reversi Online"],
    url: siteUrl,
    description:
      "Play Othello (Reversi) online for free at Overturn. Challenge adaptive AI, create private friend rooms, or compete in ranked ELO matches.",
    inLanguage: "en-US",
  };
}

export function getGameSchema(siteUrl: string = SITE_URL) {
  return {
    "@context": "https://schema.org",
    "@type": "VideoGame",
    name: `${SITE_NAME} — Othello (Reversi)`,
    alternateName: ["Reversi", "Othello Board Game"],
    url: siteUrl,
    image: `${siteUrl}/og-image.png`,
    description:
      "Play classic Othello (Reversi) online for free with adaptive AI opponents, private friend rooms, and competitive ranked ELO matchmaking.",
    genre: ["Board Game", "Strategy Game", "Abstract Strategy"],
    gamePlatform: ["Web Browser", "Progressive Web App"],
    applicationCategory: "Game",
    operatingSystem: "Any",
    numberOfPlayers: {
      "@type": "QuantitativeValue",
      minValue: 1,
      maxValue: 2,
    },
    playMode: ["SinglePlayer", "MultiPlayer"],
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
      availability: "https://schema.org/InStock",
    },
  };
}

export function getOrganizationSchema(siteUrl: string = SITE_URL) {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    url: siteUrl,
    logo: `${siteUrl}/icons/icon-512x512.png`,
  };
}

export function getFAQSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: "How do you play Othello (Reversi)?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Players take turns placing discs on an 8×8 board. Each move must outflank one or more opponent discs in a straight horizontal, vertical, or diagonal line, flipping every trapped disc to your color. When neither player can move, the player with more discs wins.",
        },
      },
      {
        "@type": "Question",
        name: "Is Overturn free to play?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Yes — Overturn is 100% free in your browser with no downloads required. Challenge our AI immediately as a guest, or sign in to track your ELO rating, achievements, and global leaderboard rank.",
        },
      },
      {
        "@type": "Question",
        name: "Can I play Othello with friends online?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Yes! Create a private room in Friend Mode and share the 6-character room code. You get real-time moves, in-game chat, draw offers, and instant rematches.",
        },
      },
      {
        "@type": "Question",
        name: "What is the difference between Othello and Reversi?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Modern Othello is a standardized version of classic Reversi with the fixed four-disc diagonal opening in the center of the board, where Black always moves first.",
        },
      },
    ],
  };
}

export function getHowToSchema(siteUrl: string = SITE_URL) {
  return {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: "How to Play Othello (Reversi)",
    description:
      "Learn the rules, valid moves, disc flipping, and winning strategies for Othello (Reversi).",
    image: `${siteUrl}/og-image.png`,
    totalTime: "PT5M",
    step: [
      {
        "@type": "HowToStep",
        name: "Board Setup",
        text: "Start with 4 discs placed diagonally in the center of the 8×8 board (two black, two white). Black always moves first.",
      },
      {
        "@type": "HowToStep",
        name: "Outflank Opponent Discs",
        text: "Place a disc so that one or more opponent discs are trapped in a straight horizontal, vertical, or diagonal line between your new disc and another disc of your color.",
      },
      {
        "@type": "HowToStep",
        name: "Flip Captured Discs",
        text: "All trapped opponent discs flip to your color. If you have no legal move, your turn passes to your opponent.",
      },
      {
        "@type": "HowToStep",
        name: "Win the Match",
        text: "When neither player can make a valid move, the game ends and the player with the most discs on the board wins.",
      },
    ],
  };
}
