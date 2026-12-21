import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, Moon, ShieldCheck, Sun } from 'lucide-react';
import styles from './App.module.css';
import { PILLAR_CATALOG, PillarId } from './core/pillarCatalog';
import { ConnectionMode, resilienceApi } from './core/ResilienceApiService';
import { progressStore } from './core/ResilienceProgressStore';
import { themeController } from './core/ThemeController';
import { DashboardView } from './features/dashboard';
import { DigitalDetoxLab } from './features/digital-detox';
import { DigitalRulesLab } from './features/digital-rules';
import { KindnessLab } from './features/kindness-lab';
import { PasswordVaultLab } from './features/password-vault';
import { ScamForensicsLab } from './features/scam-forensics';
import { ScreenBalanceLab } from './features/screen-balance';

type ActiveRoute = 'overview' | PillarId;

export function App() {
  const [route, setRoute] = useState<ActiveRoute>('overview');
  const [snapshot, setSnapshot] = useState(() => progressStore.getSnapshot());
  const [theme, setTheme] = useState(() => themeController.theme);
  const [connMode, setConnMode] = useState<ConnectionMode>(() => resilienceApi.mode);

  useEffect(() => {
    const unsubProgress = progressStore.subscribe(setSnapshot);
    const unsubTheme = themeController.subscribe(setTheme);
    const unsubMode = resilienceApi.subscribeMode(setConnMode);
    void resilienceApi.checkHealth();
    return () => {
      unsubProgress();
      unsubTheme();
      unsubMode();
    };
  }, []);

  const navigate = useCallback(
    (nextRoute: ActiveRoute, buttonEl?: HTMLButtonElement | null) => {
      setRoute(nextRoute);
      buttonEl?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    []
  );

  const handleComplete = useCallback((pillarId: PillarId) => {
    return (score: number, summary: string) => {
      progressStore.recordPillarProgress(pillarId, score, summary);
    };
  }, []);

  return (
    <div className={styles.shell}>
      <header className={styles.topbar}>
        <div className={styles.topbarInner}>
          <button
            type="button"
            className={styles.brandBtn}
            onClick={() => navigate('overview')}
          >
            <span className={styles.brandMark}>
              <ShieldCheck size={20} />
            </span>
            <span>
              <span className={styles.brandName}>RESILIA</span>
              <span className={styles.brandSub}>Digital Resilience Hub</span>
            </span>
          </button>

          <nav className={styles.navPills} aria-label="Resilience pillars">
            <button
              type="button"
              className={`${styles.navBtn} ${route === 'overview' ? styles.navActive : ''}`}
              onClick={(e) => navigate('overview', e.currentTarget)}
            >
              Overview
            </button>
            {PILLAR_CATALOG.map((pillar) => (
              <button
                key={pillar.id}
                type="button"
                className={`${styles.navBtn} ${route === pillar.id ? styles.navActive : ''}`}
                onClick={(e) => navigate(pillar.id, e.currentTarget)}
              >
                {pillar.shortLabel}
              </button>
            ))}
          </nav>

          <div className={styles.rightActions}>
            <span
              className={styles.modeBadge}
              title="Automatically connects to localhost:4000 when running, or runs standalone locally"
            >
              {connMode === 'live-api'
                ? 'Live API'
                : connMode === 'standalone-local'
                  ? 'Standalone'
                  : 'Checking...'}
            </span>
            <span className={styles.pulseBadge} title="Overall Digital Resilience Pulse">
              Pulse {snapshot.overallScore}%
            </span>
            <button
              type="button"
              className={styles.themeBtn}
              onClick={() => themeController.toggle()}
              aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
            >
              {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
            </button>
          </div>
        </div>
      </header>

      <main className={styles.main}>
        {route !== 'overview' && (
          <button
            type="button"
            className={styles.backLink}
            onClick={() => navigate('overview')}
          >
            <ArrowLeft size={16} /> Back to Resilience Overview
          </button>
        )}

        {route === 'overview' && (
          <DashboardView
            snapshot={snapshot}
            onSelectPillar={(id) => navigate(id)}
            onResetProgress={() => progressStore.resetAll()}
          />
        )}
        {route === 'digital-rules' && (
          <DigitalRulesLab onComplete={handleComplete('digital-rules')} />
        )}
        {route === 'kindness-lab' && <KindnessLab onComplete={handleComplete('kindness-lab')} />}
        {route === 'screen-balance' && (
          <ScreenBalanceLab onComplete={handleComplete('screen-balance')} />
        )}
        {route === 'scam-forensics' && (
          <ScamForensicsLab onComplete={handleComplete('scam-forensics')} />
        )}
        {route === 'password-vault' && (
          <PasswordVaultLab onComplete={handleComplete('password-vault')} />
        )}
        {route === 'digital-detox' && (
          <DigitalDetoxLab onComplete={handleComplete('digital-detox')} />
        )}
      </main>

      <footer className={styles.footer}>
        RESILIA — Original Interactive Web Platform for Digital Resilience • Separated Frontend &amp;
        Backend Encapsulated Architecture
      </footer>
    </div>
  );
}
export default App;
