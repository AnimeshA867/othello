import React from "react";
export {
  getWebsiteSchema,
  getGameSchema,
  getOrganizationSchema,
  getFAQSchema,
  getHowToSchema,
} from "@/lib/seo";

interface StructuredDataProps {
  data: Record<string, unknown>;
}

export function StructuredData({ data }: StructuredDataProps) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
