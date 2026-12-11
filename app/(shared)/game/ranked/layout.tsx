import type React from "react";
import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Ranked Othello Matchmaking",
  description:
    "Compete in live ranked Othello (Reversi) matches on Overturn. Earn ELO rating points, unlock achievements, and climb the global leaderboard.",
  path: "/game/ranked",
  keywords: ["ranked othello", "competitive reversi", "othello elo rating", "online othello ladder"],
});

export default function RankedGameLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
