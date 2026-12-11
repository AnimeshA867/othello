import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";
import {
  buildPageMetadata,
  SITE_URL,
  SITE_NAME,
  getWebsiteSchema,
  getGameSchema,
  getFAQSchema,
  getHowToSchema,
} from "./seo";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";

describe("SEO & PWA Integrity", () => {
  it("builds consistent canonical metadata and handles noIndex cleanly", () => {
    const publicMeta = buildPageMetadata({
      title: "Play Othello vs AI",
      description: "Challenge AI",
      path: "/game/ai",
    });

    expect(publicMeta.title).toBe("Play Othello vs AI");
    expect(publicMeta.alternates?.canonical).toBe(`${SITE_URL}/game/ai`);
    expect(publicMeta.openGraph?.title).toBe(`Play Othello vs AI | ${SITE_NAME}`);
    expect(publicMeta.robots).toBeUndefined();

    const privateMeta = buildPageMetadata({
      title: "Account Settings",
      description: "Settings",
      path: "/settings",
      noIndex: true,
    });
    expect(privateMeta.robots).toEqual({ index: false, follow: false });
  });

  it("generates valid robots.txt disallowing private and auth routes", () => {
    const result = robots();
    expect(result.sitemap).toBe(`${SITE_URL}/sitemap.xml`);
    const rules = Array.isArray(result.rules) ? result.rules[0] : result.rules;
    expect(rules.disallow).toEqual(
      expect.arrayContaining(["/api/", "/admin/", "/auth/", "/profile/", "/settings/"]),
    );
  });

  it("generates a complete sitemap covering all public routes", () => {
    const entries = sitemap();
    const urls = entries.map((e) => e.url);
    expect(urls).toEqual(
      expect.arrayContaining([
        SITE_URL,
        `${SITE_URL}/game/ai`,
        `${SITE_URL}/game/ranked`,
        `${SITE_URL}/game/friend`,
        `${SITE_URL}/how-to-play`,
        `${SITE_URL}/leaderboard`,
        `${SITE_URL}/roadmap`,
      ]),
    );
  });

  it("produces clean structured data without fake ratings or broken URLs", () => {
    const website = getWebsiteSchema();
    const game = getGameSchema();
    const faq = getFAQSchema();
    const howTo = getHowToSchema();

    expect(website["@type"]).toBe("WebSite");
    expect("potentialAction" in website).toBe(false);
    expect("aggregateRating" in game).toBe(false);
    expect(faq.mainEntity.length).toBeGreaterThanOrEqual(4);
    expect(howTo.image).toBe(`${SITE_URL}/og-image.png`);
  });

  it("has a valid PWA manifest where every referenced icon file exists on disk", () => {
    const publicDir = path.resolve(process.cwd(), "public");
    const manifestPath = path.join(publicDir, "manifest.json");
    const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf-8"));

    expect(manifest.display).toBe("standalone");
    expect(manifest.start_url).toBe("/");
    expect(manifest.icons.length).toBeGreaterThanOrEqual(4);

    for (const icon of manifest.icons as Array<{
      src: string;
      purpose: string;
      type: string;
    }>) {
      expect(icon.type).toBe("image/png");
      expect(["any", "maskable"]).toContain(icon.purpose);
      const assetPath = path.join(publicDir, icon.src.replace(/^\//, ""));
      expect(fs.existsSync(assetPath)).toBe(true);
    }

    expect(fs.existsSync(path.join(publicDir, "apple-touch-icon.png"))).toBe(true);
    expect(fs.existsSync(path.join(publicDir, "og-image.png"))).toBe(true);
    expect(fs.existsSync(path.join(publicDir, "sw.js"))).toBe(true);
  });
});
