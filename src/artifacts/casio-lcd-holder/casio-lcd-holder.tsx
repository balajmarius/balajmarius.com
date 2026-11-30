"use client";

import { useRef, useState } from "react";
import type { KeyboardEvent, MouseEvent, PointerEvent } from "react";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "framer-motion";

import {
  getScreenBounds,
  holderViewHeight,
  holderViewWidth,
  HolderFrontView,
  HolderRearView,
} from "@/artifacts/casio-lcd-holder/holder-views";
import styles from "@/artifacts/casio-lcd-holder/styles.module.css";

const screenBounds = getScreenBounds(1);
const seatedBounds = getScreenBounds(0);
const screenReleaseDistance = screenBounds.y - seatedBounds.y;
const screenInset = 28;
const releaseThreshold = 0.64;
const limits = {
  left: screenInset - screenBounds.x,
  right: holderViewWidth - screenInset - screenBounds.x - screenBounds.width,
  top: screenInset - screenBounds.y,
  bottom: holderViewHeight - screenInset - screenBounds.y - screenBounds.height,
};

const settleTransition = {
  duration: 0.22,
  ease: [0.33, 1, 0.68, 1] as const,
};
const tabTransition = { ...settleTransition, duration: 0.14 };
const screenReleaseTransition = { ...settleTransition, duration: 0.16 };

const screenSteps = {
  ArrowDown: { x: 0, y: 40 },
  ArrowUp: { x: 0, y: -40 },
  ArrowLeft: { x: -40, y: 0 },
  ArrowRight: { x: 40, y: 0 },
} as const;

type Point = { x: number; y: number };
type Control = "tab" | "screen";
type Gesture = {
  pointerId: number;
  start: Point;
  moved: boolean;
} & (
  | {
      control: "tab";
      startProgress: number;
      dragDistance: number;
      startedReleased: boolean;
    }
  | { control: "screen"; offset: Point; scale: Point }
);

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const CasioLcdHolder = () => {
  const [released, setReleased] = useState(false);
  const [screenDragging, setScreenDragging] = useState(false);
  const releasedRef = useRef(false);
  const rearFrame = useRef<HTMLDivElement>(null);
  const frontFrame = useRef<HTMLDivElement>(null);
  const gesture = useRef<Gesture | null>(null);
  const draggedControl = useRef<Control | null>(null);
  const tabProgress = useMotionValue(0);
  const screenRelease = useMotionValue(0);
  const screenX = useMotionValue(0);
  const screenY = useMotionValue(0);
  const reducedMotion = useReducedMotion();
  const screenTransform = useTransform(() => {
    const x = (100 * screenX.get()) / screenBounds.width;
    const lift = screenRelease.get() * screenReleaseDistance;
    const y = (100 * (screenY.get() + lift)) / screenBounds.height;
    return `translate(${x}%, ${y}%)`;
  });

  const placeScreen = ({ x, y }: Point, animated = false) => {
    const nextX = clamp(x, limits.left, limits.right);
    const nextY = clamp(y, limits.top, limits.bottom);
    screenX.stop();
    screenY.stop();
    if (animated && !reducedMotion) {
      animate(screenX, nextX, settleTransition);
      animate(screenY, nextY, settleTransition);
    } else {
      screenX.set(nextX);
      screenY.set(nextY);
    }
  };

  const releaseScreen = (next: boolean, immediate = false) => {
    if (next === releasedRef.current) {
      return;
    }

    releasedRef.current = next;
    setReleased(next);
    screenRelease.stop();
    const progress = next ? 1 : 0;
    if (immediate || reducedMotion) {
      screenRelease.set(progress);
    } else {
      animate(screenRelease, progress, screenReleaseTransition);
    }
  };

  const settleTab = (next: boolean, immediate = false) => {
    tabProgress.stop();
    if (!next) {
      placeScreen({ x: 0, y: 0 });
      releaseScreen(false, true);
    }

    const progress = next ? 1 : 0;
    if (immediate || reducedMotion) {
      tabProgress.set(progress);
      if (next) {
        releaseScreen(true, true);
      }
    } else {
      animate(tabProgress, progress, {
        ...tabTransition,
        onComplete: () => {
          if (next) {
            releaseScreen(true);
          }
        },
      });
    }
  };

  const beginDrag = (
    event: PointerEvent<HTMLButtonElement>,
    control: Control
  ) => {
    if (event.button !== 0 || !event.isPrimary || gesture.current) {
      return;
    }

    const frame = control === "tab" ? rearFrame.current : frontFrame.current;
    if (!frame) {
      return;
    }
    const { width, height } = frame.getBoundingClientRect();
    if (!width || !height) {
      return;
    }

    const start = { x: event.clientX, y: event.clientY };
    const base = { start, pointerId: event.pointerId, moved: false };
    draggedControl.current = null;

    if (control === "tab") {
      tabProgress.stop();
      gesture.current = {
        ...base,
        control,
        startProgress: tabProgress.get(),
        dragDistance: Math.max(14, height / 10),
        startedReleased: releasedRef.current,
      };
    } else {
      screenX.stop();
      screenY.stop();
      gesture.current = {
        ...base,
        control,
        offset: { x: screenX.get(), y: screenY.get() },
        scale: { x: holderViewWidth / width, y: holderViewHeight / height },
      };
      setScreenDragging(true);
    }
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const moveDrag = (event: PointerEvent<HTMLButtonElement>) => {
    const active = gesture.current;
    if (!active || active.pointerId !== event.pointerId) {
      return;
    }

    const x = event.clientX - active.start.x;
    const y = event.clientY - active.start.y;
    if (!active.moved && Math.hypot(x, y) < 4) {
      return;
    }

    active.moved = true;
    if (active.control === "tab") {
      const openedDuringDrag = !active.startedReleased && releasedRef.current;
      const progress = clamp(
        active.startProgress + y / active.dragDistance,
        openedDuringDrag ? releaseThreshold : 0,
        1
      );
      tabProgress.set(progress);
      if (!active.startedReleased && progress >= releaseThreshold) {
        releaseScreen(true);
      }
    } else {
      placeScreen({
        x: active.offset.x + x * active.scale.x,
        y: active.offset.y + y * active.scale.y,
      });
    }
  };

  const endDrag = (event: PointerEvent<HTMLButtonElement>) => {
    const active = gesture.current;
    if (!active || active.pointerId !== event.pointerId) {
      return;
    }

    gesture.current = null;
    if (active.moved) {
      draggedControl.current = active.control;
    }
    if (active.control === "tab") {
      const isReleased = releasedRef.current;
      const next =
        active.moved && active.startedReleased
          ? tabProgress.get() >= releaseThreshold
          : isReleased;
      settleTab(next, isReleased && !next);
    } else {
      setScreenDragging(false);
    }
  };

  const cancelDrag = (event: PointerEvent<HTMLButtonElement>) => {
    const active = gesture.current;
    if (!active || active.pointerId !== event.pointerId) {
      return;
    }

    draggedControl.current = active.control;
    gesture.current = null;
    if (active.control === "tab") {
      settleTab(releasedRef.current);
    } else {
      placeScreen(active.offset);
      setScreenDragging(false);
    }
  };

  const activate = (event: MouseEvent<HTMLButtonElement>, control: Control) => {
    if (
      gesture.current ||
      (event.detail !== 0 && draggedControl.current === control)
    ) {
      return;
    }

    const keyboard = event.detail === 0;
    if (control === "tab") {
      const isReleased = releasedRef.current;
      settleTab(!isReleased, keyboard || isReleased);
    } else {
      const atOrigin = screenX.get() === 0 && screenY.get() === 0;
      placeScreen({ x: 0, y: atOrigin ? limits.bottom : 0 }, !keyboard);
    }
  };

  const moveScreenByKey = (event: KeyboardEvent<HTMLButtonElement>) => {
    const step = screenSteps[event.key as keyof typeof screenSteps];
    if (!step) {
      return;
    }

    event.preventDefault();
    placeScreen({ x: screenX.get() + step.x, y: screenY.get() + step.y });
  };

  return (
    <div className={styles.artifact}>
      <span className={styles.stripLabel}>Conductive rubber strip</span>
      <div ref={rearFrame} className={styles.rearPhoto}>
        <HolderRearView tabProgress={tabProgress} className={styles.view} />
        <svg className={styles.leader} viewBox="0 0 208 195" aria-hidden="true">
          <line x1="114" y1="-8" x2="114" y2="62" />
          <circle cx="114" cy="62" r="2.8" />
        </svg>
        <button
          type="button"
          className={styles.tabHandle}
          aria-label={
            released ? "Reset the LCD holder" : "Release the rear retaining tab"
          }
          onPointerDown={(event) => beginDrag(event, "tab")}
          onPointerMove={moveDrag}
          onPointerUp={endDrag}
          onPointerCancel={cancelDrag}
          onLostPointerCapture={cancelDrag}
          onClick={(event) => activate(event, "tab")}
        />
      </div>
      <div ref={frontFrame} className={styles.frontPhoto}>
        <HolderFrontView
          tabProgress={tabProgress}
          screenRelease={screenRelease}
          screenX={screenX}
          screenY={screenY}
          className={styles.view}
        />
        <motion.button
          type="button"
          className={styles.screenHandle}
          disabled={!released}
          aria-label="Move the LCD"
          aria-describedby="casio-lcd-holder-keyboard-help"
          data-dragging={screenDragging || undefined}
          style={{
            left: `${(screenBounds.x / holderViewWidth) * 100}%`,
            top: `${(seatedBounds.y / holderViewHeight) * 100}%`,
            width: `${(screenBounds.width / holderViewWidth) * 100}%`,
            height: `${(screenBounds.height / holderViewHeight) * 100}%`,
            transform: screenTransform,
          }}
          onPointerDown={(event) => beginDrag(event, "screen")}
          onPointerMove={moveDrag}
          onPointerUp={endDrag}
          onPointerCancel={cancelDrag}
          onLostPointerCapture={cancelDrag}
          onClick={(event) => activate(event, "screen")}
          onKeyDown={moveScreenByKey}
        />
      </div>
      <span id="casio-lcd-holder-keyboard-help" className="sr-only">
        Use the arrow keys to move the LCD. Press Enter to slide it down or
        return it to the holder.
      </span>
      <span className="sr-only" role="status">
        {released &&
          "The retaining tab is released. You can move the LCD within the photo."}
      </span>
    </div>
  );
};

export default CasioLcdHolder;
