import { useId } from "react";

const holderOutline =
  "M161 296H56Q47 296 47 305V319H39L28 329V337H47V352Q47 362 57 362H161";

const holderHatching = Array.from(
  { length: 15 },
  (_, index) => `M${-11 + index * 12} 362l70 -70`
).join(" ");

const CasioCoverClips = () => {
  const id = useId();
  const holderId = `${id}-holder`;
  const hatchClipId = `${id}-hatch-clip`;

  return (
    <svg
      viewBox="48 258 468 156"
      className="h-auto w-full"
      role="img"
      aria-label="Cross-sections of the metal clip latched and released"
      fill="none"
      stroke="currentColor"
      strokeWidth={1}
      strokeLinejoin="round"
    >
      <defs>
        <clipPath id={hatchClipId}>
          <path d={`${holderOutline}Z`} fill="currentColor" stroke="none" />
        </clipPath>
        <g id={holderId}>
          <path
            d={holderHatching}
            clipPath={`url(#${hatchClipId})`}
            opacity={0.18}
          />
          <path d={holderOutline} opacity={0.32} />
          <path d="M161 276H43M43 281H161" opacity={0.32} />
        </g>
      </defs>

      <g transform="translate(81 0)">
        <use href={`#${holderId}`} />
        <g className="stroke-blue-500">
          <path d="M43 276Q34 276 34 285V319H39V285Q39 281 43 281" />
          <path d="M34 337V345H39V337" />
          <path d="M34 319V337" strokeDasharray="3 5" opacity={0.32} />
        </g>
        <path d="M28 333L10 350V365" opacity={0.32} />
      </g>

      <g transform="translate(336 0)">
        <use href={`#${holderId}`} />
        <g className="stroke-blue-500">
          <path d="M43 276Q36 276 33 283L19 317L24 319L38 285Q39 281 43 281" />
          <path d="M11 335L8 343L13 345L16 337Z" />
          <path d="M19 317L11 335" strokeDasharray="3 5" opacity={0.32} />
        </g>
      </g>

      <g className="stroke-blue-500" opacity={0.32}>
        <path d="M340 356H376" strokeDasharray="4 6" />
        <path d="M344.242641 351.757359L340 356L344.242641 360.242641" />
      </g>

      <g
        className="cursor-text select-text"
        fill="currentColor"
        stroke="none"
        opacity={0.72}
        fontSize={12}
        textAnchor="middle"
      >
        <text x={91} y={380} fontSize={11}>
          Plastic tab
        </text>
        <text x={173} y={398}>
          Latched
        </text>
        <text x={417} y={398}>
          Released
        </text>
      </g>
    </svg>
  );
};

export default CasioCoverClips;
