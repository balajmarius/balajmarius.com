"use client";

import dynamic from "next/dynamic";

export const artifacts = {
  "casio-photo-cropper": dynamic(
    () => import("@/artifacts/casio-photo-cropper")
  ),
  "casio-watch-photo": dynamic(() => import("@/artifacts/casio-watch-photo")),
  "claude-code-bash-mode": dynamic(
    () => import("@/artifacts/claude-code-bash-mode")
  ),
};

export type ArtifactName = keyof typeof artifacts;
