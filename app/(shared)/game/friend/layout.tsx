import type React from "react";
import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Play Othello with a Friend",
  description:
    "Create or join a private Othello (Reversi) room with a 6-character code. Play real-time multiplayer with live chat, draw offers, and instant rematches.",
  path: "/game/friend",
  keywords: ["othello with friends", "private reversi room", "two player othello online"],
});

export default function FriendGameLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
