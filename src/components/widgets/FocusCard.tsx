import React, { useEffect } from 'react';
import { Minus, Pause, Play, Plus, RotateCcw, Timer } from 'lucide-react';
import { useTaboStore } from '../../store/useTaboStore';
import { t } from '../../i18n/translations';
import { playSoftChime } from '../../utils/sound';
import styles from './Widgets.module.css';

export const FocusCard: React.FC = () => {
  const lang = useTaboStore((s) => s.settings.language);
  const focus = useTaboStore((s) => s.focus);
  const adjustFocusMinutes = useTaboStore((s) => s.adjustFocusMinutes);
  const toggleFocusRunning = useTaboStore((s) => s.toggleFocusRunning);
  const resetFocusTimer = useTaboStore((s) => s.resetFocusTimer);
  const setFocusMode = useTaboStore((s) => s.setFocusMode);
  const tickFocus = useTaboStore((s) => s.tickFocus);

  const dict = t(lang);
  const phaseLabel =
    focus.mode === 'focus'
      ? dict.focus
      : focus.mode === 'shortBreak'
        ? dict.shortBreak
        : dict.longBreak;

  useEffect(() => {
    if (!focus.isRunning) return;
    const id = window.setInterval(() => {
      const finished = tickFocus();
      if (finished) {
        playSoftChime();
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [focus.isRunning, tickFocus]);

  const mins = Math.floor(focus.remainingSeconds / 60);
  const secs = focus.remainingSeconds % 60;
  const formatted = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  const cycleMode = () => {
    const next =
      focus.mode === 'focus'
        ? 'shortBreak'
        : focus.mode === 'shortBreak'
          ? 'longBreak'
          : 'focus';
    setFocusMode(next);
  };

  return (
    <div className={`${styles.widgetCard} ${styles.focusCard}`}>
      <div className={styles.cardHeader}>
        <button
          type="button"
          className={styles.cardTitle}
          onClick={cycleMode}
          title={phaseLabel}
        >
          <span>{phaseLabel}</span>
        </button>

        <div style={{ display: 'flex', gap: 6 }}>
          {focus.remainingSeconds !== focus.durationMinutes * 60 && (
            <button
              type="button"
              className={styles.cardSubtleBtn}
              onClick={resetFocusTimer}
              title={dict.reset}
              aria-label={dict.reset}
            >
              <RotateCcw size={13} />
            </button>
          )}
          <button
            type="button"
            className={styles.cardSubtleBtn}
            onClick={cycleMode}
            title={phaseLabel}
            aria-label={phaseLabel}
          >
            <Timer size={14} />
          </button>
        </div>
      </div>

      <div
        className={`${styles.focusDisplay} tabular-nums`}
        role="timer"
        aria-live="polite"
        aria-label={`${phaseLabel} ${formatted}`}
      >
        {formatted}
      </div>

      <div className={styles.focusControls}>
        <button
          type="button"
          className={styles.focusStepBtn}
          onClick={() => adjustFocusMinutes(-5)}
          disabled={focus.isRunning}
          aria-label="Decrease 5 minutes"
        >
          <Minus size={16} />
        </button>

        <button
          type="button"
          className={styles.focusPlayBtn}
          onClick={() => toggleFocusRunning(phaseLabel)}
          aria-label={focus.isRunning ? 'Pause timer' : 'Start timer'}
        >
          {focus.isRunning ? <Pause size={18} /> : <Play size={18} style={{ marginInlineStart: 2 }} />}
        </button>

        <button
          type="button"
          className={styles.focusStepBtn}
          onClick={() => adjustFocusMinutes(5)}
          disabled={focus.isRunning}
          aria-label="Increase 5 minutes"
        >
          <Plus size={16} />
        </button>
      </div>
    </div>
  );
};
