import { useEffect, useMemo, useState } from 'react';
import { Check, Pause, Play } from 'lucide-react';
import { StatusBanner } from '../../components/StatusBanner';
import { SurfaceCard } from '../../components/SurfaceCard';
import { DetoxChallenge, resilienceApi } from '../../core/ResilienceApiService';
import { BreathingSessionController } from './BreathingSessionController';
import styles from './DigitalDetoxLab.module.css';

interface DigitalDetoxLabProps {
  onComplete: (score: number, summary: string) => void;
}

export function DigitalDetoxLab({ onComplete }: DigitalDetoxLabProps) {
  const controller = useMemo(() => new BreathingSessionController(), []);
  const [breathState, setBreathState] = useState(() => controller.getSnapshot());
  const [challenges, setChallenges] = useState<DetoxChallenge[]>([]);
  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const unsub = controller.subscribe((next) => {
      setBreathState(next);
      if (next.cyclesCompleted > 0) {
        const totalScore = Math.min(
          100,
          55 + next.cyclesCompleted * 15 + completedIds.length * 15
        );
        onComplete(
          totalScore,
          `${next.cyclesCompleted} breathing cycles • ${completedIds.length} analog breaks`
        );
      }
    });
    return () => {
      unsub();
      controller.dispose();
    };
  }, [controller, completedIds.length, onComplete]);

  useEffect(() => {
    let active = true;
    resilienceApi
      .getDetoxChallenges()
      .then((list) => {
        if (active) setChallenges(list);
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Unable to load detox challenges.');
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const toggleChallenge = (id: string) => {
    const next = completedIds.includes(id)
      ? completedIds.filter((c) => c !== id)
      : [...completedIds, id];
    setCompletedIds(next);

    if (next.length > 0 || breathState.cyclesCompleted > 0) {
      const score = Math.min(100, 45 + next.length * 20 + breathState.cyclesCompleted * 15);
      onComplete(score, `${next.length} analog detox resets pledged`);
    }
  };

  return (
    <section aria-labelledby="detox-heading">
      <header className={styles.header}>
        <span className={styles.kicker}>Digital Detox: Taking a Break for Your Mind</span>
        <h2 id="detox-heading" className={styles.heading}>
          Mindful Breathing &amp; Analog Reset Sanctuary
        </h2>
        <p className={styles.lead}>
          Step away from endless feeds. Follow a short guided breathing rhythm and pick an offline
          analog challenge to recharge your focus.
        </p>
      </header>

      {error && <StatusBanner tone="error" message={error} />}

      <div className={styles.layout}>
        <SurfaceCard accent="sage">
          <div className={styles.stack}>
            <h3>Guided Reset Breathing</h3>
            <div className={styles.modeTabs}>
              <button
                type="button"
                className={`${styles.modeBtn} ${breathState.patternId === 'box' ? styles.modeActive : ''}`}
                onClick={() => controller.setPattern('box')}
              >
                Box Breathing (4-4-4-4)
              </button>
              <button
                type="button"
                className={`${styles.modeBtn} ${
                  breathState.patternId === 'calm478' ? styles.modeActive : ''
                }`}
                onClick={() => controller.setPattern('calm478')}
              >
                4-7-8 Deep Calm
              </button>
            </div>

            <div className={styles.orbStage}>
              <div
                className={styles.orb}
                style={{
                  transform: `scale(${breathState.active ? breathState.phase.scale : 1})`,
                }}
              >
                <span className={styles.phaseLabel}>
                  {breathState.active ? breathState.phase.label : 'Ready'}
                </span>
                <span className={styles.phaseSeconds}>{breathState.secondsLeft}s</span>
              </div>
            </div>

            <div className={styles.controls}>
              <button
                type="button"
                className={styles.primaryBtn}
                onClick={() => (breathState.active ? controller.stop() : controller.start())}
              >
                {breathState.active ? (
                  <>
                    <Pause size={16} /> Pause Session
                  </>
                ) : (
                  <>
                    <Play size={16} /> Start Breathing
                  </>
                )}
              </button>
              <span style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
                Cycles completed: {breathState.cyclesCompleted}
              </span>
            </div>
          </div>
        </SurfaceCard>

        <SurfaceCard>
          <div className={styles.stack}>
            <h3>Offline Analog Reset Deck ({completedIds.length}/{challenges.length})</h3>
            <div className={styles.challengeGrid}>
              {challenges.map((item) => {
                const done = completedIds.includes(item.id);
                return (
                  <article key={item.id} className={styles.challengeCard}>
                    <div className={styles.challengeTop}>
                      <strong>{item.title}</strong>
                      <span className={styles.badge}>
                        {item.durationMinutes} min • {item.category}
                      </span>
                    </div>
                    <ol className={styles.stepList}>
                      {item.steps.map((step) => (
                        <li key={step}>{step}</li>
                      ))}
                    </ol>
                    <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>{item.benefit}</p>
                    <button
                      type="button"
                      className={`${styles.completeBtn} ${done ? styles.completeDone : ''}`}
                      onClick={() => toggleChallenge(item.id)}
                    >
                      <Check size={14} /> {done ? 'Completed / Committed' : 'Accept Offline Reset'}
                    </button>
                  </article>
                );
              })}
            </div>
          </div>
        </SurfaceCard>
      </div>
    </section>
  );
}
