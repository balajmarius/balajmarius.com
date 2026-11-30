import styles from "@/artifacts/casio-cover-clips/styles.module.css";

const holderOutline =
  "M161 296H56Q47 296 47 305V319H39L28 329V337H47V352Q47 362 57 362H161";

const clips = {
  latched: {
    outline:
      "M43 276Q34 276 34 285V319H39V285Q39 281 43 281 M34 337V345H39V337",
    hiddenEdge: "M34 319V337",
  },
  released: {
    outline:
      "M43 276Q36 276 33 283L19 317L24 319L38 285Q39 281 43 281 M11 335L8 343L13 345L16 337Z",
    hiddenEdge: "M19 317L11 335",
  },
} as const;

const CasioCoverClips = () => (
  <div className={styles.diagram}>
    {(["latched", "released"] as const).map((state) => {
      const { outline, hiddenEdge } = clips[state];

      return (
        <svg
          key={state}
          width="244"
          height="105"
          viewBox="-70 266 244 105"
          role="img"
          aria-label={`Cross-section of the metal clip, ${state}`}
          fill="none"
        >
          <g stroke="currentColor">
            <path d={holderOutline} />
            <path d="M161 276H43M43 281H161" />
          </g>

          <g className={styles.clip} stroke="currentColor">
            <path d={outline} />
            <path d={hiddenEdge} strokeLinecap="round" strokeDasharray="1 4" />
            {state === "released" && (
              <>
                <path
                  d="M4 356H40"
                  strokeLinecap="round"
                  strokeDasharray="1 4"
                />
                <path d="M8.24 351.76L4 356L8.24 360.24" />
              </>
            )}
          </g>

          {state === "latched" && (
            <>
              <path
                d="M28 333L11 350H3"
                stroke="currentColor"
                strokeLinecap="round"
                strokeDasharray="1 4"
              />
              <text
                x="-5"
                y="350"
                textAnchor="end"
                dominantBaseline="central"
                fill="currentColor"
              >
                Plastic tab
              </text>
            </>
          )}
        </svg>
      );
    })}
  </div>
);

export default CasioCoverClips;
