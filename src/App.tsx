import { applyAppearance } from './utils/appearance';
import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { useTaboStore } from './store/useTaboStore';
import { WallpaperLayer } from './components/WallpaperLayer';
import { TopBar } from './components/TopBar';
import { Clock } from './components/Clock';
import { SearchBar } from './components/SearchBar';
import { Dock } from './components/Dock';
import { WidgetRenderer } from './components/widgets/WidgetRenderer';
import { CommandPalette } from './components/CommandPalette';
import { t } from './i18n/translations';
import styles from './App.module.css';

const SettingsModal = lazy(() => import('./views/SettingsModal'));

const SPRING = { type: 'spring' as const, stiffness: 220, damping: 26 };

export const App: React.FC = () => {
  const activeSpaceId = useTaboStore((s) => s.activeSpaceId);
  const spaces = useTaboStore((s) => s.spaces);
  const settings = useTaboStore((s) => s.settings);
  const isEditMode = useTaboStore((s) => s.isEditMode);
  const setEditMode = useTaboStore((s) => s.setEditMode);
  const isSettingsOpen = useTaboStore((s) => s.isSettingsOpen);
  const setSettingsOpen = useTaboStore((s) => s.setSettingsOpen);
  const isCommandPaletteOpen = useTaboStore((s) => s.isCommandPaletteOpen);
  const setCommandPaletteOpen = useTaboStore((s) => s.setCommandPaletteOpen);
  const reorderWidgets = useTaboStore((s) => s.reorderWidgets);
  const hydrateFromExtensionStorage = useTaboStore((s) => s.hydrateFromExtensionStorage);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const [dragIdx, setDragIdx] = useState<number | null>(null);

  const dict = t(settings.language);
  const activeSpace = spaces.find((s) => s.id === activeSpaceId) || spaces[0];
  const widgets = (activeSpace?.widgets || [])
    .slice()
    .sort((a, b) => a.order - b.order);

  useEffect(() => {
    hydrateFromExtensionStorage();
  }, [hydrateFromExtensionStorage]);

  useEffect(() => {
    const root = document.documentElement;
    root.lang = settings.language;
    root.dir = settings.language === 'fa' ? 'rtl' : 'ltr';

    const resolvedTheme =
      settings.theme === 'auto'
        ? window.matchMedia('(prefers-color-scheme: light)').matches
          ? 'light'
          : 'dark'
        : settings.theme;
    root.setAttribute('data-theme', resolvedTheme);
    root.setAttribute('data-performance', settings.lightweightEffects === false ? 'full' : 'light');

    root.style.setProperty('--accent', settings.accentColor || '#6D4AFF');
    root.style.setProperty('--blur-strength', `${settings.blurStrength}px`);
    root.style.setProperty('--glass-opacity', String(settings.glassOpacity));
    root.style.setProperty('--radius-scale', String(settings.radiusScale));
    root.style.setProperty('--clock-weight', String(settings.clockWeight));
    applyAppearance(root, settings);
  }, [settings]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      const isTyping =
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        (e.target as HTMLElement)?.isContentEditable;

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandPaletteOpen(!isCommandPaletteOpen);
        return;
      }

      if (e.key === 'Escape') {
        setCommandPaletteOpen(false);
        setSettingsOpen(false);
        if (isEditMode) setEditMode(false);
        return;
      }

      if (isTyping) return;

      if (e.key === '/') {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key.toLowerCase() === 'e') {
        e.preventDefault();
        setEditMode(!isEditMode);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    isCommandPaletteOpen,
    isEditMode,
    setCommandPaletteOpen,
    setEditMode,
    setSettingsOpen,
  ]);

  const anyModalOpen = isSettingsOpen || isCommandPaletteOpen;

  return (
    <MotionConfig reducedMotion="user">
      <WallpaperLayer isModalOpen={anyModalOpen} />

      <div className={styles.shell}>
        <TopBar />

        <AnimatePresence mode="wait">
          <motion.main
            key={`home-${activeSpaceId}`}
            className={`${styles.dashboardMain} ${settings.minimalMode ? styles.dashboardMinimal : ''}`}
            initial={{ opacity: 0, scale: 0.988 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.992 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          >
            <section className={styles.heroZone} aria-label="Clock, search, and popular sites">
              <motion.div
                style={{ position: 'relative', zIndex: 1 }}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
              >
                <Clock />
              </motion.div>

              <motion.div
                style={{
                  width: '100%',
                  display: 'flex',
                  justifyContent: 'center',
                  position: 'relative',
                  zIndex: 30,
                }}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ ...SPRING, delay: 0.06 }}
              >
                <SearchBar inputRef={searchInputRef} />
              </motion.div>

              <motion.div
                style={{
                  width: '100%',
                  display: 'flex',
                  justifyContent: 'center',
                  position: 'relative',
                  zIndex: 20,
                }}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ ...SPRING, delay: 0.12 }}
              >
                <Dock />
              </motion.div>
            </section>

            {!settings.minimalMode && (
              <motion.section
                className={styles.bottomZone}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ ...SPRING, delay: 0.18 }}
                aria-label="Market rates, weather, and calendar"
              >
                {widgets.map((w, idx) => (
                  <WidgetRenderer
                    key={w.id}
                    widget={w}
                    index={idx}
                    onDragStart={() => setDragIdx(idx)}
                    onDrop={() => {
                      if (dragIdx !== null && dragIdx !== idx) {
                        reorderWidgets('bottom', dragIdx, idx);
                      }
                      setDragIdx(null);
                    }}
                  />
                ))}
              </motion.section>
            )}
          </motion.main>
        </AnimatePresence>
      </div>

      {isEditMode && (
        <button
          type="button"
          className={`glass glass-pill glass-interactive ${styles.editDoneBanner}`}
          onClick={() => setEditMode(false)}
        >
          <Check size={15} />
          <span>{dict.doneEditing}</span>
        </button>
      )}

      <CommandPalette />

      <Suspense fallback={null}>
        {isSettingsOpen && <SettingsModal />}
      </Suspense>
    </MotionConfig>
  );
};

export default App;
