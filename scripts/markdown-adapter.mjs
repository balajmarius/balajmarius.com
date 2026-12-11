import { exportMarkdown } from "./markdown-export.mjs";

const markdownAdapter = {
  name: "markdown-export",
  onBuildComplete: exportMarkdown,
};

export default markdownAdapter;
