import { useEffect, useState } from 'react';
import { Heart, Send } from 'lucide-react';
import { StatusBanner } from '../../components/StatusBanner';
import { SurfaceCard } from '../../components/SurfaceCard';
import { KindnessPledge, PledgeCategory, resilienceApi } from '../../core/ResilienceApiService';
import styles from './KindnessLab.module.css';
import { UPSTANDER_SCENARIOS } from './upstanderScenarios';

interface KindnessLabProps {
  onComplete: (score: number, summary: string) => void;
}

export function KindnessLab({ onComplete }: KindnessLabProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [pledges, setPledges] = useState<KindnessPledge[]>([]);
  const [author, setAuthor] = useState('');
  const [category, setCategory] = useState<PledgeCategory>('upstander');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<{ tone: 'info' | 'error'; text: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    resilienceApi
      .listPledges()
      .then((list) => {
        if (active) setPledges(list);
      })
      .catch((err) => {
        if (active) {
          setStatus({
            tone: 'error',
            text: err instanceof Error ? err.message : 'Unable to load Kindness Wall.',
          });
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const currentScenario = UPSTANDER_SCENARIOS[activeIndex];
  const selectedChoiceId = answers[currentScenario.id];
  const selectedChoice = currentScenario.choices.find((c) => c.id === selectedChoiceId);

  const selectChoice = (choiceId: string) => {
    const nextAnswers = { ...answers, [currentScenario.id]: choiceId };
    setAnswers(nextAnswers);

    const answeredEntries = UPSTANDER_SCENARIOS.map((s) =>
      s.choices.find((c) => c.id === nextAnswers[s.id])
    ).filter(Boolean);

    if (answeredEntries.length > 0) {
      const avg = Math.round(
        answeredEntries.reduce((sum, c) => sum + (c?.points ?? 0), 0) / UPSTANDER_SCENARIOS.length
      );
      onComplete(
        Math.max(40, avg),
        `${answeredEntries.length}/${UPSTANDER_SCENARIOS.length} scenarios practiced`
      );
    }
  };

  const handleSubmitPledge = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setStatus(null);
    try {
      const created = await resilienceApi.createPledge({ author, message, category });
      setPledges((prev) => [created, ...prev]);
      setMessage('');
      setStatus({ tone: 'info', text: 'Your kindness pledge is live on the community wall!' });
      onComplete(95, 'Signed the Kindness Wall');
    } catch (err) {
      setStatus({
        tone: 'error',
        text: err instanceof Error ? err.message : 'Could not post pledge.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleCheer = async (id: string) => {
    try {
      const updated = await resilienceApi.cheerPledge(id);
      setPledges((prev) => prev.map((p) => (p.id === id ? updated : p)));
    } catch {
      // Keep UI responsive without noisy error for transient cheer clicks
    }
  };

  return (
    <section aria-labelledby="kindness-heading">
      <header className={styles.header}>
        <span className={styles.kicker}>Be Kind Online: Stop Cyberbullying</span>
        <h2 id="kindness-heading" className={styles.heading}>
          Upstander Simulator &amp; Community Kindness Wall
        </h2>
        <p className={styles.lead}>
          Practice how small, calm interventions break the cycle of cyberbullying—then share your
          own pledge with the community.
        </p>
      </header>

      <div className={styles.layout}>
        <SurfaceCard accent="indigo">
          <div className={styles.stack}>
            <h3>Upstander Response Simulator</h3>
            <div className={styles.scenarioTabs}>
              {UPSTANDER_SCENARIOS.map((scenario, idx) => (
                <button
                  key={scenario.id}
                  type="button"
                  className={`${styles.tabBtn} ${idx === activeIndex ? styles.tabActive : ''}`}
                  onClick={() => setActiveIndex(idx)}
                >
                  {idx + 1}. {scenario.title}
                </button>
              ))}
            </div>

            <div className={styles.promptBox}>
              <div className={styles.setting}>{currentScenario.setting}</div>
              <p>{currentScenario.prompt}</p>
            </div>

            <div className={styles.stack}>
              {currentScenario.choices.map((choice) => (
                <button
                  key={choice.id}
                  type="button"
                  className={`${styles.choiceBtn} ${
                    selectedChoiceId === choice.id ? styles.choiceSelected : ''
                  }`}
                  onClick={() => selectChoice(choice.id)}
                >
                  {choice.label}
                </button>
              ))}
            </div>

            {selectedChoice && (
              <div className={`${styles.outcomeBox} ${styles[`outcome-${selectedChoice.impactType}`]}`}>
                <strong>
                  {selectedChoice.impactType === 'upstander'
                    ? 'Upstander Impact'
                    : selectedChoice.impactType === 'passive'
                      ? 'Passive Bystander Effect'
                      : 'Escalation Risk'}
                  :
                </strong>{' '}
                {selectedChoice.outcome}
              </div>
            )}
          </div>
        </SurfaceCard>

        <SurfaceCard>
          <div className={styles.stack}>
            <h3>Community Kindness Wall</h3>
            <form className={styles.stack} onSubmit={handleSubmitPledge}>
              <div className={styles.formRow}>
                <input
                  aria-label="Your name"
                  className={styles.input}
                  placeholder="Your name or alias"
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  maxLength={32}
                  required
                />
                <select
                  aria-label="Pledge category"
                  className={styles.select}
                  value={category}
                  onChange={(e) => setCategory(e.target.value as PledgeCategory)}
                >
                  <option value="upstander">Upstander</option>
                  <option value="empathy">Empathy</option>
                  <option value="respect">Respect</option>
                  <option value="inclusion">Inclusion</option>
                </select>
              </div>
              <textarea
                aria-label="Your kindness pledge"
                className={styles.textarea}
                placeholder="Write a concrete promise for keeping online spaces kind and safe..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                maxLength={220}
                required
              />
              <button type="submit" className={styles.submitBtn} disabled={submitting}>
                <Send size={15} /> {submitting ? 'Posting...' : 'Sign Kindness Wall'}
              </button>
            </form>

            {status && <StatusBanner tone={status.tone} message={status.text} />}

            <div className={styles.pledgeList}>
              {pledges.map((pledge) => (
                <article key={pledge.id} className={styles.pledgeItem}>
                  <div className={styles.pledgeTop}>
                    <strong>{pledge.author}</strong>
                    <span className={styles.pledgeTag}>{pledge.category}</span>
                  </div>
                  <p>{pledge.message}</p>
                  <button
                    type="button"
                    className={styles.cheerBtn}
                    onClick={() => handleCheer(pledge.id)}
                  >
                    <Heart size={14} /> Support ({pledge.cheers})
                  </button>
                </article>
              ))}
            </div>
          </div>
        </SurfaceCard>
      </div>
    </section>
  );
}
