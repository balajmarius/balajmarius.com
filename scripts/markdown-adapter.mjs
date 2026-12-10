export default {
  name: "markdown-export",
  async onBuildComplete() {
    await import("./export-markdown.mjs");
  },
};
