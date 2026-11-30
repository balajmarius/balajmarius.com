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
  retainingTabReleaseThreshold,
} from "@/artifacts/casio-lcd-holder/holder-views";
import styles from "@/artifacts/casio-lcd-holder/styles.module.css";

const screenBounds = getScreenBounds(1);
const seatedBounds = getScreenBounds(0);
const screenReleaseDistance = screenBounds.y - seatedBounds.y;
const screenInset = 28;
const screenTiltLimit = 7;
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
const tabReturnTransition = {
  type: "spring",
  duration: 0.32,
  bounce: 0.58,
} as const;
const tabRippleAnimation = {
  initial: { opacity: 0, transform: "scale(1)" },
  animate: {
    opacity: [0, 0.96, 0.68, 0],
    transform: ["scale(1)", "scale(1.3)", "scale(1.9)", "scale(2.45)"],
  },
  transition: {
    ...settleTransition,
    duration: 0.9,
    times: [0, 0.18, 0.48, 1],
    repeat: Infinity,
    repeatDelay: 1.4,
  },
};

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
  | {
      control: "screen";
      offset: Point;
      scale: Point;
      grip: Point;
      angle: number;
    }
);

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const toRadians = (degrees: number) => (degrees * Math.PI) / 180;

const rotatePoint = ({ x, y }: Point, angle: number) => {
  const radians = toRadians(angle);
  const cos = Math.cos(radians);
  const sin = Math.sin(radians);
  return { x: x * cos - y * sin, y: x * sin + y * cos };
};

const CasioLcdHolder = () => {
  const [released, setReleased] = useState(false);
  const [screenDragging, setScreenDragging] = useState(false);
  const releasedRef = useRef(false);
  const rearFrame = useRef<HTMLDivElement>(null);
  const frontFrame = useRef<HTMLDivElement>(null);
  const tabButton = useRef<HTMLButtonElement>(null);
  const gesture = useRef<Gesture | null>(null);
  const draggedControl = useRef<Control | null>(null);
  const tabProgress = useMotionValue(0);
  const detachedLift = useMotionValue<number | null>(null);
  const screenRelease = useTransform(() => {
    const clipLift = clamp(tabProgress.get(), 0, 1);
    return detachedLift.get() ?? clipLift;
  });
  const screenX = useMotionValue(0);
  const screenY = useMotionValue(0);
  const screenAngle = useMotionValue(0);
  const reducedMotion = useReducedMotion();
  const screenTransform = useTransform(() => {
    const x = (100 * screenX.get()) / screenBounds.width;
    const lift = screenRelease.get() * screenReleaseDistance;
    const y = (100 * (screenY.get() + lift)) / screenBounds.height;
    return `translate(${x}%, ${y}%) rotate(${screenAngle.get()}deg)`;
  });

  const placeScreen = ({ x, y }: Point, animated = false, angle = 0) => {
    const radians = toRadians(angle);
    const cos = Math.abs(Math.cos(radians));
    const sin = Math.abs(Math.sin(radians));
    const extraX =
      (screenBounds.width * (cos - 1) + screenBounds.height * sin) / 2;
    const extraY =
      (screenBounds.height * (cos - 1) + screenBounds.width * sin) / 2;
    const liftAdjustment = (1 - screenRelease.get()) * screenReleaseDistance;
    const nextX = clamp(x, limits.left + extraX, limits.right - extraX);
    const nextY = clamp(
      y,
      limits.top + liftAdjustment + extraY,
      limits.bottom + liftAdjustment - extraY
    );
    screenX.stop();
    screenY.stop();
    screenAngle.stop();
    if (animated && !reducedMotion) {
      animate(screenX, nextX, settleTransition);
      animate(screenY, nextY, settleTransition);
      animate(screenAngle, angle, settleTransition);
    } else {
      screenX.set(nextX);
      screenY.set(nextY);
      screenAngle.set(angle);
    }
  };

  const setScreenReleased = (next: boolean) => {
    releasedRef.current = next;
    setReleased(next);
  };

  const returnTabs = (animated: boolean) => {
    tabProgress.stop();
    if (animated && !reducedMotion) {
      animate(tabProgress, 0, tabReturnTransition);
    } else {
      tabProgress.set(0);
    }
  };

  const markScreenMoved = (animated: boolean) => {
    if (detachedLift.get() === null) {
      // ABOUTME: Freeze the LCD at its current height before the plastic rebounds.
      detachedLift.set(clamp(tabProgress.get(), 0, 1));
      returnTabs(animated);
    }
  };

  const seatScreen = (animated: boolean) => {
    detachedLift.set(null);
    placeScreen({ x: 0, y: 0 }, animated);
    setScreenReleased(false);
    returnTabs(animated);
  };

  const settleTab = (next: boolean, immediate = false) => {
    if (next && detachedLift.get() !== null) {
      returnTabs(!immediate);
      return;
    }

    if (!next) {
      seatScreen(!immediate);
      return;
    }

    tabProgress.stop();
    if (immediate || reducedMotion) {
      tabProgress.set(1);
      setScreenReleased(true);
    } else {
      animate(tabProgress, 1, {
        ...tabTransition,
        onComplete: () => setScreenReleased(true),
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
      screenAngle.stop();
      const handle = event.currentTarget.getBoundingClientRect();
      const scale = {
        x: holderViewWidth / width,
        y: holderViewHeight / height,
      };
      const angle = screenAngle.get();
      const grip = {
        x: (start.x - handle.left - handle.width / 2) * scale.x,
        y: (start.y - handle.top - handle.height / 2) * scale.y,
      };
      gesture.current = {
        ...base,
        control,
        offset: { x: screenX.get(), y: screenY.get() },
        scale,
        grip: rotatePoint(grip, -angle),
        angle,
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
        openedDuringDrag ? retainingTabReleaseThreshold : 0,
        1
      );
      tabProgress.set(progress);
      if (!releasedRef.current && progress >= retainingTabReleaseThreshold) {
        setScreenReleased(true);
      }
    } else {
      const dx = x * active.scale.x;
      const dy = y * active.scale.y;
      const gripSide = clamp((2 * active.grip.x) / screenBounds.width, -1, 1);
      const tilt = reducedMotion ? 0 : -gripSide * screenTiltLimit;
      const angle =
        active.angle +
        (tilt - active.angle) * Math.min(1, Math.hypot(dx, dy) / 120);
      const startGrip = rotatePoint(active.grip, active.angle);
      const currentGrip = rotatePoint(active.grip, angle);
      // ABOUTME: Offset the rotation so the point being held stays under the pointer.
      placeScreen(
        {
          x: active.offset.x + dx + startGrip.x - currentGrip.x,
          y: active.offset.y + dy + startGrip.y - currentGrip.y,
        },
        false,
        angle
      );
      markScreenMoved(true);
    }
  };

  const finishDrag = (event: PointerEvent<HTMLButtonElement>) => {
    const active = gesture.current;
    if (!active || active.pointerId !== event.pointerId) {
      return;
    }

    const canceled = event.type !== "pointerup";
    gesture.current = null;
    if (active.moved || canceled) {
      draggedControl.current = active.control;
    }
    if (active.control === "tab") {
      const isReleased = releasedRef.current;
      const next =
        !canceled &&
        active.moved &&
        active.startedReleased &&
        detachedLift.get() === null
          ? tabProgress.get() >= retainingTabReleaseThreshold
          : isReleased;
      settleTab(next, isReleased && !next);
    } else {
      // ABOUTME: Dropping or losing pointer capture keeps the last rendered LCD pose.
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
    } else if (keyboard) {
      if (detachedLift.get() !== null) {
        seatScreen(false);
        tabButton.current?.focus({ preventScroll: true });
      } else {
        placeScreen({ x: 0, y: limits.bottom });
        markScreenMoved(false);
      }
    }
  };

  const moveScreenByKey = (event: KeyboardEvent<HTMLButtonElement>) => {
    const step = screenSteps[event.key as keyof typeof screenSteps];
    if (!step) {
      return;
    }

    event.preventDefault();
    const x = screenX.get();
    const y = screenY.get();
    placeScreen({ x: x + step.x, y: y + step.y }, false, screenAngle.get());
    if (screenX.get() !== x || screenY.get() !== y) {
      markScreenMoved(false);
    }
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
          ref={tabButton}
          type="button"
          className={styles.tabHandle}
          aria-label={
            released ? "Reset the LCD holder" : "Release the rear retaining tab"
          }
          onPointerDown={(event) => beginDrag(event, "tab")}
          onPointerMove={moveDrag}
          onPointerUp={finishDrag}
          onPointerCancel={finishDrag}
          onLostPointerCapture={finishDrag}
          onClick={(event) => activate(event, "tab")}
        >
          {!released && (
            <motion.span
              aria-hidden="true"
              className={styles.tabRipple}
              {...(reducedMotion
                ? {
                    initial: false,
                    animate: { opacity: 0.86, transform: "scale(1.65)" },
                    transition: { duration: 0 },
                  }
                : tabRippleAnimation)}
            />
          )}
        </button>
      </div>
      <div ref={frontFrame} className={styles.frontPhoto}>
        <HolderFrontView
          tabProgress={tabProgress}
          screenRelease={screenRelease}
          screenReleased={released}
          screenX={screenX}
          screenY={screenY}
          screenAngle={screenAngle}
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
          onPointerUp={finishDrag}
          onPointerCancel={finishDrag}
          onLostPointerCapture={finishDrag}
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
