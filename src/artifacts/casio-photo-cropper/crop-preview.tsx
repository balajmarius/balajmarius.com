import { useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent } from "react";

import type { PhotoPlacement } from "@/artifacts/casio-photo-cropper/photo-crop";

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
  ArrowLeft: [-8, 0],
  ArrowRight: [8, 0],
  ArrowUp: [0, -8],
  ArrowDown: [0, 8],
} as const;

type Point = { x: number; y: number };
type Corner = (typeof corners)[number];
type PhotoGesture = {
  pointerId: number;
  startingPoint: Point;
  placement: PhotoPlacement;
  anchor?: Point;
};

type CropPreviewProps = {
  photoUrl: string;
  placement: PhotoPlacement;
  opacity: number;
  onPlacementChange: (placement: PhotoPlacement) => void;
  onOpacityChange: (opacity: number) => void;
};

export const CropPreview = ({
  photoUrl,
  placement,
  opacity,
  onPlacementChange,
  onOpacityChange,
}: CropPreviewProps) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const gesture = useRef<PhotoGesture | null>(null);
  const [pointerFocused, setPointerFocused] = useState(false);
  const handles = corners.map((corner) => ({
    corner,
    key: corner.join("-"),
    x: placement.x + placement.width * corner[0],
    y: placement.y + placement.height * corner[1],
  }));

  const positionInPreview = (event: PointerEvent<SVGElement>) => {
    const transform = svgRef.current?.getScreenCTM();
    return (
      transform &&
      new DOMPoint(event.clientX, event.clientY).matrixTransform(
        transform.inverse()
      )
    );
  };

  const startGesture = (
    event: PointerEvent<SVGRectElement>,
    corner?: Corner
  ) => {
    const startingPoint = positionInPreview(event);
    const svg = svgRef.current;
    if (!svg || !startingPoint || event.button !== 0 || gesture.current) {
      return;
    }

    const anchor = corner && {
      x: placement.x + (1 - corner[0]) * placement.width,
      y: placement.y + (1 - corner[1]) * placement.height,
    };

    gesture.current = {
      pointerId: event.pointerId,
      startingPoint,
      placement,
      anchor,
    };
    event.preventDefault();
    setPointerFocused(true);
    svg.focus({ preventScroll: true });
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const moveGesture = (event: PointerEvent<SVGSVGElement>) => {
    const active = gesture.current;
    const point = positionInPreview(event);
    if (!active || active.pointerId !== event.pointerId || !point) {
      return;
    }

    const dx = point.x - active.startingPoint.x;
    const dy = point.y - active.startingPoint.y;
    if (!active.anchor) {
      onPlacementChange(movePhoto(active.placement, dx, dy));
      return;
    }

    const x = active.startingPoint.x - active.anchor.x;
    const y = active.startingPoint.y - active.anchor.y;
    const scale = 1 + (dx * x + dy * y) / (x * x + y * y);
    onPlacementChange(
      zoomPhoto(active.placement, scale, active.anchor.x, active.anchor.y)
    );
  };

  const stopGesture = (event: PointerEvent<SVGSVGElement>) => {
    if (gesture.current?.pointerId === event.pointerId) {
      gesture.current = null;
    }
  };

  const moveWithKeyboard = (event: KeyboardEvent<SVGSVGElement>) => {
    setPointerFocused(false);
    const movement = arrowMovement[event.key as keyof typeof arrowMovement];
    if (movement) {
      event.preventDefault();
      onPlacementChange(movePhoto(placement, movement[0], movement[1]));
    }

    if (event.key === "+" || event.key === "=" || event.key === "-") {
      event.preventDefault();
      onPlacementChange(
        zoomPhoto(placement, event.key === "-" ? 1 / 1.125 : 1.125)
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
        <image
          {...placement}
          href={photoUrl}
          preserveAspectRatio="none"
          opacity={opacity * 0.0028}
        />
        <svg {...lcdCrop} viewBox={viewBox(lcdCrop)} overflow="hidden">
          <rect {...lcdCrop} fill="#FAFAFA" />
          <image
            {...placement}
            href={photoUrl}
            preserveAspectRatio="none"
            opacity={opacity / 100}
          />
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
