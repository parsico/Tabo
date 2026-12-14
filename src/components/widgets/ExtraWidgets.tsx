import React, { useEffect, useState } from 'react';
import { Check, ExternalLink, Plus } from 'lucide-react';
import { useTaboStore } from '../../store/useTaboStore';
import { t } from '../../i18n/translations';
import { formatDigits, getGregorianDateKey } from '../../utils/date';
import { getOptionalExtensionBookmarks, getOptionalTopSites } from '../../utils/storage';
import styles from './Widgets.module.css';

export const NotesWidget: React.FC = () => {
  const lang = useTaboStore((s) => s.settings.language);
  const notesText = useTaboStore((s) => s.notesText);
  const setNotesText = useTaboStore((s) => s.setNotesText);
  const dict = t(lang);

  return (
    <div className={styles.widgetCard}>
      <div className={styles.cardHeader}>
        <span className={styles.cardTitle}>{dict.notesTitle}</span>
      </div>
      <textarea
        value={notesText}
        onChange={(e) => setNotesText(e.target.value)}
        placeholder={dict.notesPlaceholder}
        style={{
          marginTop: 8,
          flex: 1,
          width: '100%',
          minHeight: 110,
          resize: 'none',
          background: 'rgba(255,255,255,0.04)',
          border: '1px solid var(--glass-border)',
          borderRadius: 12,
          padding: 10,
          fontSize: 12.5,
          color: 'var(--text-1)',
        }}
      />
    </div>
  );
};

export const QuickLinksWidget: React.FC = () => {
  const lang = useTaboStore((s) => s.settings.language);
  const spaces = useTaboStore((s) => s.spaces);
  const activeSpaceId = useTaboStore((s) => s.activeSpaceId);
  const dict = t(lang);
  const activeSpace = spaces.find((s) => s.id === activeSpaceId) || spaces[0];

  return (
    <div className={styles.widgetCard}>
      <div className={styles.cardHeader}>
        <span className={styles.cardTitle}>{dict.quickLinksTitle}</span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 10 }}>
        {(activeSpace?.shortcuts || []).slice(0, 6).map((sc) => (
          <a
            key={sc.id}
            href={sc.url}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '7px 10px',
              borderRadius: 12,
              background: 'rgba(255,255,255,0.06)',
              border: '1px solid var(--glass-border)',
              fontSize: 12,
            }}
          >
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{sc.title}</span>
            <ExternalLink size={11} color="var(--text-3)" />
          </a>
        ))}
      </div>
    </div>
  );
};

export const BookmarksWidget: React.FC = () => {
  const lang = useTaboStore((s) => s.settings.language);
  const dict = t(lang);
  const [items, setItems] = useState<{ title: string; url: string }[]>([]);

  useEffect(() => {
    getOptionalExtensionBookmarks().then(setItems);
  }, []);

  return (
    <div className={styles.widgetCard}>
      <div className={styles.cardHeader}>
        <span className={styles.cardTitle}>{dict.bookmarksTitle}</span>
      </div>
      <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 125, overflowY: 'auto' }}>
        {items.length === 0 ? (
          <span style={{ fontSize: 12, color: 'var(--text-2)' }}>{dict.grantPermission}</span>
        ) : (
          items.slice(0, 6).map((b, i) => (
            <a key={i} href={b.url} style={{ fontSize: 12.5, color: 'var(--text-1)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              • {b.title}
            </a>
          ))
        )}
      </div>
    </div>
  );
};

export const RecentTabsWidget: React.FC = () => {
  const lang = useTaboStore((s) => s.settings.language);
  const dict = t(lang);
  const [sites, setSites] = useState<{ title: string; url: string }[]>([]);

  useEffect(() => {
    getOptionalTopSites().then(setSites);
  }, []);

  return (
    <div className={styles.widgetCard}>
      <div className={styles.cardHeader}>
        <span className={styles.cardTitle}>{dict.recentTabsTitle}</span>
      </div>
      <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 125, overflowY: 'auto' }}>
        {sites.length === 0 ? (
          <span style={{ fontSize: 12, color: 'var(--text-2)' }}>{dict.grantPermission}</span>
        ) : (
          sites.slice(0, 6).map((s, i) => (
            <a key={i} href={s.url} style={{ fontSize: 12.5, color: 'var(--text-1)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              • {s.title}
            </a>
          ))
        )}
      </div>
    </div>
  );
};

export const HabitsWidget: React.FC = () => {
  const lang = useTaboStore((s) => s.settings.language);
  const habits = useTaboStore((s) => s.habits);
  const toggleHabitToday = useTaboStore((s) => s.toggleHabitToday);
  const addHabit = useTaboStore((s) => s.addHabit);
  const [adding, setAdding] = useState(false);
  const [title, setTitle] = useState('');
  const dict = t(lang);
  const today = getGregorianDateKey(new Date());

  return (
    <div className={styles.widgetCard}>
      <div className={styles.cardHeader}>
        <span className={styles.cardTitle}>{dict.habitsTitle}</span>
        <button type="button" className={styles.cardSubtleBtn} onClick={() => setAdding((v) => !v)} aria-label={dict.save}>
          <Plus size={13} />
        </button>
      </div>
      {adding && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!title.trim()) return;
            addHabit(title);
            setTitle('');
            setAdding(false);
          }}
          style={{ marginTop: 8 }}
        >
          <input className={styles.inlineInput} value={title} onChange={(e) => setTitle(e.target.value)} placeholder={dict.title} autoFocus />
        </form>
      )}
      <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 8 }}>
        {habits.map((h) => {
          const done = h.completedDays.includes(today);
          return (
            <button
              key={h.id}
              type="button"
              onClick={() => toggleHabitToday(h.id)}
              style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, textAlign: 'start' }}
            >
              <span className={`${styles.taskCheck} ${done ? styles.taskCheckDone : ''}`}>
                {done && <Check size={11} color="#fff" />}
              </span>
              <span style={{ opacity: done ? 0.6 : 1 }}>{h.title}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export const WorldClockWidget: React.FC = () => {
  const lang = useTaboStore((s) => s.settings.language);
  const usePersian = useTaboStore((s) => s.settings.digitSystem === 'persian');
  const worldClocks = useTaboStore((s) => s.worldClocks);
  const [now, setNow] = useState(() => new Date());
  const dict = t(lang);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 10000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className={styles.widgetCard}>
      <div className={styles.cardHeader}>
        <span className={styles.cardTitle}>{dict.worldClockTitle}</span>
      </div>
      <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 10 }}>
        {worldClocks.map((c) => {
          const str = new Intl.DateTimeFormat(lang === 'fa' ? 'fa-IR' : 'en-US', {
            timeZone: c.timeZone,
            hour: '2-digit',
            minute: '2-digit',
            hour12: false,
          }).format(now);
          return (
            <div key={c.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
              <span>{lang === 'fa' ? c.labelFa : c.labelEn}</span>
              <span className="tabular-nums" style={{ fontWeight: 600 }}>{formatDigits(str, usePersian)}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const QUOTES = [
  { fa: 'سادگی، نهایتِ ظرافت است.', en: 'Simplicity is the ultimate sophistication.', author: 'Leonardo da Vinci' },
  { fa: 'کارهای بزرگ با گام‌های کوچک و پیوسته ساخته می‌شوند.', en: 'Great things are done by a series of small things brought together.', author: 'Vincent van Gogh' },
  { fa: 'تمرکز یعنی نه گفتن به صدها ایده خوب دیگر.', en: 'Focus is about saying no to a hundred other good ideas.', author: 'Steve Jobs' },
];

export const QuoteWidget: React.FC = () => {
  const lang = useTaboStore((s) => s.settings.language);
  const dict = t(lang);
  const dayIdx = new Date().getDate() % QUOTES.length;
  const q = QUOTES[dayIdx];

  return (
    <div className={styles.widgetCard}>
      <div className={styles.cardHeader}>
        <span className={styles.cardTitle}>{dict.quoteTitle}</span>
      </div>
      <p style={{ margin: '10px 0 4px', fontSize: 13.5, lineHeight: 1.6, color: 'var(--text-1)' }}>
        «{lang === 'fa' ? q.fa : q.en}»
      </p>
      <span style={{ fontSize: 11.5, color: 'var(--text-3)' }}>— {q.author}</span>
    </div>
  );
};
