import styles from "./login-experience.module.css";

// Deterministic, server-rendered geometry. Motion belongs entirely to CSS.
const current = "M -200 774 C 70 824 176 356 438 538 S 794 858 1200 304";
const undertow = "M -200 838 C 104 898 206 536 448 604 S 832 754 1200 548";
const crest = "M -180 650 C 40 760 250 350 460 490 S 850 700 1180 350";
const distant = "M -150 860 C 160 650 160 300 450 470 S 780 940 1190 540";

export function WaveLoginScene() {
  return (
    <div className={styles.scene} aria-hidden="true">
      <div className={styles.atmosphere} />
      <div className={styles.chartGrid} />
      <div className={styles.waveCanvas}>
        <svg viewBox="0 0 1000 900" fill="none" focusable="false">
          <defs>
            <linearGradient id="wave-current" x1="90" y1="650" x2="900" y2="600" gradientUnits="userSpaceOnUse">
              <stop stopColor="#3988EF" stopOpacity="0" />
              <stop offset=".22" stopColor="#477EFF" />
              <stop offset=".48" stopColor="#98E9E4" />
              <stop offset=".72" stopColor="#48CCE6" />
              <stop offset="1" stopColor="#6E5BFF" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="wave-depth" x1="100" y1="850" x2="800" y2="450" gradientUnits="userSpaceOnUse">
              <stop stopColor="#213E88" stopOpacity="0" />
              <stop offset=".5" stopColor="#5268D8" />
              <stop offset="1" stopColor="#3661B7" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="wave-ribbon" x1="450" y1="500" x2="450" y2="850" gradientUnits="userSpaceOnUse">
              <stop stopColor="#299FAE" stopOpacity=".13" />
              <stop offset="1" stopColor="#142759" stopOpacity="0" />
            </linearGradient>
          </defs>
          <g className={styles.distantWaves} stroke="url(#wave-depth)" strokeWidth="1">
            {Array.from({ length: 8 }, (_, index) => (
              <path key={index} d={distant} transform={`translate(0 ${index * 14})`} opacity={0.28 - index * 0.022} />
            ))}
          </g>
          <g className={styles.undertow} stroke="url(#wave-depth)">
            {Array.from({ length: 10 }, (_, index) => (
              <path key={index} d={undertow} transform={`translate(0 ${index * 11.5})`} strokeWidth={index === 0 ? 1.2 : 0.8} opacity={0.45 - index * 0.03} />
            ))}
          </g>
          <g className={styles.mainWaves}>
            <path d={`${current} L 1200 950 L -200 950 Z`} fill="url(#wave-ribbon)" />
            <g stroke="url(#wave-current)">
              {/* Tight ridge contours open gradually into the deeper ribbon. */}
              {Array.from({ length: 16 }, (_, index) => (
                <path key={index} d={current} transform={`translate(0 ${(index * 5.1 + index * index * 0.17).toFixed(2)})`} strokeWidth={index === 0 ? 2.2 : 0.85} opacity={index === 0 ? 0.95 : 0.68 - index * 0.033} />
              ))}
            </g>
            <path className={styles.routeSignal} d={current} pathLength="1000" stroke="#C3F7F2" strokeWidth="2.8" strokeLinecap="round" />
            <g className={styles.routeAnchors} stroke="#6DD8EC">
              <circle cx="438" cy="538" r="8" strokeOpacity=".25" />
              <circle cx="438" cy="538" r="3" fill="#92E5EE" stroke="none" />
              <path d="M 438 522 V 478 H 522" strokeOpacity=".3" strokeDasharray="3 5" />
            </g>
          </g>
          <g className={styles.crestWaves} stroke="url(#wave-current)">
            {Array.from({ length: 5 }, (_, index) => (
              <path key={index} d={crest} transform={`translate(0 ${index * -12.5})`} strokeWidth=".7" opacity={0.26 - index * 0.035} />
            ))}
            <path className={`${styles.routeSignal} ${styles.secondarySignal}`} d={crest} pathLength="1000" stroke="#95C9FF" strokeWidth="2.4" strokeLinecap="round" />
          </g>
        </svg>
      </div>
    </div>
  );
}
