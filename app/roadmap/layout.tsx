import type React from "react";
import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Product Roadmap",
  description:
    "See upcoming features, tournaments, and improvements planned for Overturn Othello.",
  path: "/roadmap",
});

export default function RoadmapLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
