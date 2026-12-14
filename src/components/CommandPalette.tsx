import React, { useEffect, useMemo, useState } from 'react';
import { Globe, Image, Layers, LayoutGrid, Search, Settings } from 'lucide-react';
import { useTaboStore } from '../store/useTaboStore';
import { t } from '../i18n/translations';
import { getOptionalExtensionBookmarks } from '../utils/storage';

interface PaletteAction {
  id: string;
  label: string;
  meta: string;
  icon: React.ReactNode;
  run: () => void;
}

export const CommandPalette: React.FC = () => {
  const isOpen = useTaboStore((s) => s.isCommandPaletteOpen);
  const setOpen = useTaboStore((s) => s.setCommandPaletteOpen);
  const lang = useTaboStore((s) => s.settings.language);
  const spaces = useTaboStore((s) => s.spaces);
  const activeSpaceId = useTaboStore((s) => s.activeSpaceId);
  const setActiveSpace = useTaboStore((s) => s.setActiveSpace);
  const setEditMode = useTaboStore((s) => s.setEditMode);
  const setSettingsOpen = useTaboStore((s) => s.setSettingsOpen);
  const updateSettings = useTaboStore((s) => s.updateSettings);
  const minimalMode = useTaboStore((s) => s.settings.minimalMode);

  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(0);
  const [bookmarks, setBookmarks] = useState<{ title: string; url: string }[]>([]);

  const dict = t(lang);
  const activeSpace = spaces.find((s) => s.id === activeSpaceId) || spaces[0];

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelected(0);
      getOptionalExtensionBookmarks().then(setBookmarks);
    }
  }, [isOpen]);

  const actions = useMemo<PaletteAction[]>(() => {
    const list: PaletteAction[] = [];

    for (const sc of activeSpace?.shortcuts || []) {
      if (!sc.isFolder) {
        list.push({
          id: `sc-${sc.id}`,
          label: sc.title,
          meta: sc.url.replace(/^https?:\/\//, ''),
          icon: <Globe size={15} />,
          run: () => window.location.assign(sc.url),
        });
      }
    }

    for (const bm of bookmarks) {
      list.push({
        id: `bm-${bm.url}`,
        label: bm.title,
        meta: dict.bookmarksTitle,
        icon: <Globe size={15} />,
        run: () => window.location.assign(bm.url),
      });
    }

    for (const sp of spaces) {
      list.push({
        id: `sp-${sp.id}`,
        label: lang === 'fa' ? sp.nameFa : sp.nameEn,
        meta: dict.spaces,
        icon: <Layers size={15} />,
        run: () => setActiveSpace(sp.id),
      });
    }

    list.push(
      {
        id: 'act-wallpaper',
        label: dict.wallpaperLabel,
        meta: dict.settings,
        icon: <Image size={15} />,
        run: () => setSettingsOpen(true),
      },
      {
        id: 'act-edit',
        label: dict.editMode,
        meta: 'Action',
        icon: <LayoutGrid size={15} />,
        run: () => setEditMode(true),
      },
      {
        id: 'act-minimal',
        label: dict.minimalMode,
        meta: minimalMode ? 'ON' : 'OFF',
        icon: <Layers size={15} />,
        run: () => updateSettings({ minimalMode: !minimalMode }),
      },
      {
        id: 'act-settings',
        label: dict.settings,
        meta: 'Settings',
        icon: <Settings size={15} />,
        run: () => setSettingsOpen(true),
      }
    );

    const q = query.trim().toLowerCase();
    if (!q) return list.slice(0, 12);
    return list.filter(
      (a) => a.label.toLowerCase().includes(q) || a.meta.toLowerCase().includes(q)
    );
  }, [
    activeSpace?.shortcuts,
    bookmarks,
    dict,
    lang,
    minimalMode,
    query,
    setActiveSpace,
    setEditMode,
    setSettingsOpen,
    spaces,
    updateSettings,
  ]);

  if (!isOpen) return null;

  const runAction = (act: PaletteAction) => {
    setOpen(false);
    act.run();
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.48)',
        zIndex: 95,
        display: 'grid',
        placeItems: 'start center',
        paddingTop: '14vh',
        paddingInline: 16,
      }}
      onClick={() => setOpen(false)}
    >
      <div
        className="glass"
        style={{
          width: 'min(540px, 100%)',
          padding: 12,
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '8px 10px',
            borderBottom: '1px solid var(--glass-border)',
          }}
        >
          <Search size={16} color="var(--text-2)" />
          <input
            autoFocus
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelected(0);
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown' && actions.length > 0) {
                e.preventDefault();
                setSelected((s) => (s + 1) % actions.length);
              } else if (e.key === 'ArrowUp' && actions.length > 0) {
                e.preventDefault();
                setSelected((s) => (s - 1 + actions.length) % actions.length);
              } else if (e.key === 'Enter' && actions[selected]) {
                e.preventDefault();
                runAction(actions[selected]);
              }
            }}
            placeholder={dict.commandPlaceholder}
            style={{
              flex: 1,
              background: 'transparent',
              border: 'none',
              outline: 'none',
              fontSize: 14,
              color: 'var(--text-1)',
            }}
          />
          <kbd
            style={{
              fontSize: 11,
              color: 'var(--text-3)',
              padding: '2px 6px',
              borderRadius: 6,
              border: '1px solid var(--glass-border)',
            }}
          >
            ESC
          </kbd>
        </div>

        <div style={{ maxHeight: 320, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 3 }}>
          {actions.length === 0 ? (
            <div style={{ padding: 16, textAlign: 'center', fontSize: 13, color: 'var(--text-3)' }}>
              {dict.noResults}
            </div>
          ) : (
            actions.map((act, idx) => (
              <button
                key={act.id}
                type="button"
                onMouseEnter={() => setSelected(idx)}
                onClick={() => runAction(act)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '9px 12px',
                  borderRadius: 12,
                  background: idx === selected ? 'rgba(255,255,255,0.1)' : 'transparent',
                  color: 'var(--text-1)',
                  fontSize: 13.5,
                  textAlign: 'start',
                }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ color: 'var(--text-2)', display: 'inline-flex' }}>{act.icon}</span>
                  <span>{act.label}</span>
                </span>
                <span style={{ fontSize: 11.5, color: 'var(--text-3)' }}>{act.meta}</span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
