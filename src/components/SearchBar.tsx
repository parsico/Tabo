import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Search } from 'lucide-react';
import { useTaboStore } from '../store/useTaboStore';
import { t } from '../i18n/translations';
import { handleGlassPointerMove } from '../utils/usePointerGlass';
import type { SearchEngineId } from '../types/tabo';
import { SearchEngineLogo } from './ShortcutIcons';
import styles from './SearchBar.module.css';

const ENGINES: { id: SearchEngineId; label: string; url: (q: string) => string }[] = [
  { id: 'google', label: 'Google', url: (q) => `https://www.google.com/search?q=${encodeURIComponent(q)}` },
  { id: 'bing', label: 'Bing', url: (q) => `https://www.bing.com/search?q=${encodeURIComponent(q)}` },
  { id: 'duckduckgo', label: 'DuckDuckGo', url: (q) => `https://duckduckgo.com/?q=${encodeURIComponent(q)}` },
  { id: 'brave', label: 'Brave', url: (q) => `https://search.brave.com/search?q=${encodeURIComponent(q)}` },
];

interface Suggestion {
  id: string;
  label: string;
  meta: string;
  kind: 'web' | 'url';
  target: string;
}

interface SearchBarProps {
  inputRef: React.RefObject<HTMLInputElement>;
}

function isLikelyUrl(q: string): string | null {
  const trimmed = q.trim();
  if (!trimmed || trimmed.includes(' ')) return null;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (/^[a-z0-9-]+(\.[a-z]{2,})(\/.*)?$/i.test(trimmed)) return `https://${trimmed}`;
  return null;
}

export const SearchBar: React.FC<SearchBarProps> = ({ inputRef }) => {
  const lang = useTaboStore((s) => s.settings.language);
  const searchEngine = useTaboStore((s) => s.settings.searchEngine);
  const updateSettings = useTaboStore((s) => s.updateSettings);
  const recentSearches = useTaboStore((s) => s.recentSearches);
  const spaces = useTaboStore((s) => s.spaces);
  const activeSpaceId = useTaboStore((s) => s.activeSpaceId);
  const recordSearch = useTaboStore((s) => s.recordSearch);

  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const [engineMenuOpen, setEngineMenuOpen] = useState(false);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const wrapperRef = useRef<HTMLDivElement>(null);

  const dict = t(lang);
  const activeSpace = spaces.find((s) => s.id === activeSpaceId) || spaces[0];
  const currentEngine = ENGINES.find((e) => e.id === searchEngine) || ENGINES[0];

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setFocused(false);
        setEngineMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  const suggestions = useMemo<Suggestion[]>(() => {
    const q = query.trim();
    if (!q) return [];
    const items: Suggestion[] = [];
    const directUrl = isLikelyUrl(q);
    if (directUrl) {
      items.push({
        id: 'act-url',
        label: directUrl.replace(/^https?:\/\//, ''),
        meta: lang === 'fa' ? 'باز کردن نشانی' : 'Open URL',
        kind: 'url',
        target: directUrl,
      });
    }

    items.push({
      id: 'act-web',
      label: q,
      meta: `${dict.searchWeb} (${currentEngine.label})`,
      kind: 'web',
      target: currentEngine.url(q),
    });

    const lower = q.toLowerCase();
    for (const sc of activeSpace?.shortcuts || []) {
      if (sc.title.toLowerCase().includes(lower) || sc.url.toLowerCase().includes(lower)) {
        items.push({
          id: `sc-${sc.id}`,
          label: sc.title,
          meta: sc.url.replace(/^https?:\/\//, ''),
          kind: 'url',
          target: sc.url,
        });
      }
    }

    for (const rec of recentSearches) {
      if (rec.toLowerCase().includes(lower) && rec !== q) {
        items.push({
          id: `rec-${rec}`,
          label: rec,
          meta: currentEngine.label,
          kind: 'web',
          target: currentEngine.url(rec),
        });
      }
    }

    return items.slice(0, 6);
  }, [query, dict.searchWeb, currentEngine, activeSpace?.shortcuts, recentSearches, lang]);

  useEffect(() => {
    setSelectedIdx(0);
  }, [query]);

  const executeSuggestion = (sug: Suggestion) => {
    if (sug.kind === 'web') {
      recordSearch(query.trim());
    }
    window.location.assign(sug.target);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    if (!q) return;
    if (suggestions[selectedIdx]) {
      executeSuggestion(suggestions[selectedIdx]);
      return;
    }
    recordSearch(q);
    window.location.assign(currentEngine.url(q));
  };

  const selectEngine = (id: SearchEngineId) => {
    updateSettings({ searchEngine: id });
    setEngineMenuOpen(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown' && suggestions.length > 0) {
      e.preventDefault();
      setSelectedIdx((i) => (i + 1) % suggestions.length);
    } else if (e.key === 'ArrowUp' && suggestions.length > 0) {
      e.preventDefault();
      setSelectedIdx((i) => (i - 1 + suggestions.length) % suggestions.length);
    } else if (e.key === 'Escape') {
      setFocused(false);
      setEngineMenuOpen(false);
      inputRef.current?.blur();
    }
  };

  const placeholderText =
    lang === 'fa'
      ? `جستجو در ${currentEngine.label} یا وارد کردن آدرس سایت...`
      : `Search ${currentEngine.label} or enter a URL...`;

  return (
    <div className={styles.searchContainer} ref={wrapperRef}>
      <form
        onSubmit={handleSubmit}
        className={`glass glass-ios-search ${styles.searchBar} ${focused ? styles.searchBarFocused : ''}`}
        onPointerMove={handleGlassPointerMove}
        role="search"
      >
        <Search size={18} className={styles.searchIcon} aria-hidden="true" />
        <input
          ref={inputRef}
          type="text"
          className={styles.input}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => {
            setFocused(true);
            setEngineMenuOpen(false);
          }}
          onKeyDown={handleKeyDown}
          placeholder={placeholderText}
          aria-label={placeholderText}
          aria-expanded={focused && suggestions.length > 0}
        />

        <div className={styles.engineWrap}>
          <button
            type="button"
            className={styles.engineLogoBtn}
            onClick={() => {
              setFocused(false);
              setEngineMenuOpen((v) => !v);
            }}
            title={`${currentEngine.label} — ${lang === 'fa' ? 'تغییر موتور جستجو' : 'Switch search engine'}`}
            aria-label={`${currentEngine.label} — ${lang === 'fa' ? 'تغییر موتور جستجو' : 'Switch search engine'}`}
            aria-expanded={engineMenuOpen}
            aria-haspopup="listbox"
          >
            <SearchEngineLogo engine={currentEngine.id} size={18} />
          </button>

          {engineMenuOpen && (
            <div
              className={`glass ${styles.engineMenu}`}
              role="listbox"
              aria-label={lang === 'fa' ? 'انتخاب موتور جستجو' : 'Select search engine'}
            >
              {ENGINES.map((eng) => {
                const active = eng.id === currentEngine.id;
                return (
                  <button
                    key={eng.id}
                    type="button"
                    role="option"
                    aria-selected={active}
                    className={`${styles.engineOption} ${active ? styles.engineOptionActive : ''}`}
                    onClick={() => selectEngine(eng.id)}
                    title={eng.label}
                    aria-label={eng.label}
                  >
                    <SearchEngineLogo engine={eng.id} size={18} />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <button
          type="submit"
          className={styles.aiBtn}
          title={dict.searchWeb}
          aria-label={dict.searchWeb}
        >
          {lang === 'fa' ? <ArrowLeft size={17} /> : <ArrowRight size={17} />}
        </button>
      </form>

      {focused && suggestions.length > 0 && (
        <div className={styles.suggestions} role="listbox">
          {suggestions.map((sug, idx) => (
            <button
              key={sug.id}
              type="button"
              role="option"
              aria-selected={idx === selectedIdx}
              className={`${styles.suggestionItem} ${idx === selectedIdx ? styles.suggestionItemActive : ''}`}
              onMouseEnter={() => setSelectedIdx(idx)}
              onClick={() => executeSuggestion(sug)}
            >
              <span>{sug.label}</span>
              <span className={styles.suggestionMeta}>{sug.meta}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
