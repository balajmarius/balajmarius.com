import styles from "./styles.module.css";

const networkNodes = [
  [0, -47],
  [0, 0],
  [0, 47],
  [76, -62],
  [76, -21],
  [76, 21],
  [76, 62],
  [152, -47],
  [152, 0],
  [152, 47],
];

const networkEdges =
  "M4.66 -47.92L71.34 -61.08 M4.494 -45.462L71.506 -22.538 M4.578 -1.265L71.422 -19.735 M4.578 1.265L71.422 19.735 M4.494 45.462L71.506 22.538 M4.66 47.92L71.34 61.08 M80.66 -61.08L147.34 -47.92 M80.494 -22.538L147.506 -45.462 M80.578 -19.735L147.422 -1.265 M80.578 19.735L147.422 1.265 M80.494 22.538L147.506 45.462 M80.66 61.08L147.34 47.92";

const Quantization = () => (
  <div className={styles.viewport}>
    <svg className={styles.diagram} viewBox="38 103 484 201" role="group">
      <g aria-hidden="true" fill="none">
        <g stroke="#6E7394">
          <g transform="translate(70 204)">
            <path d={networkEdges} opacity=".5" />
            {networkNodes.map(([x, y]) => (
              <circle key={`${x},${y}`} cx={x} cy={y} r="4.75" />
            ))}
          </g>
          <path
            d="M146 130v2.25 M146 275.75V283"
            opacity=".55"
            strokeLinecap="round"
            strokeDasharray="1 4"
          />
          <g opacity=".74">
            <path d="M260 204h86" strokeDasharray="4 6" />
            <path d="M341.757 208.243L346 204l-4.243 -4.243" />
          </g>
          <rect x="102" y="289" width="88" height="14" rx="2" />
          <path d="M124 289v14 M146 289v14 M168 289v14" opacity=".5" />
        </g>
        <g stroke="#0E63FF">
          <g transform="translate(372.2 204) scale(.55)" strokeWidth={1 / 0.55}>
            <path
              d="M5.796 -48.144L70.204 -60.856 M5.591 -45.36L70.409 -23.095 M5.696 -1.575L70.304 -19.425 M5.696 1.575L70.304 19.425 M5.591 45.36L70.409 23.095 M5.796 48.144L70.204 60.856 M81.796 -60.856L146.204 -48.144 M81.591 -23.095L146.409 -45.36 M81.696 -19.425L146.304 -1.575 M81.696 19.425L146.304 1.575 M81.591 23.095L146.409 45.36 M81.796 60.856L146.204 48.144"
              opacity=".5"
            />
            {networkNodes.map(([x, y]) => (
              <circle key={`${x},${y}`} cx={x} cy={y} r={3.25 / 0.55} />
            ))}
          </g>
          <path
            d="M414 130v31.65 M414 246.35V283"
            opacity=".55"
            strokeLinecap="round"
            strokeDasharray="1 4"
          />
          <rect
            x="403"
            y="289"
            width="22"
            height="14"
            rx="2"
            fill="#0E63FF0E"
          />
        </g>
      </g>
      <g
        fill="#455574"
        fontSize="13.63"
        textAnchor="middle"
        dominantBaseline="central"
        opacity=".72"
      >
        <text className={styles.storageLabel} x="146" y="116.59">
          FP32 · 32 bits/weight
        </text>
        <text className={styles.storageLabel} x="414" y="116.59" fill="#0039AA">
          INT8 · 8 bits/weight
        </text>
        <text className={styles.arrowLabel} x="303" y="187.16" fontSize="12.5">
          Quantization
        </text>
      </g>
    </svg>
  </div>
);

export default Quantization;
