"use client";

import dynamic from "next/dynamic";

export const artifacts = {
  "ai-engineering-book": dynamic(
    () => import("@/artifacts/ai-engineering-book")
  ),
  "ai-engineering-kv-cache": dynamic(
    () => import("@/artifacts/ai-engineering-kv-cache")
  ),
  "ai-engineering-quantization": dynamic(
    () => import("@/artifacts/ai-engineering-quantization")
  ),
  "ai-engineering-request-timeline": dynamic(
    () => import("@/artifacts/ai-engineering-request-timeline")
  ),
  "ai-engineering-speculative-decoding": dynamic(
    () => import("@/artifacts/ai-engineering-speculative-decoding")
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
