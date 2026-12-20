import { ReactNode } from 'react';
import styles from './SurfaceCard.module.css';

export type AccentTone = 'emerald' | 'indigo' | 'teal' | 'coral' | 'amber' | 'sage' | 'none';

interface SurfaceCardProps {
  children: ReactNode;
  accent?: AccentTone;
  interactive?: boolean;
  className?: string;
}

export function SurfaceCard({
  children,
  accent = 'none',
  interactive = false,
  className = '',
}: SurfaceCardProps) {
  const accentClass = accent === 'none' ? '' : styles[`accent-${accent}`];
  const interactiveClass = interactive ? styles.interactive : '';

  return (
    <div className={`${styles.card} ${accentClass} ${interactiveClass} ${className}`.trim()}>
      {children}
    </div>
  );
}
