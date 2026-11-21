import styles from "./login-experience.module.css";

// Deterministic, server-rendered geometry. Motion belongs entirely to CSS.
const current = "M -200 760 C 80 800 190 360 440 540 S 740 880 1200 280";
const undertow = "M -200 820 C 130 920 170 500 430 590 S 800 710 1200 530";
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
            <linearGradient id="wave-current" x1="0" y1="700" x2="950" y2="430" gradientUnits="userSpaceOnUse">
              <stop stopColor="#3988EF" stopOpacity="0" />
              <stop offset=".32" stopColor="#518AFF" />
              <stop offset=".57" stopColor="#63E6E2" />
              <stop offset=".8" stopColor="#37D6FF" />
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
            {Array.from({ length: 9 }, (_, index) => (
              <path key={index} d={distant} transform={`translate(0 ${index * 12})`} opacity={0.35 - index * 0.025} />
            ))}
          </g>
          <g className={styles.undertow} stroke="url(#wave-depth)">
            {Array.from({ length: 12 }, (_, index) => (
              <path key={index} d={undertow} transform={`translate(0 ${index * 9})`} strokeWidth={index === 0 ? 1.6 : 0.8} opacity={0.65 - index * 0.035} />
            ))}
          </g>
          <g className={styles.mainWaves}>
            <path d={`${current} L 1200 950 L -200 950 Z`} fill="url(#wave-ribbon)" />
            <g stroke="url(#wave-current)">
              {Array.from({ length: 16 }, (_, index) => (
                <path key={index} d={current} transform={`translate(0 ${index * 7})`} strokeWidth={index === 0 ? 2 : 0.85} opacity={0.85 - index * 0.038} />
              ))}
            </g>
            <path className={styles.routeSignal} d={current} pathLength="1000" stroke="#BCFFFF" strokeWidth="3.5" strokeLinecap="round" />
          </g>
          <g className={styles.crestWaves} stroke="url(#wave-current)">
            {Array.from({ length: 6 }, (_, index) => (
              <path key={index} d={crest} transform={`translate(0 ${index * -10})`} strokeWidth=".7" opacity={0.3 - index * 0.035} />
            ))}
            <path className={`${styles.routeSignal} ${styles.secondarySignal}`} d={crest} pathLength="1000" stroke="#95C9FF" strokeWidth="3" strokeLinecap="round" />
          </g>
          <g className={styles.routeAnchors} stroke="#6DD8EC">
            <circle cx="440" cy="540" r="12" strokeOpacity=".2" />
            <circle cx="440" cy="540" r="3" fill="#92E5EE" stroke="none" />
            <path d="M 440 520 V 478 H 528" strokeOpacity=".3" strokeDasharray="3 5" />
            <circle cx="754" cy="628" r="4" strokeOpacity=".6" />
          </g>
        </svg>
      </div>
    </div>
  );
}
