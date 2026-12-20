import { useState } from 'react';
import { PulseGauge } from '../../components/PulseGauge';
import { StatusBanner } from '../../components/StatusBanner';
import { SurfaceCard } from '../../components/SurfaceCard';
import { HabitEvaluation, resilienceApi } from '../../core/ResilienceApiService';
import styles from './ScreenBalanceLab.module.css';

interface ScreenBalanceLabProps {
  onComplete: (score: number, summary: string) => void;
}

export function ScreenBalanceLab({ onComplete }: ScreenBalanceLabProps) {
  const [studyWorkHours, setStudyWorkHours] = useState(4);
  const [socialHours, setSocialHours] = useState(2);
  const [entertainmentHours, setEntertainmentHours] = useState(1.5);
  const [lateNightMinutes, setLateNightMinutes] = useState(25);
  const [breaksPerHour, setBreaksPerHour] = useState(2);
  const [evaluation, setEvaluation] = useState<HabitEvaluation | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const totalScreen = Number((studyWorkHours + socialHours + entertainmentHours).toFixed(1));
  const offlineHours = Number(Math.max(0, 24 - totalScreen).toFixed(1));

  const studyPct = Math.min(100, (studyWorkHours / 24) * 100);
  const leisurePct = Math.min(100 - studyPct, ((socialHours + entertainmentHours) / 24) * 100);
  const circumference = 2 * Math.PI * 56;
  const studyDash = (studyPct / 100) * circumference;
  const leisureDash = (leisurePct / 100) * circumference;

  const handleEvaluate = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await resilienceApi.evaluateHabits({
        studyWorkHours,
        socialHours,
        entertainmentHours,
        lateNightMinutes,
        breaksPerHour,
      });
      setEvaluation(result);
      onComplete(result.balanceScore, `${result.rhythmTier} (${result.balanceScore}%)`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to evaluate habits.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section aria-labelledby="screen-balance-heading">
      <header className={styles.header}>
        <span className={styles.kicker}>Balance Your Screen Time: Healthy Habits</span>
        <h2 id="screen-balance-heading" className={styles.heading}>
          24-Hour Digital Rhythm Planner
        </h2>
        <p className={styles.lead}>
          Map out your daily screen habits to visualize how much of your day remains protected for
          sleep, movement, and real-world connection.
        </p>
      </header>

      <div className={styles.layout}>
        <SurfaceCard accent="teal">
          <div className={styles.stack}>
            <div>
              <div className={styles.sliderHeader}>
                <label htmlFor="study-slider">Study / Productive Work</label>
                <span>{studyWorkHours} hrs/day</span>
              </div>
              <input
                id="study-slider"
                className={styles.range}
                type="range"
                min={0}
                max={12}
                step={0.5}
                value={studyWorkHours}
                onChange={(e) => setStudyWorkHours(Number(e.target.value))}
              />
            </div>

            <div>
              <div className={styles.sliderHeader}>
                <label htmlFor="social-slider">Social Media &amp; Messaging</label>
                <span>{socialHours} hrs/day</span>
              </div>
              <input
                id="social-slider"
                className={styles.range}
                type="range"
                min={0}
                max={8}
                step={0.5}
                value={socialHours}
                onChange={(e) => setSocialHours(Number(e.target.value))}
              />
            </div>

            <div>
              <div className={styles.sliderHeader}>
                <label htmlFor="ent-slider">Gaming &amp; Video Feeds</label>
                <span>{entertainmentHours} hrs/day</span>
              </div>
              <input
                id="ent-slider"
                className={styles.range}
                type="range"
                min={0}
                max={8}
                step={0.5}
                value={entertainmentHours}
                onChange={(e) => setEntertainmentHours(Number(e.target.value))}
              />
            </div>

            <div>
              <div className={styles.sliderHeader}>
                <label htmlFor="night-slider">Scrolling in Bed Before Sleep</label>
                <span>{lateNightMinutes} mins</span>
              </div>
              <input
                id="night-slider"
                className={styles.range}
                type="range"
                min={0}
                max={120}
                step={5}
                value={lateNightMinutes}
                onChange={(e) => setLateNightMinutes(Number(e.target.value))}
              />
            </div>

            <div>
              <div className={styles.sliderHeader}>
                <label htmlFor="breaks-slider">Eye &amp; Stretch Breaks per Hour</label>
                <span>{breaksPerHour} / hr</span>
              </div>
              <input
                id="breaks-slider"
                className={styles.range}
                type="range"
                min={0}
                max={4}
                step={1}
                value={breaksPerHour}
                onChange={(e) => setBreaksPerHour(Number(e.target.value))}
              />
            </div>

            {error && <StatusBanner tone="error" message={error} />}

            <button
              type="button"
              className={styles.primaryBtn}
              onClick={handleEvaluate}
              disabled={loading}
            >
              {loading ? 'Analyzing Rhythm...' : 'Analyze My Digital Rhythm'}
            </button>
          </div>
        </SurfaceCard>

        <SurfaceCard>
          <div className={styles.stack}>
            <div className={styles.ringWrap}>
              <svg width={144} height={144} style={{ transform: 'rotate(-90deg)' }}>
                <circle
                  cx={72}
                  cy={72}
                  r={56}
                  fill="none"
                  stroke="var(--bg-subtle)"
                  strokeWidth={16}
                />
                <circle
                  cx={72}
                  cy={72}
                  r={56}
                  fill="none"
                  stroke="var(--accent-teal)"
                  strokeWidth={16}
                  strokeDasharray={`${studyDash} ${circumference}`}
                />
                <circle
                  cx={72}
                  cy={72}
                  r={56}
                  fill="none"
                  stroke="var(--accent-amber)"
                  strokeWidth={16}
                  strokeDasharray={`${leisureDash} ${circumference}`}
                  strokeDashoffset={-studyDash}
                />
              </svg>

              <div className={styles.legend}>
                <span className={styles.legendItem}>
                  <span className={styles.swatch} style={{ background: 'var(--accent-teal)' }} />
                  Study ({studyWorkHours}h)
                </span>
                <span className={styles.legendItem}>
                  <span className={styles.swatch} style={{ background: 'var(--accent-amber)' }} />
                  Leisure ({Number((socialHours + entertainmentHours).toFixed(1))}h)
                </span>
                <span className={styles.legendItem}>
                  <span className={styles.swatch} style={{ background: 'var(--bg-subtle)' }} />
                  Offline &amp; Sleep ({offlineHours}h)
                </span>
              </div>
            </div>

            {evaluation ? (
              <div className={styles.stack}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                  <PulseGauge score={evaluation.balanceScore} label="Balance" size={110} />
                  <div className={styles.stack} style={{ gap: '0.4rem' }}>
                    <span className={styles.tierPill}>{evaluation.rhythmTier}</span>
                    <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                      {evaluation.totalScreenHours}h active screens • {evaluation.offlineRestHours}h
                      offline &amp; sleep
                    </p>
                  </div>
                </div>
                <ul className={styles.recList}>
                  {evaluation.recommendations.map((tip) => (
                    <li key={tip}>{tip}</li>
                  ))}
                </ul>
              </div>
            ) : (
              <StatusBanner
                tone="info"
                message="Adjust the sliders on the left and click “Analyze My Digital Rhythm” to get personalized habit recommendations."
              />
            )}
          </div>
        </SurfaceCard>
      </div>
    </section>
  );
}
