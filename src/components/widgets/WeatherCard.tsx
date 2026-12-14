import React, { useEffect, useRef, useState } from 'react';
import { LocateFixed, MapPin, Search, X } from 'lucide-react';
import { useTaboStore } from '../../store/useTaboStore';
import { t } from '../../i18n/translations';
import { formatDigits } from '../../utils/date';
import styles from './Widgets.module.css';

interface ForecastDay {
  date: string;
  minC: number;
  maxC: number;
  code: number;
}

interface WeatherData {
  forecast: ForecastDay[];
  tempC: number;
  minC: number;
  maxC: number;
  code: number;
  fetchedAt: number;
}

const WEATHER_CACHE_KEY = 'tabo_weather_cache_v3';
const THIRTY_MINS = 30 * 60 * 1000;

function weatherLabel(code: number, lang: 'fa' | 'en'): string {
  if (code === 0) return lang === 'fa' ? 'آفتابی' : 'Clear';
  if (code <= 2) return lang === 'fa' ? 'نیمه ابری' : 'Partly Cloudy';
  if (code === 3) return lang === 'fa' ? 'اکثراً ابری' : 'Mostly Cloudy';
  if (code <= 48) return lang === 'fa' ? 'مه‌آلود' : 'Foggy';
  if (code <= 67) return lang === 'fa' ? 'بارانی' : 'Rainy';
  if (code <= 77) return lang === 'fa' ? 'برفی' : 'Snowy';
  return lang === 'fa' ? 'رعدوبرق' : 'Stormy';
}

const WeatherIosSymbol: React.FC<{ code: number; size?: number }> = ({ code, size = 22 }) => {
  if (code === 0) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="5" fill="#FFFFFF" />
        <g stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round">
          <line x1="12" y1="2.2" x2="12" y2="4.4" />
          <line x1="12" y1="19.6" x2="12" y2="21.8" />
          <line x1="2.2" y1="12" x2="4.4" y2="12" />
          <line x1="19.6" y1="12" x2="21.8" y2="12" />
          <line x1="5.1" y1="5.1" x2="6.6" y2="6.6" />
          <line x1="17.4" y1="17.4" x2="18.9" y2="18.9" />
          <line x1="18.9" y1="5.1" x2="17.4" y2="6.6" />
          <line x1="6.6" y1="17.4" x2="5.1" y2="18.9" />
        </g>
      </svg>
    );
  }

  if (code <= 2) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="15.5" cy="8.5" r="3.4" fill="rgba(255,255,255,0.88)" />
        <path
          d="M6.2 19h11.3a3.6 3.6 0 0 0 .5-7.16 5.2 5.2 0 0 0-9.95-1.14A4.1 4.1 0 0 0 6.2 19Z"
          fill="#FFFFFF"
        />
      </svg>
    );
  }

  if (code > 48 && code <= 67) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M6.2 15.6h11.3a3.5 3.5 0 0 0 .5-6.96A5 5 0 0 0 8.4 7.5a4 4 0 0 0-2.2 8.1Z"
          fill="#FFFFFF"
        />
        <g stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" strokeOpacity="0.9">
          <line x1="8.5" y1="18" x2="7.7" y2="20.6" />
          <line x1="12.4" y1="18" x2="11.6" y2="20.6" />
          <line x1="16.3" y1="18" x2="15.5" y2="20.6" />
        </g>
      </svg>
    );
  }

  // Solid crisp iOS white cloud (Mostly Cloudy / Overcast / Fog)
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M6 18.2h11.8a3.8 3.8 0 0 0 .52-7.56 5.45 5.45 0 0 0-10.42-1.2A4.3 4.3 0 0 0 6 18.2Z"
        fill="#FFFFFF"
      />
    </svg>
  );
};

export const WeatherCard: React.FC = () => {
  const lang = useTaboStore((s) => s.settings.language);
  const usePersian = useTaboStore((s) => s.settings.digitSystem === 'persian');
  const unit = useTaboStore((s) => s.settings.weatherUnit);
  const loc = useTaboStore((s) => s.settings.weatherLocation);
  const updateSettings = useTaboStore((s) => s.updateSettings);

  const [data, setData] = useState<WeatherData>(() => ({
    forecast: [],
    tempC: 4,
    minC: 4,
    maxC: 12,
    code: 3,
    fetchedAt: 1,
  }));
  const [searching, setSearching] = useState(false);
  const [cityInput, setCityInput] = useState('');

  const dict = t(lang);
  const forecastDialog = useRef<HTMLDialogElement>(null);
  const forecastTitle = lang === 'fa' ? 'پیش‌بینی روزهای آینده' : 'Upcoming forecast';
  const forecastDate = new Intl.DateTimeFormat(lang === 'fa' ? 'fa-IR' : 'en', {
    weekday: 'long', month: 'short', day: 'numeric', timeZone: 'UTC',
    numberingSystem: usePersian ? 'arabext' : 'latn',
  });

  const loadWeather = async (lat: number, lon: number, force = false) => {
    try {
      const cacheKey = `${WEATHER_CACHE_KEY}_${lat.toFixed(2)}_${lon.toFixed(2)}`;
      const cachedRaw = window.localStorage.getItem(cacheKey);
      if (!force && cachedRaw) {
        const cached = JSON.parse(cachedRaw) as WeatherData;
        if (Date.now() - cached.fetchedAt < THIRTY_MINS) {
          setData(cached);
          return;
        }
      }
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=7`;
      const res = await fetch(url);
      if (!res.ok) throw new Error('Weather error');
      const json = await res.json();
      const daily = json.daily;
      const next: WeatherData = {
        forecast: daily.time.slice(1).map((date: string, index: number) => ({
          date,
          minC: Math.round(daily.temperature_2m_min[index + 1]),
          maxC: Math.round(daily.temperature_2m_max[index + 1]),
          code: daily.weather_code[index + 1],
        })),
        tempC: Math.round(json.current.temperature_2m),
        minC: Math.round(json.daily.temperature_2m_min[0]),
        maxC: Math.round(json.daily.temperature_2m_max[0]),
        code: json.current.weather_code,
        fetchedAt: Date.now(),
      };
      setData(next);
      window.localStorage.setItem(cacheKey, JSON.stringify(next));
    } catch {
      // Keep cached/default display cleanly when offline
    }
  };

  useEffect(() => {
    loadWeather(loc.latitude, loc.longitude, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loc.latitude, loc.longitude, lang]);

  const toDisplayTemp = (c: number) => (unit === 'F' ? Math.round((c * 9) / 5 + 32) : c);

  const handleSearchCity = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = cityInput.trim();
    if (!q) return;
    try {
      const res = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=1&language=${lang}`
      );
      const json = await res.json();
      const first = json?.results?.[0];
      if (first) {
        updateSettings({
          weatherLocation: {
            name: first.name,
            latitude: first.latitude,
            longitude: first.longitude,
          },
        });
        setSearching(false);
        setCityInput('');
      }
    } catch {
      // Ignore network failure
    }
  };

  const handleGeolocate = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition((pos) => {
      updateSettings({
        weatherLocation: {
          name: lang === 'fa' ? 'موقعیت من' : 'My Location',
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
        },
      });
      setSearching(false);
    });
  };

  const highTemp = formatDigits(toDisplayTemp(data.maxC), usePersian);
  const lowTemp = formatDigits(toDisplayTemp(data.minC), usePersian);

  return (
    <div className={`${styles.widgetCard} ${styles.iosWeatherCard}`} onClick={(event) => {
      if (!(event.target as Element).closest('button, form, dialog')) forecastDialog.current?.showModal();
    }}>
      <div className={styles.iosWeatherTop}>
        <div className={styles.iosWeatherHeader}>
          <button
            type="button"
            className={styles.iosWeatherCityBtn}
            onClick={() => setSearching((v) => !v)}
            title={dict.searchCity}
          >
            <span>{loc.name}</span>
          </button>

          <div className={styles.iosWeatherActions}>
            <button
              type="button"
              className={styles.iosMicroBtn}
              onClick={() => setSearching((v) => !v)}
              aria-label={dict.searchCity}
              title={dict.searchCity}
            >
              {searching ? <X size={11} /> : <MapPin size={11} />}
            </button>
            <button
              type="button"
              className={styles.iosMicroBtn}
              onClick={() => updateSettings({ weatherUnit: unit === 'C' ? 'F' : 'C' })}
              aria-label="Toggle Celsius/Fahrenheit"
              dir="ltr"
            >
              °{unit}
            </button>
          </div>
        </div>

        <button type="button" className={`${styles.iosWeatherTemp} ${styles.forecastTrigger} tabular-nums`}
          dir="ltr" aria-label={forecastTitle} aria-haspopup="dialog"
          onClick={() => forecastDialog.current?.showModal()}>
          <span>{formatDigits(toDisplayTemp(data.tempC), usePersian)}</span>
          <span className={styles.iosDegMark} aria-hidden="true">°</span>
        </button>
      </div>

      {searching ? (
        <form onSubmit={handleSearchCity} className={styles.iosWeatherSearch}>
          <input
            className={styles.inlineInput}
            placeholder={dict.searchCity}
            value={cityInput}
            onChange={(e) => setCityInput(e.target.value)}
            autoFocus
          />
          <button type="submit" className={styles.cardSubtleBtn} aria-label={dict.searchCity}>
            <Search size={12} />
          </button>
          <button
            type="button"
            className={styles.cardSubtleBtn}
            onClick={handleGeolocate}
            title={dict.useLocation}
            aria-label={dict.useLocation}
          >
            <LocateFixed size={12} />
          </button>
        </form>
      ) : (
        <div className={styles.iosWeatherBottom}>
          <span className={styles.iosWeatherIconWrap}>
            <WeatherIosSymbol code={data.code} size={20} />
          </span>
          <span className={styles.iosWeatherCond}>{weatherLabel(data.code, lang)}</span>
          <span className={`${styles.iosWeatherHiLo} tabular-nums`}>
            {lang === 'fa' ? (
              <>
                <span>بیشینه </span>
                <span dir="ltr" className={styles.iosLtrIsolate}>
                  {highTemp}
                  <sup className={styles.iosDegInline}>°</sup>
                </span>
                <span> · کمینه </span>
                <span dir="ltr" className={styles.iosLtrIsolate}>
                  {lowTemp}
                  <sup className={styles.iosDegInline}>°</sup>
                </span>
              </>
            ) : (
              <span dir="ltr" className={styles.iosLtrIsolate}>
                H:{highTemp}<sup className={styles.iosDegInline}>°</sup> L:{lowTemp}<sup className={styles.iosDegInline}>°</sup>
              </span>
            )}
          </span>
        </div>
      )}
      <dialog ref={forecastDialog} className={styles.forecastDialog} aria-label={forecastTitle}>
        <header>
          <strong>{forecastTitle} · {loc.name}</strong>
          <form method="dialog">
            <button className={styles.cardSubtleBtn} aria-label={lang === 'fa' ? 'بستن' : 'Close'}><X size={18} /></button>
          </form>
        </header>
        {data.forecast.length ? (
          <ul>{data.forecast.map((day) => (
            <li key={day.date}>
              <time dateTime={day.date}>{forecastDate.format(new Date(day.date))}</time>
              <span><WeatherIosSymbol code={day.code} size={18} />{weatherLabel(day.code, lang)}</span>
              <bdi>{formatDigits(toDisplayTemp(day.minC), usePersian)}° / {formatDigits(toDisplayTemp(day.maxC), usePersian)}°{unit}</bdi>
            </li>
          ))}</ul>
        ) : <p>{lang === 'fa' ? 'پیش‌بینی فعلاً در دسترس نیست.' : 'Forecast is currently unavailable.'}</p>}
      </dialog>
    </div>
  );
};
