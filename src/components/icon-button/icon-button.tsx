import type { HTMLAttributes, ReactNode } from "react";
import { twMerge } from "tailwind-merge";

export type IconButtonProps = {
  children: ReactNode;
} & HTMLAttributes<HTMLSpanElement>;

const IconButton = ({ children, className, ...props }: IconButtonProps) => {
  return (
    <span
      className={twMerge(
        "flex items-center justify-center rounded-full px-1 py-1 bg-white cursor-pointer",
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
};

export default IconButton;
