export const SvgIconSizes = ["inherit", "small", "medium"] as const;

export type SvgIconSize = (typeof SvgIconSizes)[number];
export type SvgIconSizeMapping = Record<SvgIconSize, string>;
