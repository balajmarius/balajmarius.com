import type { CSSProperties, ReactNode } from "react";

import { cn } from "@/utils/helpers";

import styles from "./styles.module.css";

type DiagramSvgProps = {
  viewBox: readonly [number, number, number, number];
  children: ReactNode;
  className?: string;
};

const DiagramSvg = ({ viewBox, children, className }: DiagramSvgProps) => (
  <div className={cn(styles.viewport, className)}>
    <svg
      className={styles.diagram}
      style={{ "--viewbox-width": `${viewBox[2]}px` } as CSSProperties}
      viewBox={viewBox.join(" ")}
      role="group"
    >
      {children}
    </svg>
  </div>
);

export default DiagramSvg;
