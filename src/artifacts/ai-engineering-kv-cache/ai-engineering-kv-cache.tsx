import styles from "./styles.module.css";

const tokens = ["The", "cat", "sat", "on", "the", "mat"];
const subscripts = ["₁", "₂", "₃", "₄", "₅", "₆"];

const InferenceKvCache = () => (
  <div className={styles.diagram}>
    <svg viewBox="22 110 510 213" role="group">
      <g aria-hidden="true" fill="none" stroke="#6e7394">
        <path
          d="M157 182v14 M219 182v14 M281 182v14 M343 182v14 M405 182v14 M467 182v14"
          opacity="0.65"
          strokeLinecap="round"
          strokeDasharray="1 4"
        />
        <rect
          x="436"
          y="204"
          width="62"
          height="76"
          fill="#0e63ff0e"
          stroke="none"
        />
        <rect x="126" y="204" width="372" height="76" />
        <path
          d="M126 242h372 M188 204v76 M250 204v76 M312 204v76 M374 204v76 M436 204v76"
          opacity="0.55"
        />
        <path
          d="M126 298h372 M126 294v8 M436 294v8 M498 294v8"
          opacity="0.48"
        />
      </g>

      <g
        className={styles.labels}
        fill="#5e6c86"
        fontSize="14.4"
        dominantBaseline="central"
      >
        <g className={styles.notes} textAnchor="middle" fontSize="13.2">
          <text x="281" y="126">
            Earlier tokens
          </text>
          <text x="467" y="126" fill="#3c65b7">
            Current token
          </text>
        </g>
        <text x="34" y="159">
          Token
        </text>
        {tokens.map((token, index) => {
          const x = 132 + index * 62;
          const isCurrent = token === "mat";

          return (
            <g key={token}>
              <rect
                aria-hidden="true"
                x={x}
                y="144"
                width="50"
                height="30"
                rx="3"
                fill="none"
                stroke={isCurrent ? "#0e63ff" : "#6e7394"}
              />
              <text
                x={x + 25}
                y="159"
                fill={isCurrent ? "#3c65b7" : undefined}
                textAnchor="middle"
              >
                {token}
              </text>
            </g>
          );
        })}

        <text x="34" y="223">
          Keys
        </text>
        <g textAnchor="middle">
          {subscripts.map((subscript, index) => (
            <text
              key={subscript}
              x={157 + index * 62}
              y="223"
              fill={subscript === "₆" ? "#3c65b7" : undefined}
            >
              {`k${subscript}`}
            </text>
          ))}
        </g>

        <text x="34" y="261">
          Values
        </text>
        <g textAnchor="middle">
          {subscripts.map((subscript, index) => (
            <text
              key={subscript}
              x={157 + index * 62}
              y="261"
              fill={subscript === "₆" ? "#3c65b7" : undefined}
            >
              {`v${subscript}`}
            </text>
          ))}
        </g>

        <g className={styles.notes} textAnchor="middle" fontSize="13.2">
          <text x="281" y="311">
            Reused from cache
          </text>
          <text x="467" y="311" fill="#3c65b7">
            Appended
          </text>
        </g>
      </g>
    </svg>
  </div>
);

export default InferenceKvCache;
