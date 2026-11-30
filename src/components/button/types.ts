export const ButtonVariants = ["default", "transparent"] as const;

export type ButtonVariant = (typeof ButtonVariants)[number];
export type ButtonVariantMapping = Record<ButtonVariant, string>;
