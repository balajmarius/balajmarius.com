"use client";

import dynamic from "next/dynamic";

export const artifacts = {
  "ai-engineering-book": dynamic(
    () => import("@/artifacts/ai-engineering-book")
  ),
  "claude-code-bash-mode": dynamic(
    () => import("@/artifacts/claude-code-bash-mode")
  ),
  "vibe-coding-a-bookshelf-with-claude-code-dataset": dynamic(
    () => import("@/artifacts/vibe-coding-a-bookshelf-with-claude-code-dataset")
  ),
  "vibe-coding-a-bookshelf-with-claude-code-grid": dynamic(
    () => import("@/artifacts/vibe-coding-a-bookshelf-with-claude-code-grid")
  ),
  "vibe-coding-a-bookshelf-with-claude-code-stack": dynamic(
    () => import("@/artifacts/vibe-coding-a-bookshelf-with-claude-code-stack")
  ),
};

export type ArtifactName = keyof typeof artifacts;
