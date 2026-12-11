import type React from "react";
import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Play Othello vs AI",
  description:
    "Challenge Overturn's Othello (Reversi) AI across Easy, Medium, and Hard difficulty levels. Practice corner control and mobility tactics free in your browser.",
  path: "/game/ai",
  keywords: ["othello ai", "reversi ai", "play othello single player", "practice othello"],
});

export default function AIGameLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
