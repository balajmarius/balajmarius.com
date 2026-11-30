import styles from "@/artifacts/casio-reflector-peel/styles.module.css";

const CasioReflectorPeel = () => (
  <div className={styles.artifact}>
    <div className={styles.diagram}>
      <svg
        width="338"
        height="162"
        viewBox="-94 0 338 162"
        role="img"
        aria-label="Rear view of the LCD with the reflector peeling from the lower-left corner and three dots at the upper right"
      >
        <svg x="-15.25" width="275" height="190" viewBox="0 0 208 144">
          <path
            d="M22 28.2H186V116.8H22Z M22 34.8H186"
            fill="none"
            stroke="currentColor"
          />
          <g transform="translate(22 34.8) scale(.82) matrix(1 0 .13 1 -58.42 -34)">
            <path
              className={styles.reflector}
              d="M63.089 115.702A22.44 34 0 0 0 81.647 113.016A13.2 20 0 0 1 96.191 114.363A64.362 97.518 0 0 0 134.925 134A219.683 332.853 0 0 1 63.089 115.702Z"
              fill="currentColor"
              fillOpacity=".13"
            />
            <path
              className={styles.reflector}
              d="M63.089 115.702A219.683 332.853 0 0 0 134.925 134"
              vectorEffect="non-scaling-stroke"
              fill="none"
              stroke="currentColor"
            />
            <path
              d="M134.925 134A64.362 97.518 0 0 1 96.191 114.363A13.2 20 0 0 0 81.647 113.016A22.44 34 0 0 1 48.41 77"
              vectorEffect="non-scaling-stroke"
              fill="none"
              stroke="currentColor"
            />
          </g>
          <g fill="currentColor">
            <circle cx="149" cy="31.5" r="1.25" />
            <circle cx="154" cy="31.5" r="1.25" />
            <circle cx="159" cy="31.5" r="1.25" />
          </g>
        </svg>
        <path
          d="M208.6 19V4H31L3 67.4"
          transform="translate(-20.25 18)"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeDasharray="1 4"
        />
        <path
          d="M5.31 1.11V7.18H221.69V1.11"
          transform="translate(8.75 153)"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.32"
        />
        <text
          x="-24.25"
          y="85.4"
          textAnchor="end"
          dominantBaseline="central"
          fill="currentColor"
        >
          Three dots
        </text>
      </svg>
      <svg
        width="282"
        height="86"
        viewBox="244 76 282 86"
        role="img"
        aria-label="Side section showing the reflector film lifting away from the rear polarizer and LCD glass"
      >
        <g transform="translate(249.75 33.4)">
          <g transform="translate(13.68 65.36) scale(.608) translate(-30 -29)">
            <path
              d="M30 118H251V122H284V130H30Z M40 118V114H155 M251 114V118"
              vectorEffect="non-scaling-stroke"
              fill="none"
              stroke="currentColor"
            />
            <path
              className={styles.reflector}
              d="M70 29A85 85 0 0 0 155 114H251V110H155A81 81 0 0 1 74 29Z"
              vectorEffect="non-scaling-stroke"
              fill="none"
              stroke="currentColor"
            />
          </g>
          <g
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeDasharray="1 4"
          >
            <path className={styles.reflector} d="M53.05 100.02L89 52H188" />
            <path d="M147.74 118.26L171 82H188 M168.11 125.55L178 112H188" />
          </g>
        </g>
        <g fill="currentColor" dominantBaseline="central">
          <text className={styles.reflector} x="445.75" y="85.4">
            Reflector film
          </text>
          <text x="445.75" y="115.4">
            Rear polarizer
          </text>
          <text x="445.75" y="145.4">
            LCD glass
          </text>
        </g>
      </svg>
    </div>
    <p id="casio-reflector-peel-caption" className={styles.caption}>
      Lift one corner, then switch to tweezers.
      <br />
      Rear view shown. From the front, the dots are on the left.
    </p>
  </div>
);

export default CasioReflectorPeel;
