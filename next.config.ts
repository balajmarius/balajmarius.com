import { join } from "node:path";

import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

export default withNextIntl({
  output: "export",
  trailingSlash: true,
  experimental: {
    adapterPath: join(__dirname, "scripts", "markdown-adapter.mjs"),
  },
  images: {
    unoptimized: true,
  },
});
