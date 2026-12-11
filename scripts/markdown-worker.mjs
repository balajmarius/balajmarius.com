export const MARKDOWN_MEDIA_TYPE = "text/markdown";

const HTML_MEDIA_TYPE = "text/html";
const MARKDOWN_CONTENT_TYPE = `${MARKDOWN_MEDIA_TYPE}; charset=utf-8`;
const ACCEPTED_MEDIA_TYPES = [
  "*/*",
  "text/*",
  HTML_MEDIA_TYPE,
  MARKDOWN_MEDIA_TYPE,
];

const parseAcceptParameter = (parameter) => {
  const equals = parameter.indexOf("=");
  if (equals < 0) {
    return;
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
    return { quality: Number(value) };
  }

  if (name === "charset" && (value === "utf-8" || value === '"utf-8"')) {
    return { charsetMatches: true };
  }
};

const parseAccept = (header) => {
  const entries = header?.match(/(?:[^,"]|"(?:[^"\\]|\\.)*")+/g) ?? [];

  return entries.flatMap((entry) => {
    const [range, ...parameters] =
      entry.match(/(?:[^;"]|"(?:[^"\\]|\\.)*")+/g) ?? [];
    const mediaType = range?.trim().toLowerCase();
    if (!ACCEPTED_MEDIA_TYPES.includes(mediaType)) {
      return [];
    }

    const preferences = parameters.reduce(
      (preferences, parameter) => {
        const parsed = parseAcceptParameter(parameter);

        return preferences && parsed
          ? { ...preferences, ...parsed }
          : undefined;
      },
      { quality: 1, charsetMatches: false }
    );

    return preferences ? [{ mediaType, ...preferences }] : [];
  });
};

const getMediaTypePreference = (accepted, mediaType) => {
  const mediaRanges = ["*/*", "text/*", mediaType];

  // A more specific range defines the quality, even when it excludes a type.
  return accepted.reduce(
    (preferred, entry) => {
      const range = mediaRanges.indexOf(entry.mediaType);
      if (range === -1) {
        return preferred;
      }

      const specificity = range * 2 + Number(entry.charsetMatches);
      const { quality } = entry;
      if (
        specificity > preferred.specificity ||
        (specificity === preferred.specificity && quality > preferred.quality)
      ) {
        return { quality, specificity, explicit: range === 2 };
      }

      return preferred;
    },
    { quality: 0, specificity: -1, explicit: false }
  );
};

const prefersMarkdown = (accept) => {
  const accepted = parseAccept(accept);
  const html = getMediaTypePreference(accepted, HTML_MEDIA_TYPE);
  const markdown = getMediaTypePreference(accepted, MARKDOWN_MEDIA_TYPE);

  return (
    markdown.quality > html.quality ||
    (markdown.quality > 0 &&
      markdown.quality === html.quality &&
      markdown.explicit)
  );
};

export const getMarkdownPath = (path) =>
  path.endsWith("/") ? `${path}index.md` : `${path}.md`;

const getRepresentationHeaders = (
  assetHeaders,
  { canonicalUrl, alternateUrl, negotiatesContent }
) => {
  const varyFields = assetHeaders
    .get("Vary")
    ?.toLowerCase()
    .split(",")
    .map((field) => field.trim());
  const hasAcceptVary =
    varyFields?.includes("accept") || varyFields?.includes("*");
  const replacedHeaders = [
    ...(canonicalUrl ? ["content-type"] : []),
    ...(negotiatesContent ? ["cdn-cache-control"] : []),
  ];
  const headers = [...assetHeaders].filter(
    ([name]) => !replacedHeaders.includes(name.toLowerCase())
  );
  const link = canonicalUrl
    ? `<${canonicalUrl.href}>; rel="canonical"`
    : `<${alternateUrl.href}>; rel="alternate"; type="${MARKDOWN_MEDIA_TYPE}"`;

  return [
    ...headers,
    ...(hasAcceptVary ? [] : [["Vary", "Accept"]]),
    ...(negotiatesContent ? [["CDN-Cache-Control", "no-store"]] : []),
    ...(canonicalUrl ? [["Content-Type", MARKDOWN_CONTENT_TYPE]] : []),
    ["Link", link],
  ];
};

export const createMarkdownWorker = (contentPaths, siteOrigin) => {
  const markdownPaths = new Map(
    contentPaths.map((path) => [path, getMarkdownPath(path)])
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
      const urlSuffix = url.href.slice(url.origin.length + pathname.length);
      const assetRequest =
        markdown && markdownPath
          ? new Request(`${url.origin}${markdownPath}${urlSuffix}`, request)
          : request;

      const asset = await env.ASSETS.fetch(assetRequest);
      if (!asset.ok && asset.status !== 304) {
        return asset;
      }

      const headers = getRepresentationHeaders(asset.headers, {
        canonicalUrl: markdown
          ? new URL(htmlPath ?? pathname, siteOrigin)
          : null,
        alternateUrl: markdown ? null : new URL(markdownPath, siteOrigin),
        negotiatesContent: Boolean(markdownPath),
      });

      return new Response(asset.body, {
        status: asset.status,
        statusText: asset.statusText,
        headers,
      });
    },
  };
};
