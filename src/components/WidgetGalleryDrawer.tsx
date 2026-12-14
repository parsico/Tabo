import React from 'react';
import { Plus, X } from 'lucide-react';
import { useTaboStore } from '../store/useTaboStore';
import { t } from '../i18n/translations';
import type { WidgetType } from '../types/tabo';

const GALLERY_ITEMS: { type: WidgetType; fa: string; en: string }[] = [
  { type: 'notes', fa: 'یادداشت سریع', en: 'Quick Notes' },
  { type: 'quicklinks', fa: 'لینک‌های سریع', en: 'Quick Links' },
  { type: 'bookmarks', fa: 'نشانک‌ها', en: 'Bookmarks' },
  { type: 'recenttabs', fa: 'تب‌های پربازدید', en: 'Recent Tabs' },
  { type: 'habits', fa: 'ردیاب عادت‌ها', en: 'Habit Tracker' },
  { type: 'worldclock', fa: 'ساعت جهانی', en: 'World Clocks' },
  { type: 'quote', fa: 'جمله الهام‌بخش', en: 'Daily Quote' },
  { type: 'focus', fa: 'تایمر تمرکز', en: 'Focus Pomodoro' },
  { type: 'market', fa: 'بازار و ارز', en: 'Market Ticker' },
  { type: 'weather', fa: 'آب‌وهوا', en: 'Weather' },
  { type: 'calendar', fa: 'تقویم', en: 'Calendar' },
  { type: 'tasks', fa: 'کارهای امروز', en: "Today's Tasks" },
];

export const WidgetGalleryDrawer: React.FC = () => {
  const isOpen = useTaboStore((s) => s.isWidgetGalleryOpen);
  const setOpen = useTaboStore((s) => s.setWidgetGalleryOpen);
  const lang = useTaboStore((s) => s.settings.language);
  const addWidget = useTaboStore((s) => s.addWidget);

  if (!isOpen) return null;
  const dict = t(lang);

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.45)',
        zIndex: 85,
        display: 'flex',
        justifyContent: 'flex-end',
      }}
      onClick={() => setOpen(false)}
    >
      <aside
        className="glass"
        style={{
          width: 'min(360px, 92vw)',
          height: '100%',
          borderRadius: 0,
          borderInlineStart: '1px solid var(--glass-border)',
          padding: 22,
          display: 'flex',
          flexDirection: 'column',
          gap: 16,
          overflowY: 'auto',
        }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label={dict.widgetGallery}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h2 style={{ margin: 0, fontSize: 17 }}>{dict.widgetGallery}</h2>
          <button type="button" onClick={() => setOpen(false)} aria-label={dict.cancel}>
            <X size={18} />
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {GALLERY_ITEMS.map((item) => (
            <button
              key={item.type}
              type="button"
              className="glass glass-interactive"
              style={{
                borderRadius: 18,
                padding: '12px 14px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                fontSize: 13.5,
              }}
              onClick={() => {
                addWidget(item.type);
                setOpen(false);
              }}
            >
              <span>{lang === 'fa' ? item.fa : item.en}</span>
              <Plus size={16} color="var(--accent)" />
            </button>
          ))}
        </div>
      </aside>
    </div>
  );
};
