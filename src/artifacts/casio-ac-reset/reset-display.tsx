import {
  CasioDateSegments,
  CasioDigit,
  CasioTimeMarkers,
} from "@/artifacts/casio-watch-photo/casio-lcd-segments";

const inactiveOpacity = 0.08;

export const ResetDisplay = ({
  phase,
}: {
  phase: "initial" | "off" | "boot";
}) => {
  if (phase === "off") {
    return null;
  }

  const isBoot = phase === "boot";

  return (
    <svg
      x={133.994}
      y={89.003}
      width={165.226}
      height={81.139}
      viewBox="65 47 600 286"
      preserveAspectRatio="none"
      fill="#090D10"
      aria-hidden="true"
    >
      <g transform="translate(274 83)">
        <path d="M 5 0 H 40 L 36 9 H 11 Z" />
        <path d="M 4 2 L 9 11 L 8 22 Q 8 25 4 25 H 0 L 1 12 Z" />
        <path d="M 4 29 Q 8 25 13 25 H 17 L 22 28 L 17 32 H 10 Q 6 32 4 29 Z" />
        <path d="M 22 28 L 26 25 H 30 Q 34 25 36 29 Q 33 32 29 32 H 26 Z" />
        <path d="M 35 34 L 42 32 L 44 35 L 43 49 Q 42 55 38 58 L 33 52 L 34 39 Z" />
        <path d="M 0 58 L 8 54 Q 12 52 16 52 H 31 L 36 60 H 4 Z" />
        <path d="M 68 2 Q 71 2 74 8 L 76 12 L 75 25 L 70 27 H 66 L 66 14 Z" />
        <path d="M 106 2 L 109 5 L 108 25 Q 107 28 104 28 L 99 26 L 99 13 L 102 7 Z" />
        <path d="M 66 33 L 70 30 L 75 33 L 75 44 L 72 51 L 65 59 L 64 57 L 64 39 Z" />
        <path d="M 99 33 L 104 31 H 108 L 107 47 Q 107 56 103 59 L 98 54 L 97 46 Z" />
        <path d="M 70 59 L 77 53 H 96 L 101 59 L 99 61 H 72 Z" />
      </g>
      <CasioDateSegments
        day={isBoot ? 1 : 28}
        inactiveOpacity={inactiveOpacity}
      />
      {isBoot && (
        <>
          <CasioDigit
            value={0}
            x={522}
            y={86}
            scaleX={0.68}
            scaleY={0.59}
            inactiveOpacity={inactiveOpacity}
          />
          <CasioDigit value={1} x={98} y={178} scaleY={1.06} />
        </>
      )}
      <CasioTimeMarkers hours={isBoot ? 0 : 16} />
      <CasioDigit
        value={isBoot ? 2 : 4}
        x={185}
        y={177}
        scaleY={1.06}
        inactiveOpacity={inactiveOpacity}
      />
      <CasioDigit
        value={isBoot ? 0 : 4}
        x={313}
        y={178}
        scaleY={1.06}
        inactiveOpacity={inactiveOpacity}
        missingSegments={isBoot ? undefined : ["upperLeft"]}
      />
      <CasioDigit
        value={isBoot ? 0 : 9}
        x={414}
        y={179}
        scaleY={1.06}
        inactiveOpacity={inactiveOpacity}
        missingSegments={isBoot ? undefined : ["lowerRight"]}
      />
      <CasioDigit
        value={isBoot ? 0 : 2}
        x={510}
        y={214}
        scaleX={0.76}
        scaleY={0.8}
        inactiveOpacity={inactiveOpacity}
      />
      <CasioDigit
        value={isBoot ? 0 : 9}
        x={581}
        y={215}
        scaleX={0.76}
        scaleY={0.8}
        inactiveOpacity={inactiveOpacity}
      />
    </svg>
  );
};
