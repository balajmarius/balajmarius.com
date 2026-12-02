import { useEffect, useRef, useState } from "react";
import type {
  Dispatch,
  KeyboardEvent,
  PointerEvent,
  SetStateAction,
} from "react";

import type {
  PhotoPlacement,
  Point,
} from "@/artifacts/casio-photo-cropper/photo-crop";

import { SvgIcon } from "@/components/svg-icon";
import { LcdOverlay } from "@/artifacts/casio-photo-cropper/lcd-overlay";
import {
  handleHitSize,
  lcdCrop,
  movePhoto,
  previewBounds,
  zoomPhoto,
} from "@/artifacts/casio-photo-cropper/photo-crop";
import styles from "@/artifacts/casio-photo-cropper/styles.module.css";

const viewBox = ({ x, y, width, height }: PhotoPlacement) =>
  `${x} ${y} ${width} ${height}`;

const corners = [
  [0, 0],
  [1, 0],
  [1, 1],
  [0, 1],
] as const;
const arrowMovement = {
  ArrowLeft: { label: "Move photo left", x: -8, y: 0, rotation: 180 },
  ArrowUp: { label: "Move photo up", x: 0, y: -8, rotation: -90 },
  ArrowDown: { label: "Move photo down", x: 0, y: 8, rotation: 90 },
  ArrowRight: { label: "Move photo right", x: 8, y: 0, rotation: 0 },
} as const;
const zoomInFactor = 1.125;
const zoomOutFactor = 1 / zoomInFactor;

type Corner = (typeof corners)[number];
type PhotoGesture = {
  pointerType: string;
  origin: Point;
  startingPlacement: PhotoPlacement;
  currentPlacement: PhotoPlacement;
  anchor?: Point;
  distance?: number;
};
type SafariGestureEvent = MouseEvent & { scale: number };

const positionInPreview = (
  svg: SVGSVGElement,
  { clientX, clientY }: { clientX: number; clientY: number }
) => {
  const transform = svg.getScreenCTM();
  return (
    transform &&
    new DOMPoint(clientX, clientY).matrixTransform(transform.inverse())
  );
};

const pinchPosition = (first: Point, second: Point) => ({
  origin: { x: (first.x + second.x) / 2, y: (first.y + second.y) / 2 },
  distance: Math.hypot(first.x - second.x, first.y - second.y),
});

type CropPreviewProps = {
  photoUrl: string;
  placement: PhotoPlacement;
  mirrored: boolean;
  opacity: number;
  onPlacementChange: Dispatch<SetStateAction<PhotoPlacement>>;
  onOpacityChange: (opacity: number) => void;
};

export const CropAdjustments = ({
  onPlacementChange,
}: Pick<CropPreviewProps, "onPlacementChange">) => (
  <div className={styles.adjustments}>
    <div
      className={styles.adjustmentGroup}
      role="group"
      aria-label="Move photo"
    >
      {Object.values(arrowMovement).map(({ label, x, y, rotation }) => (
        <button
          key={label}
          type="button"
          aria-label={label}
          onClick={() =>
            onPlacementChange((current) => movePhoto(current, x, y))
          }
        >
          <SvgIcon size="small" fill="none" aria-hidden="true">
            <path
              d="M3 8h10m-4-4 4 4-4 4"
              transform={`rotate(${rotation} 8 8)`}
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </SvgIcon>
        </button>
      ))}
    </div>
    <div
      className={styles.adjustmentGroup}
      role="group"
      aria-label="Zoom photo"
    >
      {[
        { label: "Zoom out", factor: zoomOutFactor, mark: "M4.5 6.5h4" },
        { label: "Zoom in", factor: zoomInFactor, mark: "M4.5 6.5h4m-2-2v4" },
      ].map(({ label, factor, mark }) => (
        <button
          key={label}
          type="button"
          aria-label={label}
          onClick={() =>
            onPlacementChange((current) => zoomPhoto(current, factor))
          }
        >
          <SvgIcon
            size="small"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <circle cx="6.5" cy="6.5" r="4.25" />
            <path d={`M9.5 9.5 13 13 ${mark}`} />
          </SvgIcon>
        </button>
      ))}
    </div>
  </div>
);

export const CropPreview = ({
  photoUrl,
  placement,
  mirrored,
  opacity,
  onPlacementChange,
  onOpacityChange,
}: CropPreviewProps) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const pointers = useRef(new Map<number, Point>());
  const gesture = useRef<PhotoGesture | null>(null);
  const [pointerFocused, setPointerFocused] = useState(false);
  const handles = corners.map((corner) => ({
    corner,
    key: corner.join("-"),
    x: placement.x + placement.width * corner[0],
    y: placement.y + placement.height * corner[1],
  }));
  const photo = {
    ...placement,
    href: photoUrl,
    preserveAspectRatio: "xMidYMid slice",
    transform: mirrored
      ? `translate(${2 * placement.x + placement.width} 0) scale(-1 1)`
      : undefined,
  };

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) {
      return;
    }

    let safariScale: number | undefined;
    const zoomAtPointer = (event: MouseEvent, factor: number) => {
      const origin = positionInPreview(svg, event);
      if (origin) {
        onPlacementChange((current) => zoomPhoto(current, factor, origin));
      }
    };

    const handleWheel = (event: WheelEvent) => {
      if (!event.ctrlKey || gesture.current || safariScale !== undefined) {
        return;
      }

      event.preventDefault();
      zoomAtPointer(event, Math.exp(-event.deltaY * 0.01));
    };

    const handleSafariStart = (event: Event) => {
      event.preventDefault();
      safariScale = gesture.current ? undefined : 1;
    };

    const handleSafariChange = (event: Event) => {
      event.preventDefault();
      const pinch = event as SafariGestureEvent;
      if (safariScale === undefined || gesture.current || !(pinch.scale > 0)) {
        return;
      }

      zoomAtPointer(pinch, pinch.scale / safariScale);
      safariScale = pinch.scale;
    };

    const handleSafariEnd = (event: Event) => {
      event.preventDefault();
      safariScale = undefined;
    };

    svg.addEventListener("wheel", handleWheel, { passive: false });
    svg.addEventListener("gesturestart", handleSafariStart);
    svg.addEventListener("gesturechange", handleSafariChange);
    svg.addEventListener("gestureend", handleSafariEnd);
    return () => {
      svg.removeEventListener("wheel", handleWheel);
      svg.removeEventListener("gesturestart", handleSafariStart);
      svg.removeEventListener("gesturechange", handleSafariChange);
      svg.removeEventListener("gestureend", handleSafariEnd);
    };
  }, [onPlacementChange]);

  const startGesture = (
    event: PointerEvent<SVGRectElement>,
    corner?: Corner
  ) => {
    const svg = svgRef.current;
    if (!svg || event.button !== 0) {
      return;
    }

    const active = gesture.current;
    if (
      active &&
      (pointers.current.size === 2 ||
        active.pointerType !== "touch" ||
        event.pointerType !== "touch")
    ) {
      return;
    }

    const point = positionInPreview(svg, event);
    if (!point) {
      return;
    }

    const anchor = corner && {
      x: placement.x + (1 - corner[0]) * placement.width,
      y: placement.y + (1 - corner[1]) * placement.height,
    };

    pointers.current.set(event.pointerId, point);
    const [first, second] = pointers.current.values();
    const currentPlacement = active?.currentPlacement ?? placement;
    gesture.current = {
      pointerType: event.pointerType,
      startingPlacement: currentPlacement,
      currentPlacement,
      ...(first && second
        ? pinchPosition(first, second)
        : { origin: point, anchor }),
    };
    event.preventDefault();
    setPointerFocused(true);
    svg.focus({ preventScroll: true });
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const moveGesture = (event: PointerEvent<SVGSVGElement>) => {
    const active = gesture.current;
    if (!active || !pointers.current.has(event.pointerId)) {
      return;
    }

    const point = positionInPreview(event.currentTarget, event);
    if (!point) {
      return;
    }

    pointers.current.set(event.pointerId, point);
    const [first, second] = pointers.current.values();
    if (first && second && active.distance !== undefined) {
      const { origin, distance } = pinchPosition(first, second);
      if (active.distance === 0) {
        active.origin = origin;
        active.distance = distance;
        return;
      }

      active.currentPlacement = zoomPhoto(
        active.startingPlacement,
        distance / active.distance,
        active.origin,
        origin
      );
      onPlacementChange(active.currentPlacement);
      return;
    }

    const dx = point.x - active.origin.x;
    const dy = point.y - active.origin.y;
    if (active.anchor) {
      const x = active.origin.x - active.anchor.x;
      const y = active.origin.y - active.anchor.y;
      const scale = 1 + (dx * x + dy * y) / (x * x + y * y);
      active.currentPlacement = zoomPhoto(
        active.startingPlacement,
        scale,
        active.anchor
      );
    } else {
      active.currentPlacement = movePhoto(active.startingPlacement, dx, dy);
    }
    onPlacementChange(active.currentPlacement);
  };

  const stopGesture = (event: PointerEvent<SVGSVGElement>) => {
    if (!pointers.current.delete(event.pointerId)) {
      return;
    }

    const active = gesture.current;
    const [remaining] = pointers.current.values();
    gesture.current =
      active && remaining
        ? {
            pointerType: active.pointerType,
            origin: remaining,
            startingPlacement: active.currentPlacement,
            currentPlacement: active.currentPlacement,
          }
        : null;
  };

  const moveWithKeyboard = (event: KeyboardEvent<SVGSVGElement>) => {
    setPointerFocused(false);
    const movement = arrowMovement[event.key as keyof typeof arrowMovement];
    if (movement) {
      event.preventDefault();
      onPlacementChange((current) =>
        movePhoto(current, movement.x, movement.y)
      );
    }

    if (event.key === "+" || event.key === "=" || event.key === "-") {
      event.preventDefault();
      onPlacementChange((current) =>
        zoomPhoto(current, event.key === "-" ? zoomOutFactor : zoomInFactor)
      );
    }
  };

  return (
    <div className={styles.preview}>
      <svg
        className={styles.photoLayer}
        viewBox={viewBox(previewBounds)}
        aria-hidden="true"
      >
        <image {...photo} opacity={opacity * 0.0028} />
        <svg {...lcdCrop} viewBox={viewBox(lcdCrop)} overflow="hidden">
          <rect {...lcdCrop} fill="#FAFAFA" />
          <image {...photo} opacity={opacity / 100} />
        </svg>
        <rect {...placement} fill="none" stroke="#0E63FF" />
        {handles.map(({ key, x, y }) => (
          <rect
            key={key}
            x={x - 4}
            y={y - 4}
            width="8"
            height="8"
            fill="#FAFAFA"
            stroke="#0E63FF"
          />
        ))}
      </svg>
      <svg
        ref={svgRef}
        className={styles.cropScene}
        viewBox={viewBox(previewBounds)}
        role="group"
        aria-label="Photo crop. Use arrow keys to move and plus or minus to zoom."
        tabIndex={0}
        data-pointer-focused={pointerFocused || undefined}
        onPointerMove={moveGesture}
        onPointerUp={stopGesture}
        onPointerCancel={stopGesture}
        onLostPointerCapture={stopGesture}
        onKeyDown={moveWithKeyboard}
        onBlur={() => setPointerFocused(false)}
      >
        <svg
          {...previewBounds}
          viewBox={viewBox(previewBounds)}
          overflow="hidden"
          aria-hidden="true"
        >
          <rect
            {...placement}
            className={styles.photoHit}
            fill="transparent"
            onPointerDown={startGesture}
          />
        </svg>
        <g aria-hidden="true">
          {handles.map(({ corner, key, x, y }) => (
            <rect
              key={key}
              x={x - handleHitSize / 2}
              y={y - handleHitSize / 2}
              width={handleHitSize}
              height={handleHitSize}
              fill="transparent"
              className={styles.resizeHandle}
              style={{
                cursor: corner[0] === corner[1] ? "nwse-resize" : "nesw-resize",
              }}
              onPointerDown={(event) => startGesture(event, corner)}
            />
          ))}
        </g>
        <LcdOverlay />
      </svg>
      <label className={styles.opacityControl}>
        <span>Opacity</span>
        <span className={styles.opacityRail}>
          <span
            className={styles.opacityTrack}
            style={{
              background: `linear-gradient(to top, #0E63FF ${opacity}%, #DFE0E7 ${opacity}%)`,
            }}
            aria-hidden="true"
          />
          <span
            className={styles.opacityThumb}
            style={{ top: `${100 - opacity}%` }}
            aria-hidden="true"
          />
          <input
            type="range"
            min="0"
            max="100"
            value={opacity}
            aria-label="Opacity"
            aria-valuetext={`${opacity}%`}
            onChange={(event) =>
              onOpacityChange(event.currentTarget.valueAsNumber)
            }
          />
        </span>
        <span className={styles.opacityValue} aria-hidden="true">
          {opacity}%
        </span>
      </label>
    </div>
  );
};
