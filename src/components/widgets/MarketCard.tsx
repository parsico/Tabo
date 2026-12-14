import React, { useEffect, useMemo, useState } from 'react';
import { Plus, RefreshCw, Trash2, X } from 'lucide-react';
import { useTaboStore } from '../../store/useTaboStore';
import { MARKET_PRESET_CATALOG } from '../../store/defaults';
import { t } from '../../i18n/translations';
import { formatDigits, formatNumber, getGregorianDateKey } from '../../utils/date';
import { MarketSymbolIcon } from './MarketIcons';
import styles from './Widgets.module.css';

const MARKET_CACHE_KEY = 'tabo_market_cache_v4';
const SARFE_PREV_KEY = 'tabo_sarfe_daily_baseline_v1';
const FIVE_MINS = 5 * 60 * 1000;
const NOBITEX_URL = 'https://apiv2.nobitex.ir/market/stats';
const SARFE_URL = 'https://sarfe.erfjab.com/api/prices';

async function fetchSarfePrices(): Promise<Record<string, unknown> | null> {
  const isLocalHttp =
    typeof window !== 'undefined' &&
    window.location.protocol.startsWith('http') &&
    (window.location.hostname === '127.0.0.1' || window.location.hostname === 'localhost');

  const urls = isLocalHttp ? ['/api/sarfe', SARFE_URL] : [SARFE_URL];
  for (const url of urls) {
    try {
      const res = await fetch(url);
      if (res.ok) {
        return (await res.json()) as Record<string, unknown>;
      }
    } catch {
      // Try next candidate
    }
  }
  return null;
}

async function fetchNobitexStats(): Promise<
  Record<string, { latest?: string; dayOpen?: string; dayChange?: string }> | null
> {
  try {
    const res = await fetch(NOBITEX_URL);
    if (!res.ok) return null;
    const json = (await res.json()) as {
      stats?: Record<string, { latest?: string; dayOpen?: string; dayChange?: string }>;
    };
    return json?.stats || null;
  } catch {
    return null;
  }
}

function formatIosMarketPrice(
  price: number,
  usePersian: boolean,
  prefix?: string,
  decimals = 0
): { text: string; suffix?: string } {
  if (!price || price <= 0) return { text: '—' };
  if (price >= 1_000_000 && !prefix) {
    const millions = (price / 1_000_000).toFixed(3);
    const localized = usePersian ? formatDigits(millions.replace('.', '٫'), true) : millions;
    return { text: localized, suffix: 'M' };
  }
  return { text: `${prefix || ''}${formatNumber(price, usePersian, decimals)}` };
}

function shortFaLabel(labelFa: string): string {
  if (labelFa === 'دلار آمریکا') return 'دلار';
  if (labelFa === 'طلا ۱۸ عیار') return 'طلا ۱۸';
  if (labelFa === 'پوند انگلیس') return 'پوند';
  if (labelFa === 'درهم امارات') return 'درهم';
  if (labelFa === 'لیر ترکیه') return 'لیر';
  if (labelFa === 'دلار کانادا') return 'دلار کانادا';
  if (labelFa === 'فرانک سوئیس') return 'فرانک';
  if (labelFa === 'انس جهانی طلا') return 'انس طلا';
  return labelFa;
}

export const MarketCard: React.FC = () => {
  const lang = useTaboStore((s) => s.settings.language);
  const usePersian = useTaboStore((s) => s.settings.digitSystem === 'persian');
  const marketSource = useTaboStore((s) => s.settings.marketSource);
  const marketSymbols = useTaboStore((s) => s.marketSymbols);
  const updateMarketPrices = useTaboStore((s) => s.updateMarketPrices);
  const addMarketSymbol = useTaboStore((s) => s.addMarketSymbol);
  const removeMarketSymbol = useTaboStore((s) => s.removeMarketSymbol);

  const [loading, setLoading] = useState(false);
  const [offline, setOffline] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<number | null>(null);
  const [filterMode, setFilterMode] = useState<'all' | 'fx' | 'crypto'>('all');
  const [showAdd, setShowAdd] = useState(false);
  const [newLabel, setNewLabel] = useState('');
  const [newPrice, setNewPrice] = useState('');

  const dict = t(lang);

  const fetchMarkets = async (force = false) => {
    if (marketSource === 'static') return;
    try {
      const todayKey = getGregorianDateKey(new Date());
      const cachedRaw = window.localStorage.getItem(MARKET_CACHE_KEY);
      const hasZeroPrices = useTaboStore.getState().marketSymbols.some(
        (m) => m.source !== 'custom' && m.price === 0
      );
      if (!force && !hasZeroPrices && cachedRaw) {
        const cached = JSON.parse(cachedRaw) as {
          ts: number;
          data: Record<string, { price: number; changePct: number | null; changeAmount?: number | null }>;
        };
        if (Date.now() - cached.ts < FIVE_MINS && getGregorianDateKey(new Date(cached.ts)) === todayKey) {
          updateMarketPrices(cached.data);
          setLastUpdated(cached.ts);
          return;
        }
      }

      setLoading(true);
      setOffline(false);

      const [sarfeData, nobitexStats] = await Promise.all([
        fetchSarfePrices(),
        fetchNobitexStats(),
      ]);

      if (!sarfeData && !nobitexStats) {
        setOffline(true);
        return;
      }

      let prevSarfe: Record<string, number> = {};
      try {
        const prevRaw = window.localStorage.getItem(SARFE_PREV_KEY);
        if (prevRaw) {
          const parsedPrev = JSON.parse(prevRaw) as { date?: string; prices?: Record<string, number> } | null;
          if (parsedPrev?.date === todayKey && parsedPrev.prices) {
            prevSarfe = parsedPrev.prices;
          }
        }
      } catch {
        // Ignore parse error
      }
      const nextSarfeSnapshot: Record<string, number> = { ...prevSarfe };

      const updates: Record<
        string,
        { price: number; changePct: number | null; changeAmount?: number | null }
      > = {};
      const allTargets = [...marketSymbols];
      for (const preset of MARKET_PRESET_CATALOG) {
        if (!allTargets.some((m) => m.id === preset.id)) {
          allTargets.push({ ...preset, price: 0, changePct: null, changeAmount: null });
        }
      }

      for (const sym of allTargets) {
        if (sym.source === 'sarfe' && sym.sarfeKey && sarfeData) {
          const rawVal = sarfeData[sym.sarfeKey];
          const parsed = typeof rawVal === 'number' ? rawVal : Number(rawVal);
          if (Number.isFinite(parsed) && parsed > 0) {
            const baseVal = prevSarfe[sym.sarfeKey];
            const hasBaseline = Number.isFinite(baseVal) && baseVal > 0;
            if (!hasBaseline) nextSarfeSnapshot[sym.sarfeKey] = parsed;
            const changeAmount = hasBaseline ? parsed - baseVal : null;
            const changePct = changeAmount === null ? null : (changeAmount / baseVal) * 100;
            updates[sym.id] = { price: parsed, changePct, changeAmount };
          }
        } else if (sym.source === 'nobitex' && sym.nobitexPair && nobitexStats) {
          const stat = nobitexStats[sym.nobitexPair];
          if (stat?.latest) {
            const rawLatest = Number(stat.latest);
            if (Number.isFinite(rawLatest) && rawLatest > 0) {
              const normalized = sym.rlsToToman ? Math.round(rawLatest / 10) : rawLatest;
              const pct = stat.dayChange !== undefined ? Number(stat.dayChange) : null;
              let changeAmount: number | null = null;
              if (stat.dayOpen !== undefined) {
                const openRaw = Number(stat.dayOpen);
                if (Number.isFinite(openRaw) && openRaw > 0) {
                  const openNorm = sym.rlsToToman ? Math.round(openRaw / 10) : openRaw;
                  changeAmount = Number((normalized - openNorm).toFixed(sym.decimals ?? 0));
                }
              }
              updates[sym.id] = {
                price: normalized,
                changePct: pct !== null && Number.isFinite(pct) ? pct : null,
                changeAmount,
              };
            }
          }
        }
      }

      if (Object.keys(updates).length > 0) {
        updateMarketPrices(updates);
        window.localStorage.setItem(
          SARFE_PREV_KEY,
          JSON.stringify({ date: todayKey, prices: nextSarfeSnapshot })
        );
        const ts = Date.now();
        setLastUpdated(ts);
        window.localStorage.setItem(MARKET_CACHE_KEY, JSON.stringify({ ts, data: updates }));
      } else {
        setOffline(true);
      }
    } catch {
      setOffline(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let interval: number | undefined;
    const stopPolling = () => {
      if (interval !== undefined) {
        window.clearInterval(interval);
        interval = undefined;
      }
    };
    const startPolling = () => {
      if (document.hidden || interval !== undefined) return;
      interval = window.setInterval(() => {
        if (!document.hidden) void fetchMarkets(false);
      }, FIVE_MINS);
    };
    const onVisibilityChange = () => {
      if (document.hidden) {
        stopPolling();
      } else {
        void fetchMarkets(false);
        startPolling();
      }
    };

    if (!document.hidden) void fetchMarkets(false);
    startPolling();
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      stopPolling();
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [marketSource, marketSymbols.length]);

  const filteredSymbols = useMemo(() => {
    if (filterMode === 'fx') return marketSymbols.filter((s) => s.source !== 'nobitex');
    if (filterMode === 'crypto') return marketSymbols.filter((s) => s.source === 'nobitex');
    return marketSymbols;
  }, [filterMode, marketSymbols]);

  const handleAddCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const label = newLabel.trim();
    const priceNum = Number(newPrice);
    if (!label || Number.isNaN(priceNum) || priceNum <= 0) return;
    addMarketSymbol({
      labelFa: label,
      labelEn: label,
      ticker: label.toUpperCase(),
      price: priceNum,
      changePct: null,
      changeAmount: null,
      source: 'custom',
    });
    setNewLabel('');
    setNewPrice('');
    setShowAdd(false);
  };

  const handleAddPreset = (presetId: string) => {
    const preset = MARKET_PRESET_CATALOG.find((p) => p.id === presetId);
    if (!preset) return;
    let cachedPrice = 0;
    let cachedPct: number | null = null;
    let cachedAmt: number | null = null;
    try {
      const cachedRaw = window.localStorage.getItem(MARKET_CACHE_KEY);
      if (cachedRaw) {
        const cached = JSON.parse(cachedRaw) as {
          data?: Record<string, { price: number; changePct: number | null; changeAmount?: number | null }>;
        };
        if (cached?.data?.[preset.id]) {
          cachedPrice = cached.data[preset.id].price;
          cachedPct = cached.data[preset.id].changePct;
          cachedAmt = cached.data[preset.id].changeAmount ?? null;
        }
      }
    } catch {
      // Ignore cache read errors
    }
    addMarketSymbol({
      ...preset,
      price: cachedPrice,
      changePct: cachedPct,
      changeAmount: cachedAmt,
    });
  };

  const availablePresets = MARKET_PRESET_CATALOG.filter(
    (p) => !marketSymbols.some((m) => m.id === p.id)
  );

  const timeStr = lastUpdated
    ? formatDigits(
        new Date(lastUpdated).toLocaleTimeString(lang === 'fa' ? 'fa-IR' : 'en-US', {
          hour: '2-digit',
          minute: '2-digit',
        }),
        usePersian
      )
    : null;

  return (
    <div className={`${styles.widgetCard} ${styles.iosMarketCard}`}>
      <div
        className={`${styles.iosMarketHoverTools} ${showAdd ? styles.iosMarketHoverToolsVisible : ''}`}
      >
        <button
          type="button"
          className={`${styles.iosMarketTabMini} ${filterMode === 'all' ? styles.iosMarketTabMiniActive : ''}`}
          onClick={() => {
            setFilterMode('all');
            setShowAdd(false);
          }}
        >
          {lang === 'fa' ? 'همه' : 'All'}
        </button>
        <button
          type="button"
          className={`${styles.iosMarketTabMini} ${filterMode === 'fx' ? styles.iosMarketTabMiniActive : ''}`}
          onClick={() => {
            setFilterMode('fx');
            setShowAdd(false);
          }}
        >
          {lang === 'fa' ? 'ارز' : 'FX'}
        </button>
        <button
          type="button"
          className={`${styles.iosMarketTabMini} ${filterMode === 'crypto' ? styles.iosMarketTabMiniActive : ''}`}
          onClick={() => {
            setFilterMode('crypto');
            setShowAdd(false);
          }}
        >
          {lang === 'fa' ? 'کریپتو' : 'Crypto'}
        </button>
        <button
          type="button"
          className={styles.iosMicroBtn}
          onClick={() => fetchMarkets(true)}
          aria-label="Refresh prices"
          title={timeStr ? `${dict.updated}: ${timeStr}` : dict.updated}
        >
          <RefreshCw size={10} className={loading ? styles.spinning : ''} />
        </button>
        <button
          type="button"
          className={styles.iosMicroBtn}
          onClick={() => setShowAdd((v) => !v)}
          aria-label={dict.addSymbol}
          title={dict.addSymbol}
        >
          {showAdd ? <X size={10} /> : <Plus size={10} />}
        </button>
      </div>

      {showAdd ? (
        <div className={styles.iosMarketManagePanel}>
          <div className={styles.iosMarketManageHeader}>
            <span>{dict.addSymbol}</span>
            {offline && (
              <span style={{ fontSize: 9.5, color: 'var(--down)' }}>{dict.offline}</span>
            )}
          </div>

          <div className={styles.presetChips}>
            {marketSymbols.map((sym) => (
              <button
                key={`rm-${sym.id}`}
                type="button"
                className={styles.presetChip}
                onClick={() => removeMarketSymbol(sym.id)}
                title={dict.remove}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}
              >
                <span>{sym.ticker || sym.labelEn}</span>
                <Trash2 size={9} />
              </button>
            ))}
            {availablePresets.map((p) => (
              <button
                key={p.id}
                type="button"
                className={styles.presetChip}
                onClick={() => handleAddPreset(p.id)}
              >
                + {lang === 'fa' ? p.labelFa : p.labelEn}
              </button>
            ))}
          </div>

          <form onSubmit={handleAddCustom} style={{ display: 'flex', gap: 4 }}>
            <input
              className={styles.inlineInput}
              placeholder={dict.title}
              value={newLabel}
              onChange={(e) => setNewLabel(e.target.value)}
            />
            <input
              className={styles.inlineInput}
              placeholder="Price"
              type="number"
              value={newPrice}
              onChange={(e) => setNewPrice(e.target.value)}
              style={{ width: 64 }}
            />
            <button type="submit" className={styles.cardSubtleBtn} aria-label={dict.save}>
              <Plus size={11} />
            </button>
          </form>
        </div>
      ) : loading && marketSymbols.every((m) => m.price === 0) ? (
        <div className={styles.iosMarketList}>
          <div className="skeleton-line" style={{ height: 42, marginBlock: 6 }} />
          <div className="skeleton-line" style={{ height: 42, marginBlock: 6 }} />
          <div className="skeleton-line" style={{ height: 42, marginBlock: 6 }} />
        </div>
      ) : (
        <div className={styles.iosMarketList}>
          {filteredSymbols.map((sym) => {
            const change = sym.changePct ?? sym.changeAmount ?? null;
            const hasChange = change !== null && Number.isFinite(change);
            const direction = hasChange ? Math.sign(change || sym.changeAmount || 0) : 0;
            const arrow = direction > 0 ? '↑' : direction < 0 ? '↓' : '–';
            const deltaText = hasChange
              ? `${arrow} ${formatNumber(Math.abs(change), usePersian, sym.changePct != null ? 2 : sym.decimals ?? 0)}${sym.changePct != null ? (lang === 'fa' ? '٪' : '%') : ''}`
              : '—';
            const deltaColor = direction > 0 ? styles.marketUp : direction < 0 ? styles.marketDown : '';

            const tickerText = sym.ticker || sym.labelEn;
            const priceFormatted = formatIosMarketPrice(
              sym.price,
              usePersian,
              sym.prefix,
              sym.decimals ?? 0
            );

            return (
              <div key={sym.id} className={styles.iosMarketRow}>
                <div className={styles.iosMarketLeft}>
                  <div className={styles.iosMarketIconRow}>
                    <MarketSymbolIcon
                      id={sym.id}
                      sarfeKey={sym.sarfeKey}
                      nobitexPair={sym.nobitexPair}
                      label={tickerText}
                      size={19}
                    />
                    {lang === 'fa' && (
                      <span className={styles.iosMarketFaSub}>{shortFaLabel(sym.labelFa)}</span>
                    )}
                  </div>
                  <span className={styles.iosMarketTicker}>{tickerText}</span>
                </div>

                <div className={styles.iosMarketRight}>
                  <div className={styles.iosMarketDeltaWrap}>
                    <span
                      className={`${styles.iosMarketDelta} ${deltaColor} tabular-nums`}
                      dir="ltr"
                      title={sym.source === 'sarfe'
                        ? (lang === 'fa' ? 'تغییر نسبت به نخستین نرخ ثبت‌شدهٔ امروز' : "Change since today's first recorded price")
                        : (lang === 'fa' ? 'تغییر قیمت' : 'Price change')}
                    >
                      {deltaText}
                    </span>
                  </div>
                  <span className={`${styles.iosMarketPrice} tabular-nums`} dir="ltr">
                    {priceFormatted.text}
                    {priceFormatted.suffix && (
                      <span className={styles.iosMarketSuffix}>{priceFormatted.suffix}</span>
                    )}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
