"use client";

import dynamic from "next/dynamic";

export const artifacts = {
  "ai-engineering-book": dynamic(
    () => import("@/artifacts/ai-engineering-book")
  ),
  "casio-ac-reset": dynamic(() => import("@/artifacts/casio-ac-reset")),
  "casio-lcd-holder": dynamic(() => import("@/artifacts/casio-lcd-holder")),
  "casio-photo-cropper": dynamic(
    () => import("@/artifacts/casio-photo-cropper")
  ),
  "casio-reflector-peel": dynamic(
    () => import("@/artifacts/casio-reflector-peel")
  ),
  "casio-watch-photo": dynamic(() => import("@/artifacts/casio-watch-photo")),
  "claude-code-bash-mode": dynamic(
    () => import("@/artifacts/claude-code-bash-mode")
  ),
  "inference-kv-cache": dynamic(() => import("@/artifacts/inference-kv-cache")),
  "inference-quantization": dynamic(
    () => import("@/artifacts/inference-quantization")
  ),
  "inference-request-timeline": dynamic(
    () => import("@/artifacts/inference-request-timeline")
  ),
  "inference-speculative-decoding": dynamic(
    () => import("@/artifacts/inference-speculative-decoding")
  ),
};

export type ArtifactName = keyof typeof artifacts;
