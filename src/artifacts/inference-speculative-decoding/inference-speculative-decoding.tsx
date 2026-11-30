import styles from "./styles.module.css";

const draftTokens = ["The", "cat", "sat", "on", "the", "rug", "."];
const outputTokens = ["The", "cat", "sat", "on", "the", "mat"];

const InferenceSpeculativeDecoding = () => (
  <div className={styles.diagram}>
    <svg viewBox="20 115 510 235" role="group">
      <g aria-hidden="true" fill="none" stroke="#6e7394">
        <path
          d="M155.5 171v13 M210 171v13 M264.5 171v13 M319 171v13 M373.5 171v13 M428 171v13 M482.5 171v13 M155.5 256v15 M210 256v15 M264.5 256v15 M319 256v15 M373.5 256v15 M428 256v15 M428 318v9"
          opacity="0.55"
          strokeLinecap="round"
          strokeDasharray="1 4"
        />
        <path
          d="M130 192H400.75V248H130a4 4 0 0 1 -4 -4v-48a4 4 0 0 1 4 -4Z"
          fill="#0e63ff0e"
          stroke="none"
        />
        <rect x="126" y="192" width="386" height="56" rx="4" />
        <path d="M400.75 192v56 M455.25 192v56 M478.5 213h8" opacity="0.5" />
        <path
          d="M150.5 213l3 3 7 -7 M205 213l3 3 7 -7 M259.5 213l3 3 7 -7 M314 213l3 3 7 -7 M368.5 213l3 3 7 -7"
          stroke="#0e63ff"
        />
        <path d="M425 210l6 6m0 -6l-6 6" />
        <rect
          x="461"
          y="279"
          width="43"
          height="32"
          rx="3"
          opacity="0.55"
          strokeDasharray="3 5"
        />
      </g>

      <g fill="#5e6c86" fontSize="14.4" dominantBaseline="central">
        <text x="27" y="140.2">
          Draft model
        </text>
        <text x="27" y="156.4" fontSize="12">
          Proposes in order
        </text>

        {draftTokens.map((token, index) => {
          const x = 134 + index * 54.5;

          return (
            <g key={token}>
              <rect
                aria-hidden="true"
                x={x}
                y="131"
                width="43"
                height="32"
                rx="3"
                fill="none"
                stroke="#6e7394"
              />
              <text x={x + 21.5} y="147" textAnchor="middle">
                {token}
              </text>
            </g>
          );
        })}

        <text x="27" y="209.2">
          Target model
        </text>
        <text x="27" y="225.4" fontSize="12">
          One parallel pass
        </text>
        <g textAnchor="middle" fontSize="12">
          <text x="263.4" y="232" fill="#3c65b7" fontSize="13.2">
            Accepted prefix
          </text>
          <text x="428" y="232">
            Reject
          </text>
          <text x="482.5" y="232">
            Discard
          </text>
        </g>

        <text x="27" y="288.2">
          Output
        </text>
        <text x="27" y="304.4" fontSize="12">
          This round
        </text>

        {outputTokens.map((token, index) => {
          const x = 134 + index * 54.5;
          const isReplacement = token === "mat";

          return (
            <g key={token}>
              <rect
                aria-hidden="true"
                x={x}
                y="279"
                width="43"
                height="32"
                rx="3"
                fill="none"
                stroke={isReplacement ? "#6e7394" : "#0e63ff"}
              />
              <text
                x={x + 21.5}
                y="295"
                fill={isReplacement ? undefined : "#3c65b7"}
                textAnchor="middle"
              >
                {token}
              </text>
            </g>
          );
        })}

        <text x="428" y="338.4" fontSize="12" textAnchor="middle">
          Replacement token
        </text>
      </g>
    </svg>
  </div>
);

export default InferenceSpeculativeDecoding;
