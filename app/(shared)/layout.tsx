import type React from "react";
import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Play Othello Online",
  description:
    "Choose your Othello (Reversi) arena on Overturn — challenge AI, host private rooms with friends, or compete in ranked ELO matchmaking.",
  path: "/game",
});

export default function SharedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className="min-h-[100dvh] bg-background">{children}</div>;
}
