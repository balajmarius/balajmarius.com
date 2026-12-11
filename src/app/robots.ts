import type { MetadataRoute } from "next";

import { APP_URL } from "@/utils/const";
import { getPostSlugs } from "@/lib/posts";

export const dynamic = "force-static";

const robots = (): MetadataRoute.Robots => {
  const allow = getPostSlugs()
    .map((slug) => `/writings/${encodeURIComponent(slug)}/`)
    .concat(["/", "/bookmarks/", "/bookshelf/", "/writings/"])
    .flatMap((pathname) => [
      `${pathname}$`,
      `${pathname}?`,
      `${pathname}index.md$`,
      `${pathname}index.md?`,
    ])
    .toSorted();

  return {
    rules: [
      {
        allow: "/",
        disallow: "/private/",
        userAgent: "*\nContent-Signal: ai-train=no, search=yes, ai-input=no",
      },
      {
        allow,
        disallow: "/private/",
        userAgent: ["GPTBot", "ClaudeBot", "Google-Extended"],
      },
    ],
    sitemap: `${APP_URL}/sitemap.xml`,
  };
};

export default robots;
