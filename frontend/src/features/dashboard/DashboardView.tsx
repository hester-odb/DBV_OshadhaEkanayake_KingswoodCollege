import { ArrowRight, RotateCcw, Shield } from 'lucide-react';
import { PillarIcon } from '../../components/PillarIcon';
import { PulseGauge } from '../../components/PulseGauge';
import { SurfaceCard } from '../../components/SurfaceCard';
import { PILLAR_CATALOG, PillarId } from '../../core/pillarCatalog';
import { ResilienceProgressSnapshot } from '../../core/ResilienceProgressStore';
import styles from './DashboardView.module.css';

interface DashboardViewProps {
  snapshot: ResilienceProgressSnapshot;
  onSelectPillar: (id: PillarId) => void;
  onResetProgress: () => void;
}

export function DashboardView({
  snapshot,
  onSelectPillar,
  onResetProgress,
}: DashboardViewProps) {
  const nextPillar =
    PILLAR_CATALOG.find((p) => !snapshot.pillars[p.id].completed)?.id ?? PILLAR_CATALOG[0].id;

  return (
    <section aria-labelledby="dashboard-hero-title">
      <div className={styles.hero}>
        <div>
          <span className={styles.eyebrow}>
            <Shield size={14} /> Digital Resilience Interactive Hub
          </span>
          <h1 id="dashboard-hero-title" className={styles.title}>
            Build Your Digital Armor. Protect Your Calm.
          </h1>
          <p className={styles.subtitle}>
            Explore six interactive labs designed to sharpen scam awareness, strengthen account
            defenses, encourage online kindness, and restore mindful screen balance.
          </p>
          <div className={styles.heroActions}>
            <button
              type="button"
              className={styles.primaryBtn}
              onClick={() => onSelectPillar(nextPillar)}
            >
              {snapshot.completedCount === 0 ? 'Start First Lab' : 'Continue Resilience Path'}
              <ArrowRight size={17} />
            </button>
            {snapshot.completedCount > 0 && (
              <button type="button" className={styles.ghostBtn} onClick={onResetProgress}>
                <RotateCcw size={15} /> Reset Pulse
              </button>
            )}
          </div>
        </div>

        <div className={styles.pulsePanel}>
          <PulseGauge score={snapshot.overallScore} label="Pulse Score" />
          <div className={styles.pulseMeta}>
            <strong>
              {snapshot.completedCount} of {snapshot.totalPillars}
            </strong>{' '}
            resilience pillars completed
          </div>
        </div>
      </div>

      <div className={styles.sectionHeader}>
        <div>
          <h2 className={styles.sectionTitle}>Six Pillars of Digital Resilience</h2>
          <p className={styles.sectionLead}>
            Every module gives you practical scenarios, real-time feedback, and tools you can apply
            today.
          </p>
        </div>
      </div>

      <div className={styles.grid}>
        {PILLAR_CATALOG.map((pillar) => {
          const progress = snapshot.pillars[pillar.id];
          return (
            <SurfaceCard key={pillar.id} accent={pillar.accentToken} interactive>
              <article className={styles.pillarCardInner}>
                <div className={styles.pillarTop}>
                  <div className={styles.iconBox}>
                    <PillarIcon pillarId={pillar.id} size={20} />
                  </div>
                  <span
                    className={`${styles.statusPill} ${progress.completed ? styles.statusDone : ''}`}
                  >
                    {progress.completed ? `Completed • ${progress.score}%` : 'Ready'}
                  </span>
                </div>

                <span className={styles.themeTag}>{pillar.competitionTheme}</span>
                <h3 className={styles.cardTitle}>{pillar.title}</h3>
                <p className={styles.cardBody}>{pillar.subtitle}</p>

                <div className={styles.cardFooter}>
                  <span className={styles.progressSummary}>{progress.summary}</span>
                  <button
                    type="button"
                    className={styles.openBtn}
                    onClick={() => onSelectPillar(pillar.id)}
                  >
                    {pillar.actionLabel} <ArrowRight size={15} />
                  </button>
                </div>
              </article>
            </SurfaceCard>
          );
        })}
      </div>
    </section>
  );
}
