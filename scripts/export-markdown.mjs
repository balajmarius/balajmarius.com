import { readdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

import domino from "@mixmark-io/domino";
import TurndownService from "turndown";
import { gfm } from "turndown-plugin-gfm";

const exportDir = fileURLToPath(new URL("../out", import.meta.url));
const nonContentDirectories = new Set(["404", "_next", "_not-found"]);
const publicContentCrawlers = ["GPTBot", "ClaudeBot", "Google-Extended"];
const turndown = new TurndownService({
  headingStyle: "atx",
  codeBlockStyle: "fenced",
});
turndown.use(gfm);
turndown.addRule("cardLinks", {
  filter: (node) =>
    node.nodeName === "A" &&
    node.hasAttribute("href") &&
    (node.querySelector("div, p, h1, h2, h3, h4, h5, h6") !== null ||
      (node.hasAttribute("aria-label") && !node.textContent.trim())),
  replacement: (content, node) => {
    const label = content
      .trim()
      .replace(/^#{1,6} +/gm, "")
      .replace(/\s*\n\s*/g, " · ");
    const title =
      label || turndown.escape(node.getAttribute("aria-label") ?? "");

    return title ? `\n\n[${title}](<${node.getAttribute("href")}>)\n\n` : "";
  },
});
turndown.addRule("media", {
  filter: ["audio", "video"],
  replacement: (content, node) => {
    const src =
      node.getAttribute("src") ??
      node.querySelector("source")?.getAttribute("src");
    const label = node.nodeName === "VIDEO" ? "Video" : "Audio";

    return src ? `\n\n[${label}](<${src}>)\n\n` : content;
  },
});

async function* exportedPages(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isFile() && entry.name === "index.html") {
      yield path;
    } else if (entry.isDirectory() && !nonContentDirectories.has(entry.name)) {
      yield* exportedPages(path);
    }
  }
}

function renderMarkdown(document, main, pageUrl) {
  const content = document.createElement("div");
  content.appendChild(main.cloneNode(true));
  const contact = document.querySelector("footer#contact");
  if (pageUrl.pathname === "/" && contact) {
    content.appendChild(contact.cloneNode(true));
  }

  for (const node of content.querySelectorAll(
    "script, style, svg, canvas, template, [hidden], [aria-hidden=true]"
  )) {
    node.remove();
  }

  // The homepage headline uses adjacent spans for its two visual lines.
  for (const line of content.querySelectorAll("h1 .block + .block")) {
    line.before(document.createTextNode(" "));
  }

  for (const [selector, attribute] of [
    ["a[href]", "href"],
    ["img[src], video[src], audio[src], source[src]", "src"],
  ]) {
    for (const node of content.querySelectorAll(selector)) {
      const value = node.getAttribute(attribute);
      if (value && URL.canParse(value, pageUrl)) {
        node.setAttribute(attribute, new URL(value, pageUrl).href);
      }
    }
  }

  return `${turndown.turndown(content)}\n`;
}

const homepage = domino.createDocument(
  await readFile(join(exportDir, "index.html"), "utf8")
);
const siteOrigin = new URL(
  homepage.head.querySelector('meta[property="og:url"]').getAttribute("content")
).origin;
const contentPaths = [];

for await (const path of exportedPages(exportDir)) {
  const html = await readFile(path, "utf8");
  const document = domino.createDocument(html);
  const main = document.querySelector("main");
  if (!main) {
    continue;
  }

  const pagePath = `/${relative(exportDir, path)
    .split(sep)
    .map(encodeURIComponent)
    .join("/")
    .slice(0, -"index.html".length)}`;
  const pageUrl = new URL(pagePath, siteOrigin);
  const markdownUrl = new URL("index.md", pageUrl);
  const alternate = `<link rel="alternate" type="text/markdown" href="${markdownUrl.href}">`;

  await writeFile(
    join(dirname(path), "index.md"),
    renderMarkdown(document, main, pageUrl)
  );
  if (
    !document.head.querySelector('link[rel="alternate"][type="text/markdown"]')
  ) {
    const headEnd = html.indexOf("</head>");
    if (headEnd === -1) {
      throw new Error(`Missing closing head tag in ${path}`);
    }
    await writeFile(
      path,
      `${html.slice(0, headEnd)}${alternate}${html.slice(headEnd)}`
    );
  }
  contentPaths.push(pagePath);
}
contentPaths.sort();

// Cloudflare prepends a broad Disallow for these crawlers. Exact public-page
// rules take precedence in their combined groups.
const robotsPath = join(exportDir, "robots.txt");
const robots = await readFile(robotsPath, "utf8");
const robotsMarker = "# Public content crawler exceptions";
const publicContentRules = [
  ...publicContentCrawlers.map((crawler) => `User-agent: ${crawler}`),
  ...contentPaths.flatMap((path) =>
    [path, `${path}index.md`].flatMap((assetPath) => [
      `Allow: ${assetPath}$`,
      `Allow: ${assetPath}?`,
    ])
  ),
  "Disallow: /private/",
];
await writeFile(
  robotsPath,
  `${robots.split(robotsMarker)[0].trimEnd()}\n\n${robotsMarker}\n${publicContentRules.join("\n")}\n`
);

const worker = await readFile(
  new URL("./markdown-worker.mjs", import.meta.url),
  "utf8"
);
await writeFile(
  join(exportDir, "_worker.js"),
  `${worker}\nexport default createMarkdownWorker(${JSON.stringify(contentPaths)}, ${JSON.stringify(siteOrigin)});\n`
);
await writeFile(
  join(exportDir, "_routes.json"),
  JSON.stringify({
    version: 1,
    include: ["/*"],
    exclude: ["/_next/*", "/images/*", "/.well-known/*"],
  })
);

console.log(`Exported ${contentPaths.length} Markdown pages.`);
