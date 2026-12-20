import styles from './StatusBanner.module.css';

interface StatusBannerProps {
  tone?: 'info' | 'error' | 'warning';
  message: string;
}

export function StatusBanner({ tone = 'info', message }: StatusBannerProps) {
  return (
    <div className={`${styles.banner} ${styles[tone]}`} role="status">
      <span>{message}</span>
    </div>
  );
}
