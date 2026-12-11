import TurndownService from "turndown";
import domino from "@mixmark-io/domino";
import { gfm } from "turndown-plugin-gfm";
import { fileURLToPath } from "node:url";
import { dirname, join, relative, sep } from "node:path";
import { readdir, readFile, writeFile } from "node:fs/promises";

import { getMarkdownPath, MARKDOWN_MEDIA_TYPE } from "./markdown-worker.mjs";

const exportDir = fileURLToPath(new URL("../out", import.meta.url));
const EXCLUDED_DIRECTORIES = new Set(["404", "_next", "_not-found"]);
const MARKDOWN_ALTERNATE_SELECTOR = `link[rel="alternate"][type="${MARKDOWN_MEDIA_TYPE}"]`;

const createMarkdownConverter = () => {
  const converter = new TurndownService({
    headingStyle: "atx",
    codeBlockStyle: "fenced",
  });

  return converter
    .use(gfm)
    .addRule("cardLinks", {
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
          label || converter.escape(node.getAttribute("aria-label") ?? "");

        return title
          ? `\n\n[${title}](<${node.getAttribute("href")}>)\n\n`
          : "";
      },
    })
    .addRule("media", {
      filter: ["audio", "video"],
      replacement: (content, node) => {
        const src =
          node.getAttribute("src") ??
          node.querySelector("source")?.getAttribute("src");
        const label = node.nodeName === "VIDEO" ? "Video" : "Audio";

        return src ? `\n\n[${label}](<${src}>)\n\n` : content;
      },
    });
};

const getExportedPageFiles = async (directory) => {
  const entries = await readdir(directory, { withFileTypes: true });
  const pageFiles = await Promise.all(
    entries.map((entry) => {
      const filePath = join(directory, entry.name);
      if (entry.isDirectory() && !EXCLUDED_DIRECTORIES.has(entry.name)) {
        return getExportedPageFiles(filePath);
      }

      return entry.isFile() && entry.name === "index.html" ? [filePath] : [];
    })
  );

  return pageFiles.flat();
};

const getContentPage = async (filePath) => {
  const html = await readFile(filePath, "utf8");
  const document = domino.createDocument(html);
  const main = document.querySelector("main");
  if (!main) {
    return null;
  }

  const directory = relative(exportDir, dirname(filePath));
  const pathname = directory
    ? `/${directory.split(sep).map(encodeURIComponent).join("/")}/`
    : "/";

  return { filePath, pathname, html, document, main };
};

const renderMarkdown = (converter, { document, main }, pageUrl) => {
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

  return `${converter.turndown(content)}\n`;
};

const getHtmlWithAlternate = ({ document, filePath, html }, markdownUrl) => {
  if (document.head.querySelector(MARKDOWN_ALTERNATE_SELECTOR)) {
    return html;
  }

  const headEnd = html.indexOf("</head>");
  if (headEnd === -1) {
    throw new Error(`Missing closing head tag in ${filePath}`);
  }

  const alternate = `<link rel="alternate" type="${MARKDOWN_MEDIA_TYPE}" href="${markdownUrl.href}">`;
  return `${html.slice(0, headEnd)}${alternate}${html.slice(headEnd)}`;
};

const writeMarkdownPage = async (page, siteOrigin, converter) => {
  const { filePath, html, pathname } = page;
  const pageUrl = new URL(pathname, siteOrigin);
  const markdownUrl = new URL(getMarkdownPath(pathname), siteOrigin);
  const markdown = renderMarkdown(converter, page, pageUrl);
  const htmlWithAlternate = getHtmlWithAlternate(page, markdownUrl);

  await writeFile(join(dirname(filePath), "index.md"), markdown);
  if (htmlWithAlternate !== html) {
    await writeFile(filePath, htmlWithAlternate);
  }
};

const writeCloudflareWorker = async (contentPaths, siteOrigin) => {
  const workerSource = await readFile(
    new URL("./markdown-worker.mjs", import.meta.url),
    "utf8"
  );
  // Cloudflare treats named worker exports as runtime entrypoints.
  const worker = workerSource.replace(/^export const /gm, "const ");
  const workerArgs = [contentPaths, siteOrigin].map((arg) =>
    JSON.stringify(arg)
  );
  const routes = {
    version: 1,
    include: ["/*"],
    exclude: ["/_next/*", "/images/*", "/.well-known/*"],
  };

  await Promise.all([
    writeFile(
      join(exportDir, "_worker.js"),
      `${worker}\nexport default createMarkdownWorker(${workerArgs.join(", ")});\n`
    ),
    writeFile(join(exportDir, "_routes.json"), JSON.stringify(routes)),
  ]);
};

export const exportMarkdown = async () => {
  const pageFiles = await getExportedPageFiles(exportDir);
  const pages = (await Promise.all(pageFiles.map(getContentPage))).filter(
    Boolean
  );
  const homepage = pages.find(({ pathname }) => pathname === "/");
  const homepageUrl = homepage?.document.head
    .querySelector('meta[property="og:url"]')
    ?.getAttribute("content");
  if (!homepageUrl) {
    throw new Error("Missing og:url in the exported homepage");
  }

  const { origin: siteOrigin } = new URL(homepageUrl);
  const converter = createMarkdownConverter();
  const contentPaths = pages.map(({ pathname }) => pathname).toSorted();

  await Promise.all(
    pages.map((page) => writeMarkdownPage(page, siteOrigin, converter))
  );
  await writeCloudflareWorker(contentPaths, siteOrigin);

  console.log(`Exported ${contentPaths.length} Markdown pages.`);
};
