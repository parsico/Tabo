import React from 'react';
import { SlidersHorizontal } from 'lucide-react';
import { useTaboStore } from '../store/useTaboStore';
import { t } from '../i18n/translations';
import { handleGlassPointerMove } from '../utils/usePointerGlass';
import styles from './TopBar.module.css';

export const TopBar: React.FC = () => {
  const lang = useTaboStore((s) => s.settings.language);
  const setSettingsOpen = useTaboStore((s) => s.setSettingsOpen);
  const userName = useTaboStore((s) => s.settings.userName);

  const dict = t(lang);
  const initials = (userName || 'T').trim().slice(0, 2).toUpperCase();

  return (
    <header className={styles.topBar}>
      <div className={styles.startGroup}>
        <div className={styles.brandBtn} aria-label="تَبو">
          <span className={styles.brandWordmark}>تَبو</span>
        </div>
      </div>

      <div className={styles.endGroup}>
        <button
          type="button"
          className={`glass glass-ios-pill glass-interactive ${styles.iconBtn}`}
          onPointerMove={handleGlassPointerMove}
          onClick={() => setSettingsOpen(true)}
          title={dict.settings}
          aria-label={dict.settings}
        >
          <SlidersHorizontal size={16} />
        </button>

        <span className={styles.divider} aria-hidden="true" />

        <button
          type="button"
          className={styles.avatarBtn}
          onClick={() => setSettingsOpen(true)}
          title={userName}
          aria-label={dict.settings}
        >
          {initials}
        </button>
      </div>
    </header>
  );
};
