import { motion } from "framer-motion";

import styles from "@/artifacts/casio-ac-reset/styles.module.css";

const acResetRippleAnimation = {
  initial: { opacity: 0, transform: "scale(1)" },
  animate: {
    opacity: [0.28, 0.24, 0],
    transform: ["scale(1)", "scale(1.9)", "scale(2.6)"],
  },
  transition: {
    duration: 0.9,
    times: [0, 0.38, 1],
    ease: [0.33, 1, 0.68, 1] as const,
    repeat: Infinity,
    repeatDelay: 1.4,
  },
};

type Position = { x: number; y: number };
type PlugProps = Position & { ripple?: boolean };

type SocketProps = Position & { highlighted?: boolean; occupied?: boolean };

const connectorRadius = 6.5;
const connectorStrokeWidth = 1.25;

export const ResetPlug = ({ x, y, ripple = false }: PlugProps) => (
  <g aria-hidden="true">
    {ripple && (
      <motion.circle
        cx={x}
        cy={y}
        r={connectorRadius}
        className={styles.plugRipple}
        {...acResetRippleAnimation}
      />
    )}
    <circle
      cx={x}
      cy={y}
      r={connectorRadius}
      strokeWidth={connectorStrokeWidth}
      className={styles.plug}
    />
  </g>
);

export const ResetSocket = ({
  x,
  y,
  highlighted = false,
  occupied = false,
}: SocketProps) => (
  <g
    transform={`translate(${x} ${y})`}
    className={styles.socket}
    data-highlighted={highlighted || undefined}
    data-occupied={occupied || undefined}
    aria-hidden="true"
  >
    <circle
      r={connectorRadius}
      strokeWidth={connectorStrokeWidth}
      className={styles.socketRing}
    />
    <circle r={2.5} fill="var(--wire-blue)" />
  </g>
);
