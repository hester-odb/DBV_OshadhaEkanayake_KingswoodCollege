import styles from './PulseGauge.module.css';

interface PulseGaugeProps {
  score: number;
  label?: string;
  size?: number;
}

export function PulseGauge({ score, label = 'Resilience', size = 148 }: PulseGaugeProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(score)));
  const strokeWidth = 11;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className={styles.wrapper} role="img" aria-label={`${label} score ${clamped} out of 100`}>
      <div className={styles.centerLabel} style={{ width: size, height: size }}>
        <svg className={styles.svg} width={size} height={size}>
          <circle
            className={styles.track}
            cx={size / 2}
            cy={size / 2}
            r={radius}
            strokeWidth={strokeWidth}
          />
          <circle
            className={styles.progress}
            cx={size / 2}
            cy={size / 2}
            r={radius}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
          />
        </svg>
        <div className={styles.overlay}>
          <span className={styles.scoreValue}>{clamped}</span>
          <span className={styles.scoreCaption}>{label}</span>
        </div>
      </div>
    </div>
  );
}
