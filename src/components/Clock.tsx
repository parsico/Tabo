import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useTaboStore } from '../store/useTaboStore';
import { formatHeroDate } from '../utils/date';
import styles from './Clock.module.css';

interface RollingDigitProps {
  char: string;
  reduced: boolean;
}

const RollingDigit: React.FC<RollingDigitProps> = ({ char, reduced }) => {
  if (reduced) {
    return (
      <span className={styles.digitSlot}>
        <span className={styles.glassDigit}>{char}</span>
      </span>
    );
  }
  return (
    <span className={styles.digitSlot}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={char}
          className={styles.glassDigit}
          initial={{ y: 18, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -18, opacity: 0 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        >
          {char}
        </motion.span>
      </AnimatePresence>
    </span>
  );
};

interface ClockProps {
  parallax?: { x: number; y: number };
}

export const Clock: React.FC<ClockProps> = ({ parallax = { x: 0, y: 0 } }) => {
  const [now, setNow] = useState(() => new Date());
  const settings = useTaboStore((s) => s.settings);
  const reduced = Boolean(useReducedMotion());

  useEffect(() => {
    const period = settings.showSeconds ? 1000 : 60000;
    let timer: number;
    const tick = () => {
      window.clearTimeout(timer);
      if (document.hidden) return;
      const current = new Date();
      setNow(current);
      timer = window.setTimeout(tick, period - current.getTime() % period);
    };
    tick();
    document.addEventListener('visibilitychange', tick);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', tick);
    };
  }, [settings.showSeconds]);

  const rawHours = now.getHours();
  const displayHours = settings.hour12 ? rawHours % 12 || 12 : rawHours;
  const ampm = rawHours >= 12 ? 'PM' : 'AM';

  const hh = String(displayHours).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const ss = String(now.getSeconds()).padStart(2, '0');

  const dateText = formatHeroDate(
    now,
    settings.calendarSystem,
    settings.language,
    settings.digitSystem === 'persian'
  );

  const digitsH = hh.split('');
  const digitsM = mm.split('');
  const digitsS = ss.split('');

  return (
    <div
      className={styles.heroClock}
      style={{
        transform: `translate3d(${(parallax.x * 4).toFixed(2)}px, ${(parallax.y * 4).toFixed(2)}px, 0)`,
      }}
    >
      <div className={styles.dateLine}>{dateText}</div>

      <div className={styles.clockShadowWrap}>
        <div
          className={styles.clockRow}
          style={{ fontWeight: settings.clockWeight }}
          aria-label={`${hh}:${mm}`}
        >
        <RollingDigit char={digitsH[0]} reduced={reduced} />
        <RollingDigit char={digitsH[1]} reduced={reduced} />

        <span className={styles.colonWrap} aria-hidden="true">
          <span className={styles.colonDot} />
          <span className={styles.colonDot} />
        </span>

        <RollingDigit char={digitsM[0]} reduced={reduced} />
        <RollingDigit char={digitsM[1]} reduced={reduced} />

        {settings.showSeconds && (
          <span className={styles.secondsCluster}>
            <RollingDigit char={digitsS[0]} reduced={reduced} />
            <RollingDigit char={digitsS[1]} reduced={reduced} />
          </span>
        )}

        {settings.hour12 && <span className={styles.ampmBadge}>{ampm}</span>}
        </div>
      </div>
    </div>
  );
};
