"use client";

import { Suspense } from "react";
import { useTranslations } from "next-intl";

import type { ArtifactProps } from "@/components/artifact/types";

import { cn } from "@/utils/helpers";
import { artifacts } from "@/artifacts/registry";

import { Typography } from "@/components/typography";

const Artifact = ({
  name,
  title,
  caption,
  className,
  ...props
}: ArtifactProps) => {
  const t = useTranslations();
  const Component = artifacts[name];

  return (
    <figure aria-label={title} {...props}>
      <div className={cn("flex w-full items-center justify-center", className)}>
        <Suspense
          fallback={
            <Typography color="muted" variant="body2">
              {t("common.loading")}
            </Typography>
          }
        >
          <Component />
        </Suspense>
      </div>
      {caption ? (
        <figcaption className="mt-2 text-center text-xs text-gray-500">
          {caption}
        </figcaption>
      ) : null}
    </figure>
  );
};

export default Artifact;
