import { useState } from 'react';
import { Check, Download, Plus, Save, Search, Trash2 } from 'lucide-react';
import { StatusBanner } from '../../components/StatusBanner';
import { SurfaceCard } from '../../components/SurfaceCard';
import { CharterRule, DigitalCharter, resilienceApi } from '../../core/ResilienceApiService';
import styles from './DigitalRulesLab.module.css';

interface DigitalRulesLabProps {
  onComplete: (score: number, summary: string) => void;
}

const PRESET_RULES: readonly CharterRule[] = [
  {
    category: 'privacy',
    statement: 'Keep social accounts private and turn off live location tagging on photos.',
  },
  {
    category: 'boundaries',
    statement: 'Ask friends for consent before posting group photos or screenshots.',
  },
  {
    category: 'devices',
    statement: 'Keep phones charging outside the bedroom after 10:00 PM.',
  },
  {
    category: 'sharing',
    statement: 'Never share OTP codes, school IDs, or home addresses in public chats.',
  },
  {
    category: 'respect',
    statement: 'Leave or report toxic group chats instead of forwarding drama.',
  },
];

export function DigitalRulesLab({ onComplete }: DigitalRulesLabProps) {
  const [ownerAlias, setOwnerAlias] = useState('Alex Rivera');
  const [rules, setRules] = useState<CharterRule[]>([PRESET_RULES[0], PRESET_RULES[3]]);
  const [newCategory, setNewCategory] = useState('privacy');
  const [newStatement, setNewStatement] = useState('');
  const [lookupCode, setLookupCode] = useState('RES-DEMO01');
  const [savedCharter, setSavedCharter] = useState<DigitalCharter | null>(null);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<{ tone: 'info' | 'error'; text: string } | null>(null);

  const addPreset = (preset: CharterRule) => {
    if (rules.some((r) => r.statement === preset.statement) || rules.length >= 12) return;
    setRules((prev) => [...prev, preset]);
  };

  const addCustomRule = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newStatement.trim();
    if (trimmed.length < 6) {
      setStatus({ tone: 'error', text: 'Each rule should be at least 6 characters long.' });
      return;
    }
    if (rules.length >= 12) {
      setStatus({ tone: 'error', text: 'Maximum of 12 rules per charter.' });
      return;
    }
    setRules((prev) => [...prev, { category: newCategory, statement: trimmed }]);
    setNewStatement('');
    setStatus(null);
  };

  const removeRule = (index: number) => {
    setRules((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSaveCharter = async () => {
    setBusy(true);
    setStatus(null);
    try {
      const charter = await resilienceApi.createCharter({
        ownerAlias,
        rules: rules.map(({ category, statement }) => ({ category, statement })),
      });
      setSavedCharter(charter);
      setLookupCode(charter.shareCode);
      const score = Math.min(100, 60 + charter.rules.length * 8);
      onComplete(score, `${charter.rules.length} rules saved (${charter.shareCode})`);
      setStatus({
        tone: 'info',
        text: `Charter saved! Your share code is ${charter.shareCode}.`,
      });
    } catch (error) {
      setStatus({
        tone: 'error',
        text: error instanceof Error ? error.message : 'Unable to save charter.',
      });
    } finally {
      setBusy(false);
    }
  };

  const handleLookup = async () => {
    if (!lookupCode.trim()) return;
    setBusy(true);
    setStatus(null);
    try {
      const charter = await resilienceApi.getCharterByCode(lookupCode);
      setOwnerAlias(charter.ownerAlias);
      setRules([...charter.rules]);
      setSavedCharter(charter);
      setStatus({ tone: 'info', text: `Loaded charter "${charter.ownerAlias}" (${charter.shareCode}).` });
    } catch (error) {
      setStatus({
        tone: 'error',
        text: error instanceof Error ? error.message : 'Charter code not found.',
      });
    } finally {
      setBusy(false);
    }
  };

  const handleDownload = () => {
    const lines = [
      `RESILIA — MY DIGITAL CHARTER`,
      `Owner: ${ownerAlias}`,
      savedCharter ? `Share Code: ${savedCharter.shareCode}` : '',
      `----------------------------------------`,
      ...rules.map((r, i) => `${i + 1}. [${r.category.toUpperCase()}] ${r.statement}`),
    ].filter(Boolean);

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `digital-charter-${savedCharter?.shareCode ?? 'draft'}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section aria-labelledby="digital-rules-heading">
      <header className={styles.header}>
        <span className={styles.kicker}>Staying Safe Online: My Digital Rules</span>
        <h2 id="digital-rules-heading" className={styles.heading}>
          Personal Digital Charter Builder
        </h2>
        <p className={styles.lead}>
          Craft clear personal boundaries for privacy, consent, and healthy device limits—then save
          your charter to receive a shareable code or download it.
        </p>
      </header>

      <div className={styles.layout}>
        <SurfaceCard accent="emerald">
          <div className={styles.stack}>
            <div>
              <label htmlFor="charter-alias" className={styles.label}>
                Your Name or Alias
              </label>
              <input
                id="charter-alias"
                className={styles.input}
                value={ownerAlias}
                onChange={(e) => setOwnerAlias(e.target.value)}
                maxLength={40}
              />
            </div>

            <div>
              <span className={styles.label}>Quick-Add Safety Rules</span>
              <div className={styles.presetGrid}>
                {PRESET_RULES.map((preset) => {
                  const added = rules.some((r) => r.statement === preset.statement);
                  return (
                    <button
                      key={preset.statement}
                      type="button"
                      className={styles.presetChip}
                      onClick={() => addPreset(preset)}
                      disabled={added}
                    >
                      {added ? <Check size={14} /> : <Plus size={14} />}
                      {preset.category}
                    </button>
                  );
                })}
              </div>
            </div>

            <form className={styles.inlineForm} onSubmit={addCustomRule}>
              <div>
                <label htmlFor="rule-category" className={styles.label}>
                  Category
                </label>
                <select
                  id="rule-category"
                  className={styles.select}
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                >
                  <option value="privacy">Privacy</option>
                  <option value="boundaries">Boundaries</option>
                  <option value="devices">Devices</option>
                  <option value="sharing">Sharing</option>
                  <option value="respect">Respect</option>
                </select>
              </div>
              <div>
                <label htmlFor="rule-statement" className={styles.label}>
                  Custom Digital Rule
                </label>
                <input
                  id="rule-statement"
                  className={styles.input}
                  placeholder="e.g. Review app permissions every month..."
                  value={newStatement}
                  onChange={(e) => setNewStatement(e.target.value)}
                  maxLength={160}
                />
              </div>
              <button type="submit" className={styles.secondaryBtn}>
                <Plus size={16} /> Add
              </button>
            </form>

            <div>
              <span className={styles.label}>Load Existing Charter by Share Code</span>
              <div className={styles.lookupRow}>
                <input
                  aria-label="Charter share code"
                  className={styles.input}
                  value={lookupCode}
                  onChange={(e) => setLookupCode(e.target.value)}
                  placeholder="RES-DEMO01"
                />
                <button
                  type="button"
                  className={styles.secondaryBtn}
                  onClick={handleLookup}
                  disabled={busy}
                >
                  <Search size={15} /> Load
                </button>
              </div>
            </div>
          </div>
        </SurfaceCard>

        <SurfaceCard>
          <div className={styles.stack}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3>{ownerAlias || 'My'}&rsquo;s Charter ({rules.length}/12)</h3>
              <button
                type="button"
                className={styles.secondaryBtn}
                onClick={handleDownload}
                disabled={rules.length === 0}
              >
                <Download size={15} /> Export .txt
              </button>
            </div>

            {savedCharter && (
              <div className={styles.shareBox}>
                <span>Saved Share Code:</span>
                <span className={styles.shareCode}>{savedCharter.shareCode}</span>
              </div>
            )}

            {status && <StatusBanner tone={status.tone} message={status.text} />}

            <ul className={styles.ruleList}>
              {rules.map((rule, index) => (
                <li key={`${rule.category}-${index}`} className={styles.ruleItem}>
                  <div>
                    <span className={styles.ruleCategory}>{rule.category}</span>
                    <p>{rule.statement}</p>
                  </div>
                  <button
                    type="button"
                    className={styles.removeBtn}
                    onClick={() => removeRule(index)}
                    aria-label={`Remove rule ${index + 1}`}
                  >
                    <Trash2 size={16} />
                  </button>
                </li>
              ))}
            </ul>

            <button
              type="button"
              className={styles.primaryBtn}
              onClick={handleSaveCharter}
              disabled={busy || rules.length === 0}
            >
              <Save size={16} /> {busy ? 'Saving...' : 'Save Charter to Server'}
            </button>
          </div>
        </SurfaceCard>
      </div>
    </section>
  );
}
