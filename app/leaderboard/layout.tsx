import type React from "react";
import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Global Leaderboard",
  description:
    "Explore the top Othello (Reversi) players on Overturn ranked by ELO rating, total wins, and win rate.",
  path: "/leaderboard",
  keywords: ["othello leaderboard", "reversi rankings", "top othello players", "othello elo"],
});

export default function LeaderboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
