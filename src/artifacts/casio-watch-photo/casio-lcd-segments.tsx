export const CasioWeekdays = [
  "SU",
  "MO",
  "TU",
  "WE",
  "TH",
  "FR",
  "SA",
] as const;

const letterSegments = {
  top: "M 9 0 H 44 L 38 8 H 14 Z",
  upperLeft: "M 6 0 L 11 10 L 10 21 Q 9 26 2 27 L 2 14 Q 2 5 6 0 Z",
  upperRight: "M 46 1 L 49 9 L 48 23 L 45 28 L 39 25 L 40 12 Z",
  middle: "M 8 31 L 14 28 H 34 L 41 32 L 35 36 H 14 Z",
  middleLeft: "M 8 31 L 14 28 H 20 L 25 32 L 20 36 H 14 Z",
  middleRight: "M 25 32 L 30 28 H 35 L 41 32 L 35 36 H 30 Z",
  lowerLeft: "M 2 37 L 6 33 L 12 37 L 11 51 L 5 61 L 1 58 L 1 45 Z",
  lowerRight: "M 37 40 L 44 33 L 48 37 L 47 53 L 43 61 L 39 57 L 35 49 Z",
  bottom: "M 8 59 L 15 52 H 31 L 39 59 L 34 61 H 12 Z",
  centerUpper: "M 22 10 H 29 L 28 25 L 24 29 L 20 25 Z",
  centerLower: "M 24 34 L 28 38 L 27 52 L 22 61 L 19 56 L 20 39 Z",
  diagonalUpperLeft: "M 13 10 L 18 12 L 24 24 L 21 29 L 17 25 Z",
  diagonalUpperRight: "M 37 10 L 33 12 L 25 24 L 26 29 L 31 25 Z",
  diagonalLowerLeft: "M 21 35 L 24 39 L 19 54 L 13 58 L 15 47 Z",
  diagonalLowerRight: "M 26 35 L 31 42 L 34 55 L 30 57 L 24 41 Z",
  prefix: "M -11 0 H 3 L 0 8 L -8 8 Z",
};

const letters = {
  A: ["top", "upperLeft", "upperRight", "middle", "lowerLeft", "lowerRight"],
  E: ["top", "upperLeft", "middle", "lowerLeft", "bottom"],
  F: ["top", "upperLeft", "middleLeft", "middleRight", "lowerLeft"],
  H: ["upperLeft", "upperRight", "middle", "lowerLeft", "lowerRight"],
  M: [
    "upperLeft",
    "upperRight",
    "diagonalUpperLeft",
    "diagonalUpperRight",
    "lowerLeft",
    "lowerRight",
  ],
  O: ["top", "upperLeft", "upperRight", "lowerLeft", "lowerRight", "bottom"],
  R: [
    "prefix",
    "top",
    "upperLeft",
    "upperRight",
    "middle",
    "lowerLeft",
    "lowerRight",
  ],
  S: ["top", "upperLeft", "middle", "lowerRight", "bottom"],
  T: ["top", "centerUpper", "centerLower"],
  U: ["upperLeft", "upperRight", "lowerLeft", "lowerRight", "bottom"],
  W: [
    "upperLeft",
    "upperRight",
    "lowerLeft",
    "lowerRight",
    "diagonalLowerLeft",
    "diagonalLowerRight",
  ],
} as const satisfies Record<string, readonly (keyof typeof letterSegments)[]>;

const digitSegments = {
  top: "M 9 1 H 62 L 50 17 H 24 Z",
  upperLeft: "M 7 4 L 24 20 L 21 46 Q 20 55 4 59 L 2 54 L 4 17 Z",
  upperRight: "M 65 3 Q 73 9 73 20 L 72 54 Q 72 61 64 61 L 54 54 L 53 21 Z",
  middle:
    "M 8 61 Q 17 53 29 53 H 46 Q 57 53 61 60 Q 56 69 44 69 H 27 Q 16 69 8 61 Z",
  lowerLeft:
    "M 7 65 L 22 74 L 21 105 L 5 119 Q 1 116 1 109 L 2 82 Q 2 71 7 65 Z",
  lowerRight: "M 63 64 L 70 68 L 71 107 Q 70 120 65 124 L 51 108 L 53 76 Z",
  bottom: "M 6 122 L 23 109 H 48 L 61 125 Q 58 128 45 128 H 15 Q 9 127 6 122 Z",
};

const digits = [
  ["top", "upperLeft", "upperRight", "lowerLeft", "lowerRight", "bottom"],
  ["upperRight", "lowerRight"],
  ["top", "upperRight", "middle", "lowerLeft", "bottom"],
  ["top", "upperRight", "middle", "lowerRight", "bottom"],
  ["upperLeft", "upperRight", "middle", "lowerRight"],
  ["top", "upperLeft", "middle", "lowerRight", "bottom"],
  ["top", "upperLeft", "middle", "lowerLeft", "lowerRight", "bottom"],
  ["top", "upperRight", "lowerRight"],
  [
    "top",
    "upperLeft",
    "upperRight",
    "middle",
    "lowerLeft",
    "lowerRight",
    "bottom",
  ],
  ["top", "upperLeft", "upperRight", "middle", "lowerRight", "bottom"],
] as const satisfies readonly (readonly (keyof typeof digitSegments)[])[];

type DigitSegment = keyof typeof digitSegments;

const digitSegmentNames = Object.keys(digitSegments) as DigitSegment[];

type DigitProps = {
  value: number;
  x: number;
  y: number;
  scaleX?: number;
  scaleY?: number;
  inactiveOpacity?: number;
  missingSegments?: readonly DigitSegment[];
};

const Digit = ({
  value,
  x,
  y,
  scaleX = 1,
  scaleY = 1,
  inactiveOpacity = 0,
  missingSegments,
}: DigitProps) => {
  const activeSegments: readonly DigitSegment[] = digits[value];
  const visibleSegments = inactiveOpacity ? digitSegmentNames : activeSegments;

  return (
    <g transform={`translate(${x} ${y}) scale(${scaleX} ${scaleY})`}>
      {visibleSegments.map((segment) => {
        const active =
          activeSegments.includes(segment) &&
          !missingSegments?.includes(segment);

        return (
          <path
            key={segment}
            d={digitSegments[segment]}
            opacity={active ? undefined : inactiveOpacity}
          />
        );
      })}
    </g>
  );
};

export { Digit as CasioDigit };

type CasioDateSegmentsProps = {
  weekday?: (typeof CasioWeekdays)[number];
  day: number;
  inactiveOpacity?: number;
};

export const CasioDateSegments = ({
  weekday,
  day,
  inactiveOpacity,
}: CasioDateSegmentsProps) => (
  <>
    {weekday?.split("").map((letter, index) => (
      <g
        key={letter}
        transform={
          index === 0 ? "translate(274 83) scale(.92 .94)" : "translate(340 84)"
        }
      >
        {letters[letter as keyof typeof letters].map((segment) => (
          <path key={segment} d={letterSegments[segment]} />
        ))}
      </g>
    ))}
    {day >= 10 && (
      <Digit
        value={Math.floor(day / 10)}
        x={522}
        y={86}
        scaleX={0.68}
        scaleY={0.59}
        inactiveOpacity={inactiveOpacity}
      />
    )}
    <Digit
      value={day % 10}
      x={584}
      y={87}
      scaleX={0.68}
      scaleY={0.59}
      inactiveOpacity={inactiveOpacity}
    />
  </>
);

export const CasioTimeMarkers = ({ hours }: { hours: number }) => (
  <>
    <text
      x={99}
      y={156}
      fontFamily="Arial, sans-serif"
      fontSize={39}
      fontWeight={700}
      textLength={61}
      lengthAdjust="spacingAndGlyphs"
    >
      {hours < 12 ? "AM" : "PM"}
    </text>
    <circle cx={289} cy={216} r={9} />
    <circle cx={285} cy={276} r={9} />
  </>
);

type CasioTimeSegmentsProps = {
  hours: number;
  minutes: number;
  seconds: number;
};

export const CasioTimeSegments = ({
  hours,
  minutes,
  seconds,
}: CasioTimeSegmentsProps) => {
  const displayHours = hours % 12 || 12;

  return (
    <>
      {displayHours >= 10 && <Digit value={1} x={98} y={178} scaleY={1.06} />}
      <Digit value={displayHours % 10} x={185} y={177} scaleY={1.06} />
      <Digit value={Math.floor(minutes / 10)} x={313} y={178} scaleY={1.06} />
      <Digit value={minutes % 10} x={414} y={179} scaleY={1.06} />
      <Digit
        value={Math.floor(seconds / 10)}
        x={510}
        y={214}
        scaleX={0.76}
        scaleY={0.8}
      />
      <Digit value={seconds % 10} x={581} y={215} scaleX={0.76} scaleY={0.8} />
    </>
  );
};
