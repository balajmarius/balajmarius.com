import type { HTMLAttributes, ReactNode } from "react";

export type CardProps = {
  children: ReactNode;
} & HTMLAttributes<HTMLDivElement>;

const Card = ({ children }: CardProps) => {
  return (
    <div className="flex flex-col gap-3 rounded-3xl bg-blue-100 p-3">
      {children}
    </div>
  );
};

export default Card;
