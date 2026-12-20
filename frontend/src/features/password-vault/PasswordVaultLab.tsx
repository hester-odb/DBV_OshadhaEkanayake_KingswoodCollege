import { useMemo, useState } from 'react';
import { Copy, Eye, EyeOff, Lock, RefreshCw } from 'lucide-react';
import { StatusBanner } from '../../components/StatusBanner';
import { SurfaceCard } from '../../components/SurfaceCard';
import { PasswordDefenseEngine } from './PasswordDefenseEngine';
import styles from './PasswordVaultLab.module.css';

interface PasswordVaultLabProps {
  onComplete: (score: number, summary: string) => void;
}

const DEFENSE_HABITS = [
  { id: 'unique', label: 'Use a unique password or passphrase for every major account' },
  { id: 'mfa', label: 'Enable app-based 2FA or hardware Passkeys on email & banking' },
  { id: 'manager', label: 'Store complex passwords in a reputable password manager' },
  { id: 'recovery', label: 'Verify backup recovery phone/email codes are up to date' },
] as const;

export function PasswordVaultLab({ onComplete }: PasswordVaultLabProps) {
  const engine = useMemo(() => new PasswordDefenseEngine(), []);
  const [candidate, setCandidate] = useState('');
  const [showText, setShowText] = useState(false);
  const [checkedIds, setCheckedIds] = useState<string[]>(['unique']);
  const [copied, setCopied] = useState(false);

  const analysis = useMemo(() => engine.analyze(candidate), [engine, candidate]);

  const updateProgress = (nextScore: number, nextChecked: string[]) => {
    const checklistBonus = Math.round((nextChecked.length / DEFENSE_HABITS.length) * 35);
    const combined = Math.min(100, Math.round(nextScore * 0.65) + checklistBonus);
    onComplete(combined, `${analysis.strengthLabel} + ${nextChecked.length}/4 defenses`);
  };

  const handleGenerate = () => {
    const generated = engine.generatePassphrase(4);
    setCandidate(generated);
    setShowText(true);
    const nextAnalysis = engine.analyze(generated);
    const checklistBonus = Math.round((checkedIds.length / DEFENSE_HABITS.length) * 35);
    onComplete(
      Math.min(100, Math.round(nextAnalysis.score * 0.65) + checklistBonus),
      `${nextAnalysis.strengthLabel} passphrase tested`
    );
  };

  const handleInput = (value: string) => {
    setCandidate(value);
    if (value.length >= 4) {
      const next = engine.analyze(value);
      updateProgress(next.score, checkedIds);
    }
  };

  const toggleHabit = (id: string) => {
    const next = checkedIds.includes(id)
      ? checkedIds.filter((item) => item !== id)
      : [...checkedIds, id];
    setCheckedIds(next);
    updateProgress(analysis.score, next);
  };

  const copyPassphrase = async () => {
    if (!candidate) return;
    await navigator.clipboard.writeText(candidate).catch(() => undefined);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const meterColor =
    analysis.score >= 70
      ? 'var(--accent-primary)'
      : analysis.score >= 45
        ? 'var(--accent-amber)'
        : 'var(--accent-coral)';

  return (
    <section aria-labelledby="password-vault-heading">
      <header className={styles.header}>
        <span className={styles.kicker}>Strong Passwords, Strong Defense: Protecting Your Accounts</span>
        <h2 id="password-vault-heading" className={styles.heading}>
          Zero-Knowledge Password &amp; Passphrase Lab
        </h2>
        <p className={styles.lead}>
          Test how passphrases outlast short complex passwords. Everything runs locally inside your
          browser—your input never leaves this device.
        </p>
      </header>

      <div className={styles.layout}>
        <SurfaceCard accent="amber">
          <div className={styles.stack}>
            <span className={styles.privacyBadge}>
              <Lock size={13} /> 100% Local Zero-Knowledge Analysis (Zero Network Calls)
            </span>

            <div className={styles.inputRow}>
              <input
                aria-label="Test password or passphrase"
                type={showText ? 'text' : 'password'}
                className={styles.input}
                placeholder="Type a test password or generate one..."
                value={candidate}
                onChange={(e) => handleInput(e.target.value)}
              />
              <button
                type="button"
                className={styles.iconBtn}
                onClick={() => setShowText((v) => !v)}
                aria-label={showText ? 'Hide password' : 'Show password'}
              >
                {showText ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            <div className={styles.meterTrack} aria-hidden="true">
              <div
                className={styles.meterFill}
                style={{ width: `${analysis.score}%`, backgroundColor: meterColor }}
              />
            </div>

            <div className={styles.metricsRow}>
              <div className={styles.metricBox}>
                <div className={styles.metricLabel}>Strength</div>
                <div className={styles.metricValue}>{analysis.strengthLabel}</div>
              </div>
              <div className={styles.metricBox}>
                <div className={styles.metricLabel}>Entropy</div>
                <div className={styles.metricValue}>{analysis.entropyBits} bits</div>
              </div>
              <div className={styles.metricBox}>
                <div className={styles.metricLabel}>Crack Time</div>
                <div className={styles.metricValue}>{analysis.crackTimeEstimate}</div>
              </div>
            </div>

            <div className={styles.actionRow}>
              <button type="button" className={styles.primaryBtn} onClick={handleGenerate}>
                <RefreshCw size={15} /> Generate 4-Word Passphrase
              </button>
              <button
                type="button"
                className={styles.secondaryBtn}
                onClick={copyPassphrase}
                disabled={!candidate}
              >
                <Copy size={15} /> {copied ? 'Copied!' : 'Copy'}
              </button>
            </div>

            {analysis.warnings.map((w) => (
              <StatusBanner key={w} tone="warning" message={w} />
            ))}
            {analysis.passedChecks.map((p) => (
              <StatusBanner key={p} tone="info" message={p} />
            ))}
          </div>
        </SurfaceCard>

        <SurfaceCard>
          <div className={styles.stack}>
            <h3>Account Defense Readiness ({checkedIds.length}/4)</h3>
            <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)' }}>
              Strong passwords are layer one. Lock down your accounts against phishing and credential
              stuffing with these four habits:
            </p>
            <div className={styles.checklist}>
              {DEFENSE_HABITS.map((habit) => {
                const checked = checkedIds.includes(habit.id);
                return (
                  <label key={habit.id} className={styles.checkItem}>
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleHabit(habit.id)}
                      style={{ marginTop: 4 }}
                    />
                    <span>{habit.label}</span>
                  </label>
                );
              })}
            </div>
          </div>
        </SurfaceCard>
      </div>
    </section>
  );
}
