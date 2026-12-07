import type { ReactNode } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";

import { SvgIconBack } from "@/components/svg-icon";
import { Button } from "@/components/button";
import { Section } from "@/components/section";
import { Typography } from "@/components/typography";

const NotFound = () => {
  const t = useTranslations();

  const renderers = {
    serif: (chunks: ReactNode) => (
      <span className="font-serif text-blue-500 italic">{chunks}</span>
    ),
  };

  return (
    <Section>
      <div className="space-y-8">
        <Typography variant="h1" display="block">
          {t.rich("error404.title", renderers)}
        </Typography>

        <Typography variant="body1" display="block">
          {t("error404.description")}
        </Typography>

        <Link href="/" className="inline-block">
          <Button startIcon={<SvgIconBack size="small" />}>
            <Typography variant="body1" color="inherit">
              {t("common.backToHome")}
            </Typography>
          </Button>
        </Link>
      </div>
    </Section>
  );
};

export default NotFound;
