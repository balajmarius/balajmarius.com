import styles from "./styles.module.css";

const RequestTimeline = () => (
  <div className={styles.viewport}>
    <svg className={styles.diagram} viewBox="0 108 728.873 251" role="group">
      <g
        className={styles.geometry}
        aria-hidden="true"
        fill="none"
        stroke="#6E7394"
      >
        <path
          d="M45.927 154V219 M335.901 154v21 M648.412 154v21 M335.901 214v6 M466.615 214v6 M648.412 214v6 M335.901 241v5 M335.901 268v11 M466.615 246v33 M648.412 246v33"
          opacity=".55"
          strokeLinecap="round"
          strokeDasharray="1 4"
        />
        <path
          d="M45.927 144H648.412 M41.927 148l8 -8 M331.901 148l8 -8 M644.412 148l8 -8 M335.901 287H648.412 M331.901 291l8 -8 M462.615 291l8 -8 M644.412 291l8 -8"
          opacity=".44"
        />
        <rect
          x="313.901"
          y="183"
          width="44"
          height="28"
          rx="3"
          fill="#0E63FF0E"
          stroke="#0E63FF"
        />
        <rect x="444.615" y="183" width="44" height="28" rx="3" />
        <rect x="626.412" y="183" width="44" height="28" rx="3" />
        <path d="M708.51 230H49.427 M704.267 234.243l4.243 -4.243 -4.243 -4.243 M466.615 222v16 M648.412 222v16" />
        <circle cx="45.927" cy="230" r="3.5" />
        <path d="M335.901 222v16" stroke="#0E63FF" />
      </g>
      <g
        fill="#455574"
        fontSize="12.91"
        textAnchor="middle"
        dominantBaseline="central"
      >
        <g className={styles.labels} opacity=".72">
          <text x="190.92" y="124.89">
            TTFT
          </text>
          <text x="492.16" y="124.89">
            TPOT
          </text>
          <text x="335.9" y="196.9" fill="#0039AA">
            The
          </text>
          <text x="466.62" y="196.9">
            cat
          </text>
          <text x="648.42" y="196.9">
            sat
          </text>
          <text className={styles.requestLabel} x="51.94" y="253.89">
            Request sent
          </text>
          <text x="335.9" y="253.89" fill="#0039AA">
            First token
          </text>
          <text x="401.26" y="301.9">
            Δt₁
          </text>
          <text x="557.51" y="301.9">
            Δt₂
          </text>
          <text className={styles.formula} x="492.16" y="325.89">
            TPOT = (Δt₁ + Δt₂) / 2
          </text>
        </g>
        <g className={styles.secondaryLabels} fontSize="11.74" opacity=".5">
          <text x="701" y="254.48">
            Time
          </text>
          <text className={styles.formulaNote} x="492.16" y="342.48">
            Average time per output token
          </text>
        </g>
      </g>
    </svg>
  </div>
);

export default RequestTimeline;
