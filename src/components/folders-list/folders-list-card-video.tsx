import { useTranslations } from "next-intl";

import { Link } from "@/components/link";
import { Typography } from "@/components/typography";
import {
  SvgIconMiddleCap,
  SvgIconTopCap,
  SvgIconVideo,
} from "@/components/svg-icon";

type FoldersListCardVideoProps = {
  title: string;
  url: string;
};

const FoldersListCardVideo = ({ title, url }: FoldersListCardVideoProps) => {
  const t = useTranslations();

  return (
    <div className="overflow-hidden drop-shadow-2xl">
      <SvgIconTopCap size="inherit" className="w-full text-gray-300" />

      <div className="-mt-px flex flex-col gap-3 bg-gray-300 px-6 py-3">
        <div className="flex size-6 items-center justify-center rounded-sm bg-blue-500">
          <SvgIconVideo size="small" className="text-gray-300" />
        </div>
        <Typography variant="subtitle1">{title}</Typography>
      </div>

      <SvgIconMiddleCap
        size="inherit"
        className="-mt-px w-full text-gray-300"
      />

      <div className="-my-px bg-gray-300 px-6 py-1">
        <Link href={url} target="_blank">
          {t("bookmarks.watchTheVideo")}
        </Link>
      </div>

      <SvgIconTopCap
        size="inherit"
        className="w-full rotate-180 text-gray-300"
      />
    </div>
  );
};

export default FoldersListCardVideo;
