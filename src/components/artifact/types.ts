import type { HTMLAttributes } from "react";

import type { ArtifactName } from "@/artifacts/registry";

export type ArtifactProps = {
  name: ArtifactName;
  title: string;
  caption?: string;
} & HTMLAttributes<HTMLElement>;
