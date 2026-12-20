import { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, Flag } from 'lucide-react';
import { PulseGauge } from '../../components/PulseGauge';
import { StatusBanner } from '../../components/StatusBanner';
import { SurfaceCard } from '../../components/SurfaceCard';
import {
  ForensicEvaluation,
  PublicForensicCase,
  resilienceApi,
} from '../../core/ResilienceApiService';
import styles from './ScamForensicsLab.module.css';

interface ScamForensicsLabProps {
  onComplete: (score: number, summary: string) => void;
}

export function ScamForensicsLab({ onComplete }: ScamForensicsLabProps) {
  const [cases, setCases] = useState<PublicForensicCase[]>([]);
  const [activeCaseId, setActiveCaseId] = useState<string>('');
  const [flaggedByCase, setFlaggedByCase] = useState<Record<string, string[]>>({});
  const [resultsByCase, setResultsByCase] = useState<Record<string, ForensicEvaluation>>({});
  const [error, setError] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);

  useEffect(() => {
    let active = true;
    resilienceApi
      .getForensicCases()
      .then((list) => {
        if (!active) return;
        setCases(list);
        if (list.length > 0) setActiveCaseId(list[0].id);
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Unable to load forensic cases.');
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const currentCase = cases.find((c) => c.id === activeCaseId) ?? null;
  const selectedIds = currentCase ? flaggedByCase[currentCase.id] ?? [] : [];
  const evaluation = currentCase ? resultsByCase[currentCase.id] ?? null : null;

  const toggleSegment = (segmentId: string) => {
    if (!currentCase) return;
    setFlaggedByCase((prev) => {
      const current = prev[currentCase.id] ?? [];
      const next = current.includes(segmentId)
        ? current.filter((id) => id !== segmentId)
        : [...current, segmentId];
      return { ...prev, [currentCase.id]: next };
    });
  };

  const handleVerify = async () => {
    if (!currentCase) return;
    setVerifying(true);
    setError(null);
    try {
      const result = await resilienceApi.verifyForensicCase(currentCase.id, selectedIds);
      const nextResults = { ...resultsByCase, [currentCase.id]: result };
      setResultsByCase(nextResults);

      const evaluatedList = Object.values(nextResults);
      const avgAccuracy = Math.round(
        evaluatedList.reduce((acc, item) => acc + item.accuracyPercent, 0) / evaluatedList.length
      );
      onComplete(
        avgAccuracy,
        `${evaluatedList.length}/${cases.length} cases inspected (${avgAccuracy}%)`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Verification failed.');
    } finally {
      setVerifying(false);
    }
  };

  return (
    <section aria-labelledby="forensics-heading">
      <header className={styles.header}>
        <span className={styles.kicker}>Think Before You Click: Spotting Fake News &amp; Scams</span>
        <h2 id="forensics-heading" className={styles.heading}>
          Phishing &amp; Misinformation Forensic Lab
        </h2>
        <p className={styles.lead}>
          Click the suspicious lines inside each message or viral headline to flag red flags—then
          verify your forensic accuracy against our server-side check.
        </p>
      </header>

      {error && <StatusBanner tone="error" message={error} />}

      <div className={styles.caseTabs}>
        {cases.map((item) => {
          const done = Boolean(resultsByCase[item.id]);
          return (
            <button
              key={item.id}
              type="button"
              className={`${styles.caseTab} ${item.id === activeCaseId ? styles.caseTabActive : ''}`}
              onClick={() => setActiveCaseId(item.id)}
            >
              {done && <CheckCircle2 size={14} />}
              {item.title}
            </button>
          );
        })}
      </div>

      {currentCase && (
        <div className={styles.layout}>
          <SurfaceCard accent="coral">
            <div className={styles.inspectorHeader}>
              <div>
                <span className={styles.mediumBadge}>
                  {currentCase.medium} • {currentCase.difficulty}
                </span>
                <h3 style={{ marginTop: '0.5rem' }}>{currentCase.subjectOrHeadline}</h3>
                <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                  Source: {currentCase.senderOrSource} • {currentCase.timestampLabel}
                </p>
              </div>
              <span style={{ fontSize: '0.82rem', fontWeight: 700, whiteSpace: 'nowrap' }}>
                {selectedIds.length} / {currentCase.clueCount} clues flagged
              </span>
            </div>

            <div className={styles.segmentList}>
              {currentCase.segments.map((segment) => {
                const flagged = selectedIds.includes(segment.id);
                return (
                  <button
                    key={segment.id}
                    type="button"
                    className={`${styles.segmentBtn} ${flagged ? styles.segmentFlagged : ''}`}
                    onClick={() => toggleSegment(segment.id)}
                  >
                    <div className={styles.segmentLabel}>
                      <span>{segment.label}</span>
                      <span>
                        <Flag size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                        {flagged ? 'Flagged' : 'Click to flag'}
                      </span>
                    </div>
                    <div className={styles.segmentText}>{segment.text}</div>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              className={styles.verifyBtn}
              onClick={handleVerify}
              disabled={verifying || selectedIds.length === 0}
            >
              {verifying ? 'Verifying Clues...' : 'Submit Forensic Findings'}
            </button>
          </SurfaceCard>

          <SurfaceCard>
            <div className={styles.stack}>
              <h3>Forensic Report</h3>
              {evaluation ? (
                <>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1.1rem' }}>
                    <PulseGauge score={evaluation.accuracyPercent} label="Accuracy" size={112} />
                    <div>
                      <p style={{ fontWeight: 700 }}>
                        {evaluation.truePositives.length} real clues caught
                      </p>
                      <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                        {evaluation.falsePositives.length} false flags •{' '}
                        {evaluation.missedClues.length} missed clues
                      </p>
                    </div>
                  </div>

                  <div className={styles.stack}>
                    {evaluation.allClues.map((clue) => {
                      const caught = evaluation.truePositives.includes(clue.segmentId);
                      return (
                        <div
                          key={clue.segmentId}
                          className={`${styles.clueCard} ${caught ? styles.clueHit : ''}`}
                        >
                          <strong style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            {caught ? <CheckCircle2 size={15} /> : <AlertTriangle size={15} />}
                            {caught ? 'Caught Clue' : 'Missed Red Flag'}
                          </strong>
                          <p style={{ marginTop: '0.3rem' }}>{clue.reason}</p>
                        </div>
                      );
                    })}
                  </div>

                  <StatusBanner tone="info" message={`Takeaway: ${evaluation.takeaway}`} />
                </>
              ) : (
                <StatusBanner
                  tone="warning"
                  message={`Inspect the ${currentCase.medium.toUpperCase()} segments on the left and flag ${currentCase.clueCount} suspicious clues before submitting.`}
                />
              )}
            </div>
          </SurfaceCard>
        </div>
      )}
    </section>
  );
}
