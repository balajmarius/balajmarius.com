import { useRef } from "react";
import {
  motion,
  useMotionValueEvent,
  useSpring,
  useTransform,
} from "framer-motion";
import type { MotionValue } from "framer-motion";

import frontMatPhoto from "@/artifacts/casio-lcd-holder/lcd-holder-front-mat.webp";
import frontRetainerPhoto from "@/artifacts/casio-lcd-holder/lcd-holder-front-retainers.webp";
import frontTabBase from "@/artifacts/casio-lcd-holder/lcd-holder-front-tab-underlay.webp";
import frontPhoto from "@/artifacts/casio-lcd-holder/lcd-holder-front.webp";
import screenPhoto from "@/artifacts/casio-lcd-holder/lcd-screen.webp";
import rearTabBase from "@/artifacts/casio-lcd-holder/lcd-holder-rear-tab-base.webp";
import rearPhoto from "@/artifacts/casio-lcd-holder/lcd-holder-rear.webp";

export const holderViewWidth = 1280;
export const holderViewHeight = 1200;
export const retainingTabReleaseThreshold = 0.64;

const photoSize = holderViewWidth;
const frameRadius = 74;
const bendStripCount = 8;
const frontCamera = { x: 640, y: 616, shiftX: 16, rotation: 2, scale: 1.52 };
const frontCameraRadians = (frontCamera.rotation * Math.PI) / 180;
const frontCameraCosine = Math.cos(frontCameraRadians);
const frontCameraSine = Math.sin(frontCameraRadians);

const frontView = {
  photo: "casio-lcd-holder-front-photo",
  retainers: "casio-lcd-holder-front-retainers",
  frame: "casio-lcd-holder-front-frame",
  top: 16,
  camera: `translate(${frontCamera.shiftX} 0) translate(${frontCamera.x} ${frontCamera.y}) rotate(${frontCamera.rotation}) scale(${frontCamera.scale}) translate(${-frontCamera.x} ${-frontCamera.y})`,
};
const rearView = {
  photo: "casio-lcd-holder-rear-photo",
  frame: "casio-lcd-holder-rear-frame",
  top: 52,
  camera: "translate(640 652) scale(1.14) translate(-640 -652)",
};

const screenTopLeft = { x: 376.7, y: 490 };
const screenTopRight = { x: 866.7, y: 470 };
const screenBottomRight = { x: 883.3, y: 750 };
const screenBottomLeft = { x: 390, y: 770 };
const screenCorners = [
  screenTopLeft,
  screenTopRight,
  screenBottomRight,
  screenBottomLeft,
];
const frontScreenPath = `M${screenCorners.map(({ x, y }) => `${x} ${y}`).join(" L")} Z`;
const screenWidth = screenTopRight.x - screenTopLeft.x;
const screenHeight = screenBottomLeft.y - screenTopLeft.y;
const screenPlacement = `matrix(1 ${(screenTopRight.y - screenTopLeft.y) / screenWidth} ${(screenBottomLeft.x - screenTopLeft.x) / screenHeight} 1 ${screenTopLeft.x} ${screenTopLeft.y})`;
const screenTexture = "casio-lcd-holder-screen-texture";
const upperGlassHeight = 22;
const lowerGlassHeight = 10;
const activeImageTop = 57;
const activeImageBottom = 341;
const screenSections = [
  {
    y: 0,
    height: upperGlassHeight,
    sourceY: 0,
    sourceHeight: activeImageTop,
    opacity: 0.25,
  },
  {
    y: upperGlassHeight,
    height: screenHeight - upperGlassHeight - lowerGlassHeight,
    sourceY: activeImageTop,
    sourceHeight: activeImageBottom - activeImageTop,
    opacity: 1,
  },
  {
    y: screenHeight - lowerGlassHeight,
    height: lowerGlassHeight,
    sourceY: activeImageBottom,
    sourceHeight: screenPhoto.height - activeImageBottom,
    opacity: 0.22,
  },
];
const contactDots = [123.8, 143.6, 162.8];
const frontScreenShadow = "casio-lcd-holder-front-screen-shadow";
const frontScreenContactShadow = "casio-lcd-holder-front-screen-contact-shadow";
const upperRailClip = "casio-lcd-holder-upper-rail";
const lowerRailClip = "casio-lcd-holder-lower-rail";
const frontTabClip = "casio-lcd-holder-front-clip";
const frontTabMatMask = "casio-lcd-holder-front-tab-mat-mask";
const frontTabMatBounds = { x: 530, y: 742, width: 208, height: 69 };
// ABOUTME: Align clean rows from the same photo with the grid behind the bending tab.
const frontTabMatPlacement =
  "matrix(0.99419 -0.00079 -0.00083 0.98491 -35.38 -435.95)";
const upperRailOutline =
  "M379 487 L858 466 Q864 470 863 489 L575 503 Q560 503 553 494 L498 495 Q488 496 483 504 L392 513 L384 513 Z";
const lowerRailOutline =
  "M391 759 L494 758 L535 756 L535 783 L388 786 Z M731 748 L761 746 L870 741 L888 751 L876 765 L731 773 Z";
const rearLipTop =
  "Q525 846 533 841 Q539 837 553 837 L752 836 Q764 836 767 845 L772 856";
const rearTab = {
  outline: `M477 859 L522 859 ${rearLipTop} L817 857 L815 872 L715 874 Q684 876 674 890 Q664 902 649 902 Q633 902 619 890 Q606 876 580 875 L478 875 Z M639 875 L663 874 Q658 888 650 888 Q643 887 639 875 Z`,
  left: 477,
  right: 817,
  bend: 18,
};
const frontTab = {
  outline:
    "M536 776 Q538 761 550 757 L707 748 Q725 748 730 763 L731 776 L670 782 Q654 785 648 795 Q636 808 626 800 L605 790 Q595 785 581 785 L535 786 Z",
  left: 535,
  right: 731,
  bend: 16,
};
const screenReleaseOffset =
  frontTab.bend * frontCamera.scale * frontCameraCosine;

type ViewProps = {
  className?: string;
  tabProgress: MotionValue<number>;
};
type TabGeometry = typeof rearTab;

const restingScreenBounds = (() => {
  const points = screenCorners.map(({ x, y }) => {
    const localX = (x - frontCamera.x) * frontCamera.scale;
    const localY = (y - frontCamera.y) * frontCamera.scale;
    return {
      x:
        frontCamera.shiftX +
        frontCamera.x +
        localX * frontCameraCosine -
        localY * frontCameraSine,
      y:
        frontCamera.y -
        frontView.top +
        localX * frontCameraSine +
        localY * frontCameraCosine,
    };
  });

  const xs = points.map(({ x }) => x);
  const ys = points.map(({ y }) => y);
  const x = Math.min(...xs);
  const y = Math.min(...ys);
  return { x, y, width: Math.max(...xs) - x, height: Math.max(...ys) - y };
})();

const screenPivot = {
  x: restingScreenBounds.x + restingScreenBounds.width / 2,
  y: frontView.top + restingScreenBounds.y + restingScreenBounds.height / 2,
};
const getScreenRotation = (angle: number) =>
  `rotate(${angle} ${screenPivot.x} ${screenPivot.y})`;

export const getScreenBounds = (releaseProgress: number) => ({
  ...restingScreenBounds,
  y: restingScreenBounds.y + releaseProgress * screenReleaseOffset,
});

const PhotoClip = ({ id, top }: { id: string; top: number }) => (
  <clipPath id={id}>
    <rect
      y={top}
      width={photoSize}
      height={holderViewHeight}
      rx={frameRadius}
    />
  </clipPath>
);

const getTabOpacity = (progress: number) =>
  Math.min(1, Math.abs(progress) / 0.08);

const ScreenAssembly = () => (
  <g transform={screenPlacement}>
    {screenSections.map(({ y, height, sourceY, sourceHeight, opacity }) => (
      <svg
        key={sourceY}
        y={y}
        width={screenWidth}
        height={height}
        viewBox={`0 ${sourceY} ${screenPhoto.width} ${sourceHeight}`}
        preserveAspectRatio="none"
        overflow="hidden"
        opacity={opacity}
      >
        <use href={`#${screenTexture}`} />
        {y === 0 && (
          // ABOUTME: Sample clean glass beside the original contacts so only the repositioned contacts are visible.
          <svg x={207} y={26} width={79} height={20} viewBox="287 26 79 20">
            <use href={`#${screenTexture}`} />
          </svg>
        )}
      </svg>
    ))}
    {contactDots.map((x) => (
      <circle key={x} cx={x} cy={14} r={3} fill="#c59845" />
    ))}
  </g>
);

const TabStrip = ({
  photoId,
  tab,
  index,
  progress,
}: {
  photoId: string;
  tab: TabGeometry;
  index: number;
  progress: MotionValue<number>;
}) => {
  const id = `${photoId}-${index}`;
  const group = useRef<SVGGElement>(null);
  const width = (tab.right - tab.left) / bendStripCount;
  const left = tab.left + width * index;
  const before = Math.sin((Math.PI * index) / bendStripCount) ** 2 * tab.bend;
  const after =
    Math.sin((Math.PI * (index + 1)) / bendStripCount) ** 2 * tab.bend;
  const slope = (after - before) / width;
  // ABOUTME: Each narrow strip shears to meet the next while the tab stays fixed at its ends.
  const getTransform = (value: number) =>
    `matrix(1 ${slope * value} 0 1 0 ${(before - slope * left) * value})`;
  useMotionValueEvent(progress, "change", (value) => {
    group.current?.setAttribute("transform", getTransform(value));
  });

  return (
    <>
      <clipPath id={id}>
        <rect x={left - 0.5} width={width + 1} height={photoSize} />
      </clipPath>
      <g ref={group} transform={getTransform(progress.get())}>
        <g clipPath={`url(#${id})`}>
          <use href={`#${photoId}`} />
        </g>
      </g>
    </>
  );
};

const BentTab = ({
  photoId,
  tab,
  progress,
}: {
  photoId: string;
  tab: TabGeometry;
  progress: MotionValue<number>;
}) => {
  const outline = `${photoId}-tab-outline`;
  const sample = `${photoId}-tab`;

  return (
    <>
      <defs>
        <clipPath id={outline}>
          <path d={tab.outline} clipRule="evenodd" />
        </clipPath>
        <g id={sample} clipPath={`url(#${outline})`}>
          <use href={`#${photoId}`} />
        </g>
      </defs>
      {Array.from({ length: bendStripCount }, (_, index) => (
        <TabStrip
          key={index}
          photoId={sample}
          tab={tab}
          index={index}
          progress={progress}
        />
      ))}
    </>
  );
};

export const HolderRearView = ({ className, tabProgress }: ViewProps) => {
  const { photo, frame } = rearView;
  const tabOpacity = useTransform(tabProgress, getTabOpacity);

  return (
    <svg
      className={className}
      viewBox={`0 ${rearView.top} ${photoSize} ${holderViewHeight}`}
      width={photoSize}
      height={holderViewHeight}
      role="img"
      aria-label="Rear of the LCD holder, with the conductive rubber strip at the top and the retaining tab at the bottom"
    >
      <defs>
        <PhotoClip id={frame} top={rearView.top} />
        <image
          id={photo}
          href={rearPhoto.src}
          x={76}
          y={123}
          width={rearPhoto.width}
          height={rearPhoto.height}
        />
      </defs>
      <g clipPath={`url(#${frame})`}>
        <g transform={rearView.camera}>
          <use href={`#${photo}`} />
          <motion.g style={{ opacity: tabOpacity }}>
            <image
              href={rearTabBase.src}
              x={470}
              y={836}
              width={rearTabBase.width}
              height={rearTabBase.height}
            />
            <BentTab photoId={photo} tab={rearTab} progress={tabProgress} />
          </motion.g>
        </g>
      </g>
    </svg>
  );
};

export const HolderFrontView = ({
  className,
  tabProgress,
  screenRelease,
  screenReleased,
  screenAngle,
  screenX,
  screenY,
}: ViewProps & {
  screenRelease: MotionValue<number>;
  screenReleased: boolean;
  screenAngle: MotionValue<number>;
  screenX: MotionValue<number>;
  screenY: MotionValue<number>;
}) => {
  const { photo, retainers, frame } = frontView;
  const rotatingScreen = useRef<SVGGElement>(null);
  const tabOpacity = useTransform(tabProgress, getTabOpacity);
  const restingTabOpacity = useTransform(tabOpacity, (value) => 1 - value);
  const upperRailOpacity = useTransform(() => {
    const travel = Math.hypot(screenX.get(), screenY.get());
    return 1 - Math.min(1, Math.max(0, (travel - 28) / 56));
  });
  const screenPosition = useTransform(
    () =>
      `translate(${screenX.get()}px, ${screenY.get() + screenRelease.get() * screenReleaseOffset}px)`
  );
  const shadowTarget = useTransform(() => {
    const lift = Math.max(
      0,
      (screenRelease.get() - retainingTabReleaseThreshold) /
        (1 - retainingTabReleaseThreshold)
    );
    const travel = Math.min(1, Math.hypot(screenX.get(), screenY.get()) / 80);
    return 0.2 * Math.max(lift, travel) ** 2;
  });
  const shadowOpacity = useSpring(shadowTarget, {
    stiffness: 220,
    damping: 30,
    restDelta: 0.001,
  });
  const contactShadowOpacity = useTransform(
    shadowOpacity,
    (value) => value * 0.4
  );

  useMotionValueEvent(screenAngle, "change", (angle) => {
    rotatingScreen.current?.setAttribute("transform", getScreenRotation(angle));
  });

  const lowerLip = (
    <g key="lower-lip" transform={frontView.camera}>
      {!screenReleased && (
        <>
          <use href={`#${retainers}`} clipPath={`url(#${lowerRailClip})`} />
          <motion.g style={{ opacity: restingTabOpacity }}>
            <use href={`#${retainers}`} clipPath={`url(#${frontTabClip})`} />
          </motion.g>
        </>
      )}
      <motion.g style={{ opacity: tabOpacity }}>
        <BentTab photoId={photo} tab={frontTab} progress={tabProgress} />
      </motion.g>
    </g>
  );

  return (
    <svg
      className={className}
      viewBox={`0 ${frontView.top} ${photoSize} ${holderViewHeight}`}
      width={photoSize}
      height={holderViewHeight}
      role="img"
      aria-label="Front of the LCD holder with the Golden Gate Bridge on the removable screen"
    >
      <defs>
        <PhotoClip id={frame} top={frontView.top} />
        <clipPath id={upperRailClip}>
          <path d={upperRailOutline} />
        </clipPath>
        <clipPath id={lowerRailClip}>
          <path d={lowerRailOutline} />
        </clipPath>
        <clipPath id={frontTabClip}>
          <path d={frontTab.outline} />
        </clipPath>
        <mask
          id={frontTabMatMask}
          maskUnits="userSpaceOnUse"
          style={{ maskType: "alpha" }}
          {...frontTabMatBounds}
        >
          <image href={frontTabBase.src} {...frontTabMatBounds} />
        </mask>
        <filter id={frontScreenShadow}>
          <feGaussianBlur stdDeviation={9} />
        </filter>
        <filter id={frontScreenContactShadow}>
          <feGaussianBlur stdDeviation={3} />
        </filter>
        <image
          id={photo}
          href={frontPhoto.src}
          x={192}
          y={205}
          width={frontPhoto.width}
          height={frontPhoto.height}
        />
        <image
          id={retainers}
          href={frontRetainerPhoto.src}
          x={374}
          y={461}
          width={frontRetainerPhoto.width}
          height={frontRetainerPhoto.height}
        />
        <image
          id={screenTexture}
          href={screenPhoto.src}
          width={screenPhoto.width}
          height={screenPhoto.height}
        />
      </defs>
      <g clipPath={`url(#${frame})`}>
        <g transform={frontView.camera}>
          <use href={`#${photo}`} />
          <image
            href={frontMatPhoto.src}
            x={360}
            y={450}
            width={frontMatPhoto.width}
            height={frontMatPhoto.height}
          />
          <motion.g
            mask={`url(#${frontTabMatMask})`}
            style={{ opacity: tabOpacity }}
          >
            <use href={`#${photo}`} transform={frontTabMatPlacement} />
          </motion.g>
        </g>
        {screenReleased && lowerLip}
        <motion.g style={{ transform: screenPosition }}>
          <g
            ref={rotatingScreen}
            transform={getScreenRotation(screenAngle.get())}
          >
            <g transform={frontView.camera}>
              <motion.path
                d={frontScreenPath}
                transform="translate(7 12)"
                fill="#142319"
                filter={`url(#${frontScreenShadow})`}
                style={{ opacity: shadowOpacity }}
              />
              <motion.path
                d={frontScreenPath}
                transform="translate(1 3)"
                fill="none"
                stroke="#142319"
                strokeWidth={4}
                style={{ opacity: contactShadowOpacity }}
                filter={`url(#${frontScreenContactShadow})`}
              />
              <ScreenAssembly />
            </g>
          </g>
        </motion.g>
        <motion.g style={{ opacity: upperRailOpacity }}>
          <g transform={frontView.camera}>
            <use href={`#${retainers}`} clipPath={`url(#${upperRailClip})`} />
          </g>
        </motion.g>
        {!screenReleased && lowerLip}
      </g>
    </svg>
  );
};
