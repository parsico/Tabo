import React from 'react';
import { Bookmark, Folder, LayoutGrid, Settings, Sparkles } from 'lucide-react';
import { useTaboStore } from '../store/useTaboStore';
import { t } from '../i18n/translations';
import { handleGlassPointerMove } from '../utils/usePointerGlass';
import styles from './Rail.module.css';

export const Rail: React.FC = () => {
  const lang = useTaboStore((s) => s.settings.language);
  const activeTab = useTaboStore((s) => s.activeTab);
  const setActiveTab = useTaboStore((s) => s.setActiveTab);
  const setWidgetGalleryOpen = useTaboStore((s) => s.setWidgetGalleryOpen);
  const setCommandPaletteOpen = useTaboStore((s) => s.setCommandPaletteOpen);
  const setSettingsOpen = useTaboStore((s) => s.setSettingsOpen);

  const dict = t(lang);

  return (
    <aside
      className={`glass glass-pill ${styles.rail}`}
      onPointerMove={handleGlassPointerMove}
      aria-label="Quick navigation rail"
    >
      <button
        type="button"
        className={`${styles.railItem} ${activeTab === 'home' ? styles.railItemActive : ''}`}
        onClick={() => setActiveTab('home')}
        aria-label={dict.railDashboard}
      >
        <LayoutGrid size={18} />
        <span className={styles.tooltip}>{dict.railDashboard}</span>
      </button>

      <button
        type="button"
        className={`${styles.railItem} ${activeTab === 'ai' ? styles.railItemActive : ''}`}
        onClick={() => setActiveTab('ai')}
        aria-label={dict.railAi}
      >
        <Sparkles size={18} className={styles.railAiIcon} />
        <span className={styles.tooltip}>{dict.railAi}</span>
      </button>

      <button
        type="button"
        className={styles.railItem}
        onClick={() => setWidgetGalleryOpen(true)}
        aria-label={dict.railFolders}
      >
        <Folder size={18} />
        <span className={styles.tooltip}>{dict.railFolders}</span>
      </button>

      <button
        type="button"
        className={styles.railItem}
        onClick={() => setCommandPaletteOpen(true)}
        aria-label={dict.railBookmarks}
      >
        <Bookmark size={18} />
        <span className={styles.tooltip}>{dict.railBookmarks}</span>
      </button>

      <button
        type="button"
        className={styles.railItem}
        onClick={() => setSettingsOpen(true)}
        aria-label={dict.railSettings}
      >
        <Settings size={18} />
        <span className={styles.tooltip}>{dict.railSettings}</span>
      </button>
    </aside>
  );
};
