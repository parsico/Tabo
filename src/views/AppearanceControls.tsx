import { useTaboStore } from '../store/useTaboStore';
import styles from './Appearance.module.css';

export function AppearanceControls() {
  const s = useTaboStore((state) => state.settings);
  const update = useTaboStore((state) => state.updateSettings);
  const tr = (fa: string, en: string) => s.language === 'fa' ? fa : en;
  const selects = [
    ['uiFont', tr('فونت رابط', 'Interface font'), 'peyda', { peyda: 'Peyda', vazir: 'Vazirmatn', inter: 'Inter', system: tr('سیستم', 'System') }],
    ['clockFont', tr('فونت ساعت', 'Clock font'), 'rounded', { rounded: 'Apple Rounded', nunito: 'Nunito', inter: 'Inter', vazir: 'Vazirmatn' }],
    ['wallpaperPosition', tr('تراز تصویر زمینه', 'Wallpaper alignment'), 'center', { center: tr('وسط', 'Center'), top: tr('بالا', 'Top'), bottom: tr('پایین', 'Bottom') }],
  ] as const;
  const ranges = [
    ['clockScale', tr('اندازهٔ ساعت', 'Clock size'), .75, 1.25, .05, 1],
    ['dashboardWidth', tr('عرض داشبورد', 'Dashboard width'), 520, 860, 2, 572],
    ['widgetGap', tr('فاصلهٔ کارت‌ها', 'Card spacing'), 6, 28, 1, 14],
  ] as const;
  return <section className={styles.controls} aria-label={tr('طراحی دقیق', 'Fine appearance controls')}>
    {selects.map(([key, label, initial, options]) => <label key={key}>{label}
      <select value={s[key] ?? initial} onChange={(e) => update({ [key]: e.target.value })}>
        {Object.entries(options).map(([value, name]) => <option key={value} value={value}>{name}</option>)}
      </select>
    </label>)}
    <label>
      <input type="checkbox" checked={s.lightweightEffects !== false}
        onChange={(e) => update({ lightweightEffects: e.target.checked })} />
      {tr('حالت سبک (کاهش تاری و افکت‌ها)', 'Low-power mode (disable blur and continuous motion)')}
    </label>
    <label>
      <input type="checkbox" checked={s.wallpaperMotion === true}
        onChange={(e) => update({ wallpaperMotion: e.target.checked })} />
      {tr('حرکت تصویر پس‌زمینه با ماوس (پیش‌فرض خاموش)', 'Wallpaper parallax (off by default; can be fully disabled)')}
    </label>
    {ranges.map(([key, label, min, max, step, initial]) => {
      const value = s[key] ?? initial;
      return <label key={key}>{label}
        <output dir="ltr">{key === 'clockScale' ? `${Math.round(value * 100)}%` : `${value}px`}</output>
        <input type="range" min={min} max={max} step={step} value={value}
          onChange={(e) => update({ [key]: e.target.valueAsNumber })} />
      </label>;
    })}
  </section>;
}
