import { useState } from 'react';
import styles from './Appearance.module.css';

interface Photo {
  url: string;
  thumburl: string;
  descriptionurl: string;
  width: number;
  height: number;
  mime: string;
}
interface CommonsResponse {
  query?: { pages?: { title: string; imageinfo?: Photo[] }[] };
  continue?: Record<string, string>;
}

const params = {
  action: 'query', generator: 'categorymembers',
  gcmtitle: 'Category:Featured pictures of landscapes', gcmtype: 'file', gcmlimit: '12',
  prop: 'imageinfo', iiprop: 'url|size|mime', iiurlwidth: '1280',
  origin: '*', format: 'json', formatversion: '2',
};

export function WallpaperGallery({ fa, current, onSelect }: {
  fa: boolean; current: string; onSelect: (url: string) => void;
}) {
  const [photos, setPhotos] = useState<(Photo & { title: string })[]>([]);
  const [cursor, setCursor] = useState<Record<string, string>>();
  const [status, setStatus] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle');

  async function load() {
    setStatus('loading');
    try {
      const query = new URLSearchParams({ ...params, ...cursor });
      const response = await fetch(`https://commons.wikimedia.org/w/api.php?${query}`, {
        credentials: 'omit', signal: AbortSignal.timeout(12000),
      });
      if (!response.ok) throw new Error('Wallpaper request failed');
      const data: CommonsResponse = await response.json();
      if (!data.query && !data.continue) throw new Error('Wallpaper catalog unavailable');
      const next = (data.query?.pages ?? []).flatMap(({ title, imageinfo }) => {
        const photo = imageinfo?.[0];
        if (!photo?.thumburl || !/^https:\/\/(thumb|upload)\.wikimedia\.org\//.test(photo.thumburl) ||
            photo.width < photo.height || !['image/jpeg', 'image/png', 'image/webp'].includes(photo.mime)) return [];
        return [{ ...photo, title: title.replace(/^File:/, '').replace(/\.[^.]+$/, '') }];
      });
      setPhotos((previous) => [...previous, ...next.filter((p) => !previous.some((old) => old.url === p.url))]);
      setCursor(data.continue);
      setStatus('ready');
    } catch {
      setStatus('error');
    }
  }

  return (
    <section className={styles.gallery} aria-label={fa ? 'گالری آنلاین والپیپر' : 'Online wallpapers'}>
      <button className="glass" type="button" onClick={load} disabled={status === 'loading' || (status === 'ready' && !cursor)}>
        {status === 'loading' ? (fa ? 'در حال دریافت…' : 'Loading…')
          : photos.length ? (fa ? 'عکس‌های بیشتر' : 'More photos')
          : (fa ? 'دریافت والپیپر از ویکی‌مدیا' : 'Browse Wikimedia wallpapers')}
      </button>
      {status === 'error' && <p role="status">{fa ? 'دریافت عکس‌ها ناموفق بود. دوباره امتحان کن.' : 'Could not load photos. Try again.'}</p>}
      {status === 'ready' && !photos.length && <p role="status">{fa ? 'در این صفحه عکس مناسب پیدا نشد.' : 'No matching photos on this page.'}</p>}
      <div className={styles.photos}>
        {photos.map((photo) => (
          <div key={photo.url} className={styles.photo}>
            <button type="button" title={photo.title} aria-label={photo.title}
              aria-pressed={current === photo.thumburl} onClick={() => onSelect(photo.thumburl)}>
              <img src={photo.thumburl} alt="" loading="lazy" referrerPolicy="no-referrer" />
            </button>
            <a href={photo.url} target="_blank" rel="noreferrer">{fa ? 'فایل اصلی' : 'Original'}</a>
            <a href={photo.descriptionurl} target="_blank" rel="noreferrer">{fa ? 'منبع و مجوز' : 'Credits & license'}</a>
          </div>
        ))}
      </div>
    </section>
  );
}
