import React, { useId, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { Calendar as CalIcon, ChevronLeft, ChevronRight, Plus, Trash2, X } from 'lucide-react';
import { useTaboStore } from '../../store/useTaboStore';
import { t } from '../../i18n/translations';
import {
  buildCalendarGrid,
  formatDigits,
  formatHeroDate,
  stepCalendarMonth,
  type CalendarCell,
} from '../../utils/date';
import { occasionEmoji } from '../../utils/occasionEmoji';
import styles from './Widgets.module.css';

type PreviewProps = {
  id: string;
  preview: { cell: CalendarCell; rect: DOMRect };
  lang: Parameters<typeof formatHeroDate>[2];
  calendarSystem: Parameters<typeof formatHeroDate>[1];
  usePersian: boolean;
  events: { id: string; title: string }[];
};

function CalendarPreview({ id, preview: { cell, rect }, lang, calendarSystem, usePersian, events }: PreviewProps) {
  const width = Math.min(248, window.innerWidth - 16);
  const left = Math.max(8, Math.min(rect.left + rect.width / 2 - width / 2, window.innerWidth - width - 8));
  const above = rect.top >= window.innerHeight - rect.bottom;
  const locale = lang === 'fa' ? 'fa-IR' : 'en-US';
  const dateLabels = [calendarSystem === 'jalali' ? 'gregory' : 'persian', 'islamic-civil']
    .map((calendar) => new Intl.DateTimeFormat(locale, {
      calendar, numberingSystem: usePersian ? 'arabext' : 'latn',
      day: 'numeric', month: 'long', year: 'numeric',
    }).format(cell.date));
  return createPortal(
    <div id={id} role="tooltip" dir={lang === 'fa' ? 'rtl' : 'ltr'}
      className={styles.calendarPreview}
      style={{ width, left, maxHeight: (above ? rect.top : window.innerHeight - rect.bottom) - 16,
        ...(above ? { bottom: window.innerHeight - rect.top + 7 } : { top: rect.bottom + 7 }) }}>
      <strong>{formatHeroDate(cell.date, calendarSystem, lang, usePersian)}</strong>
      <div className={styles.calendarPreviewDates} dir="auto">{dateLabels.join(' · ')}</div>
      <ul className={styles.calendarPreviewList}>
        {cell.occasions.map((occasion, index) => (
          <li key={index} data-holiday={occasion.isHoliday}>
            <span aria-hidden="true">{occasionEmoji(occasion)}</span>
            <span>{lang === 'fa' ? occasion.titleFa : occasion.titleEn}</span>
          </li>
        ))}
        {events.map((event) => <li key={event.id}>{event.title}</li>)}
        {!cell.occasions.length && !events.length && (
          <li>{lang === 'fa' ? (cell.isHoliday ? 'تعطیل' : 'بدون مناسبت') :
            (cell.isHoliday ? 'Holiday' : 'No occasions')}</li>
        )}
      </ul>
    </div>, document.body,
  );
}

export const CalendarCard: React.FC = () => {
  const lang = useTaboStore((s) => s.settings.language);
  const usePersian = useTaboStore((s) => s.settings.digitSystem === 'persian');
  const calendarSystem = useTaboStore((s) => s.settings.calendarSystem);
  const updateSettings = useTaboStore((s) => s.updateSettings);
  const calendarEvents = useTaboStore((s) => s.calendarEvents);
  const addCalendarEvent = useTaboStore((s) => s.addCalendarEvent);
  const removeCalendarEvent = useTaboStore((s) => s.removeCalendarEvent);

  const [anchorDate, setAnchorDate] = useState(() => new Date());
  const [selectedCell, setSelectedCell] = useState<CalendarCell | null>(null);
  const [eventInput, setEventInput] = useState('');

  const [preview, setPreview] = useState<{ cell: CalendarCell; rect: DOMRect } | null>(null);
  const previewId = useId();
  const showPreview = (cell: CalendarCell, button: HTMLButtonElement) => {
    setPreview({ cell, rect: button.getBoundingClientRect() });
  };
  const dict = t(lang);

  const { title, cells } = useMemo(
    () => buildCalendarGrid(anchorDate, calendarSystem, lang),
    [anchorDate, calendarSystem, lang]
  );

  const weekdays =
    calendarSystem === 'jalali'
      ? dict.calendarWeekdays
      : ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

  const selectedDayKey = selectedCell?.dateKey ?? null;
  const selectedEvents = selectedDayKey
    ? calendarEvents.filter((ev) => ev.dateKey === selectedDayKey)
    : [];

  const handleAddEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDayKey || !eventInput.trim()) return;
    addCalendarEvent(selectedDayKey, eventInput);
    setEventInput('');
  };

  const selectedDateLabel = selectedCell
    ? formatHeroDate(selectedCell.date, calendarSystem, lang, usePersian)
    : '';

  return (
    <div className={`${styles.widgetCard} ${styles.iosCalendarCard}`}>
      <div className={styles.iosCalendarHeader}>
        <span className={styles.iosCalendarTitle}>
          {selectedCell
            ? selectedDateLabel
            : usePersian
              ? formatDigits(title, true)
              : title}
        </span>

        {selectedCell ? (
          <div className={styles.iosCalendarActions}>
            {selectedCell.isHoliday && (
              <span className={styles.holidayBadge}>
                {lang === 'fa' ? 'تعطیل' : 'Holiday'}
              </span>
            )}
            <button
              type="button"
              className={styles.iosCalendarMiniBtn}
              onClick={() => setSelectedCell(null)}
              aria-label={dict.cancel}
              title={dict.cancel}
            >
              <X size={11} />
            </button>
          </div>
        ) : (
          <div className={styles.iosCalendarActions}>
            <div className={styles.iosCalendarExtraActions}>
              <button
                type="button"
                className={styles.iosCalendarMiniBtn}
                onClick={() => setAnchorDate(new Date())}
                title={lang === 'fa' ? 'امروز' : 'Today'}
                aria-label="Today"
                style={{ width: 'auto', padding: '0 5px', fontSize: 9.5, fontWeight: 600 }}
              >
                {lang === 'fa' ? 'امروز' : 'Today'}
              </button>
              <button
                type="button"
                className={styles.iosCalendarMiniBtn}
                onClick={() =>
                  updateSettings({
                    calendarSystem: calendarSystem === 'jalali' ? 'gregorian' : 'jalali',
                  })
                }
                title={dict.calendarSystem}
                aria-label="Toggle calendar system"
              >
                <CalIcon size={10} />
              </button>
            </div>
            <button
              type="button"
              className={styles.iosCalendarMiniBtn}
              onClick={() => setAnchorDate((d) => stepCalendarMonth(d, -1, calendarSystem))}
              aria-label="Previous month"
            >
              {lang === 'fa' ? <ChevronRight size={11} /> : <ChevronLeft size={11} />}
            </button>
            <button
              type="button"
              className={styles.iosCalendarMiniBtn}
              onClick={() => setAnchorDate((d) => stepCalendarMonth(d, 1, calendarSystem))}
              aria-label="Next month"
            >
              {lang === 'fa' ? <ChevronLeft size={11} /> : <ChevronRight size={11} />}
            </button>
          </div>
        )}
      </div>

      {selectedCell ? (
        <div className={styles.dayDetailBody}>
          <div className={styles.dayOccasionsList}>
            {selectedCell.occasions.map((occ, idx) => (
              <div
                key={`${occ.category}-${idx}`}
                className={`${styles.occasionRow} ${occ.isHoliday ? styles.occasionRowHoliday : ''}`}
              >
                <span aria-hidden="true">{occasionEmoji(occ)}</span>
                <span className={styles.occasionText}>
                  {lang === 'fa' ? occ.titleFa : occ.titleEn}
                </span>
              </div>
            ))}

            {selectedCell.occasions.length === 0 &&
              selectedCell.isHoliday &&
              selectedCell.date.getDay() === 5 &&
              calendarSystem === 'jalali' && (
                <div className={`${styles.occasionRow} ${styles.occasionRowHoliday}`}>
                  <span
                    className={`${styles.occasionDot} ${styles.occasionDotHoliday}`}
                    aria-hidden="true"
                  />
                  <span className={styles.occasionText}>
                    {lang === 'fa' ? 'تعطیل پایان هفته (جمعه)' : 'Weekend Holiday (Friday)'}
                  </span>
                </div>
              )}

            {selectedEvents.map((ev) => (
              <div key={ev.id} className={styles.occasionRow}>
                <span className={styles.occasionDotPersonal} aria-hidden="true" />
                <span className={styles.occasionText}>{ev.title}</span>
                <button
                  type="button"
                  className={styles.occasionDeleteBtn}
                  onClick={() => removeCalendarEvent(ev.id)}
                  aria-label={dict.remove}
                >
                  <Trash2 size={10} />
                </button>
              </div>
            ))}

            {selectedCell.occasions.length === 0 &&
              selectedEvents.length === 0 &&
              !(selectedCell.isHoliday && selectedCell.date.getDay() === 5 && calendarSystem === 'jalali') && (
                <div className={styles.occasionEmpty}>
                  {lang === 'fa' ? 'مناسبتی برای این روز ثبت نشده' : 'No occasions for this day'}
                </div>
              )}
          </div>

          <form onSubmit={handleAddEvent} className={styles.dayAddForm}>
            <input
              className={styles.inlineInput}
              placeholder={dict.addEventPlaceholder}
              value={eventInput}
              onChange={(e) => setEventInput(e.target.value)}
            />
            <button type="submit" className={styles.cardSubtleBtn} aria-label={dict.save}>
              <Plus size={11} />
            </button>
          </form>
        </div>
      ) : (
        <>
          <div className={styles.calendarWeekdays}>
            {weekdays.map((wd) => (
              <span key={wd}>{wd}</span>
            ))}
          </div>

          {preview && <CalendarPreview id={previewId} preview={preview} lang={lang}
            calendarSystem={calendarSystem} usePersian={usePersian}
            events={calendarEvents.filter((event) => event.dateKey === preview.cell.dateKey)}
          />}
          <div className={styles.calendarGrid}>
            {cells.map((cell) => {
              const hasPersonalEvents = calendarEvents.some((ev) => ev.dateKey === cell.dateKey);
              const hasOccasions = cell.occasions.length > 0;
              const isPreviewed = preview?.cell.dateKey === cell.dateKey;

              return (
                <button
                  key={cell.dateKey}
                  type="button"
                  aria-describedby={isPreviewed ? previewId : undefined}
                  onPointerEnter={(e) => {
                    if (e.pointerType !== 'touch') showPreview(cell, e.currentTarget);
                  }}
                  onPointerLeave={() => setPreview(null)}
                  onFocus={(e) => showPreview(cell, e.currentTarget)}
                  onBlur={() => setPreview(null)}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') setPreview(null);
                  }}
                  onClick={() => {
                    setPreview(null);
                    setSelectedCell(cell);
                  }}
                  className={[
                    styles.calendarDay,
                    'tabular-nums',
                    !cell.inCurrentMonth ? styles.calendarDayDim : '',
                    cell.inCurrentMonth && cell.isHoliday ? styles.calendarDayHoliday : '',
                    cell.isToday ? styles.calendarDayToday : '',
                  ].join(' ')}
                >
                  <span>{formatDigits(cell.displayDay, usePersian)}</span>
                  {(hasPersonalEvents || (cell.inCurrentMonth && hasOccasions)) && (
                    <span
                      className={`${styles.eventDot} ${hasPersonalEvents ? styles.eventDotPersonal : ''}`}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};
