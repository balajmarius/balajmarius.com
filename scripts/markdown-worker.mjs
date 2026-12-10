const htmlType = "text/html";
const markdownType = "text/markdown";
const markdownContentType = `${markdownType}; charset=utf-8`;
const matchingTypes = new Set(["*/*", "text/*", htmlType, markdownType]);

const parseAccept = (header) => {
  const entries = header?.match(/(?:[^,"]|"(?:[^"\\]|\\.)*")+/g) ?? [];

  return entries.flatMap((entry) => {
    const [range, ...parameters] =
      entry.match(/(?:[^;"]|"(?:[^"\\]|\\.)*")+/g) ?? [];
    const type = range?.trim().toLowerCase();
    if (!matchingTypes.has(type)) {
      return [];
    }

    let quality = 1;
    let charsetMatches = false;
    for (const parameter of parameters) {
      const equals = parameter.indexOf("=");
      if (equals < 0) {
        return [];
      }

      const name = parameter.slice(0, equals).trim().toLowerCase();
      const value = parameter
        .slice(equals + 1)
        .trim()
        .toLowerCase();
      if (
        name === "q" &&
        /^(?:0(?:\.\d{0,3})?|\.\d{1,3}|1(?:\.0{0,3})?)$/.test(value)
      ) {
        quality = Number(value);
      } else if (
        name === "charset" &&
        (value === "utf-8" || value === '"utf-8"')
      ) {
        charsetMatches = true;
      } else {
        return [];
      }
    }

    return [{ type, quality, charsetMatches }];
  });
};

const preferenceFor = (accepted, type) => {
  const mediaRanges = ["*/*", "text/*", type];
  let quality = 0;
  let specificity = -1;

  // A more specific range defines the quality, even when it excludes a type.
  for (const entry of accepted) {
    const range = mediaRanges.indexOf(entry.type);
    if (range === -1) {
      continue;
    }

    const rank = range * 2 + Number(entry.charsetMatches);
    if (
      rank > specificity ||
      (rank === specificity && entry.quality > quality)
    ) {
      specificity = rank;
      quality = entry.quality;
    }
  }

  return { quality, explicit: specificity >= 4 };
};

const prefersMarkdown = (accept) => {
  const accepted = parseAccept(accept);
  const html = preferenceFor(accepted, htmlType);
  const markdown = preferenceFor(accepted, markdownType);

  return (
    markdown.quality > html.quality ||
    (markdown.quality > 0 &&
      markdown.quality === html.quality &&
      markdown.explicit)
  );
};

const markdownPathFor = (path) =>
  path.endsWith("/") ? `${path}index.md` : `${path}.md`;

const appendAcceptVary = (headers) => {
  const fields = headers
    .get("Vary")
    ?.toLowerCase()
    .split(",")
    .map((field) => field.trim());
  if (!fields?.includes("accept") && !fields?.includes("*")) {
    headers.append("Vary", "Accept");
  }
};

export const createMarkdownWorker = (contentPaths, siteOrigin) => {
  const markdownPaths = new Map(
    contentPaths.map((path) => [path, markdownPathFor(path)])
  );
  const htmlPaths = new Map(
    [...markdownPaths].map(([path, markdownPath]) => [markdownPath, path])
  );

  return {
    async fetch(request, env) {
      const url = new URL(request.url);
      const { pathname } = url;
      const htmlPath = htmlPaths.get(pathname);
      const markdownPath = markdownPaths.get(pathname);
      if (
        (request.method !== "GET" && request.method !== "HEAD") ||
        (!htmlPath && !markdownPath)
      ) {
        return env.ASSETS.fetch(request);
      }

      const markdown =
        Boolean(htmlPath) || prefersMarkdown(request.headers.get("Accept"));
      let assetRequest = request;
      if (markdown && markdownPath) {
        url.pathname = markdownPath;
        assetRequest = new Request(url, request);
      }

      const asset = await env.ASSETS.fetch(assetRequest);
      if (!asset.ok && asset.status !== 304) {
        return asset;
      }

      const response = new Response(asset.body, asset);
      appendAcceptVary(response.headers);
      if (markdownPath) {
        // The separate asset URLs can be cached without mixing variants.
        response.headers.set("CDN-Cache-Control", "no-store");
      }

      if (markdown) {
        const canonical = new URL(htmlPath ?? pathname, siteOrigin);
        response.headers.set("Content-Type", markdownContentType);
        response.headers.append("Link", `<${canonical.href}>; rel="canonical"`);
      } else {
        const alternate = new URL(markdownPath, siteOrigin);
        response.headers.append(
          "Link",
          `<${alternate.href}>; rel="alternate"; type="${markdownType}"`
        );
      }

      return response;
    },
  };
};
