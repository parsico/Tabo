import React, { useRef, useState } from 'react';
import {
  Check,
  Download,
  ImagePlus,
  Layers,
  Pencil,
  Plus,
  RotateCcw,
  SquarePen,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useTaboStore } from '../store/useTaboStore';
import { WALLPAPER_PRESETS } from '../store/defaults';
import { t } from '../i18n/translations';
import { handleGlassPointerMove } from '../utils/usePointerGlass';
import type { SearchEngineId, ThemeMode } from '../types/tabo';

import { AppearanceControls } from './AppearanceControls';
import { WallpaperGallery } from './WallpaperGallery';

const ACCENTS = ['#6D4AFF', '#0A84FF', '#2E7D73', '#30D158', '#FF9F0A', '#D14D32', '#FF375F', '#64D2FF', '#A45CC5', '#667085'];

function compressImageToDataUrl(file: File, maxDim = 1920): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Read error'));
    reader.onload = () => {
      const rawUrl = String(reader.result || '');
      const img = new Image();
      img.onerror = () => resolve(rawUrl);
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(rawUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.86));
      };
      img.src = rawUrl;
    };
    reader.readAsDataURL(file);
  });
}

export const SettingsModal: React.FC = () => {
  const isOpen = useTaboStore((s) => s.isSettingsOpen);
  const setOpen = useTaboStore((s) => s.setSettingsOpen);
  const settings = useTaboStore((s) => s.settings);
  const updateSettings = useTaboStore((s) => s.updateSettings);
  const spaces = useTaboStore((s) => s.spaces);
  const activeSpaceId = useTaboStore((s) => s.activeSpaceId);
  const setActiveSpace = useTaboStore((s) => s.setActiveSpace);
  const createSpace = useTaboStore((s) => s.createSpace);
  const renameSpace = useTaboStore((s) => s.renameSpace);
  const deleteSpace = useTaboStore((s) => s.deleteSpace);
  const setSpaceWallpaper = useTaboStore((s) => s.setSpaceWallpaper);
  const isEditMode = useTaboStore((s) => s.isEditMode);
  const setEditMode = useTaboStore((s) => s.setEditMode);
  const exportStateJson = useTaboStore((s) => s.exportStateJson);
  const importStateJson = useTaboStore((s) => s.importStateJson);
  const resetAll = useTaboStore((s) => s.resetAll);

  const fileRef = useRef<HTMLInputElement>(null);
  const wallpaperInputRef = useRef<HTMLInputElement>(null);
  const [wallpaperUrlInput, setWallpaperUrlInput] = useState('');
  const [newSpaceName, setNewSpaceName] = useState('');
  const [editingSpaceId, setEditingSpaceId] = useState<string | null>(null);
  const [editingSpaceName, setEditingSpaceName] = useState('');

  if (!isOpen) return null;

  const lang = settings.language;
  const dict = t(lang);
  const activeSpace = spaces.find((s) => s.id === activeSpaceId) || spaces[0];
  const currentWallpaper = activeSpace?.wallpaper || WALLPAPER_PRESETS[0].url;

  const handleExport = () => {
    const blob = new Blob([exportStateJson()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'tabo-backup.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    file.text().then((txt) => importStateJson(txt));
  };

  const handleWallpaperUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageToDataUrl(file);
      setSpaceWallpaper(dataUrl);
    } catch {
      // Ignore unreadable image
    }
    e.target.value = '';
  };

  const handleApplyWallpaperUrl = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = wallpaperUrlInput.trim();
    if (!trimmed) return;
    setSpaceWallpaper(trimmed);
    setWallpaperUrlInput('');
  };

  const handleCreateSpace = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newSpaceName.trim();
    if (!trimmed) return;
    createSpace(trimmed);
    setNewSpaceName('');
  };

  const handleRenameSubmit = (spaceId: string) => {
    const trimmed = editingSpaceName.trim();
    if (trimmed) {
      renameSpace(spaceId, trimmed);
    }
    setEditingSpaceId(null);
    setEditingSpaceName('');
  };

  const handleToggleEditLayout = () => {
    const next = !isEditMode;
    setEditMode(next);
    if (next) {
      setOpen(false);
    }
  };

  const sectionTitleStyle: React.CSSProperties = {
    fontSize: 13.5,
    fontWeight: 600,
    color: 'var(--text-1)',
    marginTop: 4,
  };

  const rowStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    fontSize: 13,
    color: 'var(--text-2)',
  };

  const selectStyle: React.CSSProperties = {
    padding: '6px 10px',
    borderRadius: 10,
    background: 'rgba(255,255,255,0.08)',
    border: '1px solid var(--glass-border)',
    fontSize: 12.5,
    color: 'var(--text-1)',
  };

  const dividerStyle: React.CSSProperties = {
    height: 1,
    background: 'var(--glass-border)',
    margin: '4px 0',
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.48)',
        zIndex: 90,
        display: 'grid',
        placeItems: 'center',
        padding: 16,
      }}
      onClick={() => setOpen(false)}
    >
      <div
        className="glass"
        onPointerMove={handleGlassPointerMove}
        style={{
          width: 'min(600px, 100%)',
          maxHeight: '88vh',
          overflowY: 'auto',
          padding: 22,
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
        }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label={dict.settings}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h2 style={{ margin: 0, fontSize: 17, fontWeight: 700, color: 'var(--text-1)' }}>
            {dict.settings}
          </h2>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label={dict.cancel}
            style={{
              width: 30,
              height: 30,
              borderRadius: 10,
              background: 'rgba(255,255,255,0.08)',
              border: '1px solid var(--glass-border)',
              display: 'grid',
              placeItems: 'center',
            }}
          >
            <X size={16} />
          </button>
        </div>

        {/* Spaces & Layout Section */}
        <div style={sectionTitleStyle}>{dict.spaces}</div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
          {spaces.map((sp) => {
            const active = sp.id === activeSpaceId;
            const label = lang === 'fa' ? sp.nameFa : sp.nameEn;
            const isRenaming = editingSpaceId === sp.id;

            if (isRenaming) {
              return (
                <form
                  key={sp.id}
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleRenameSubmit(sp.id);
                  }}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}
                >
                  <input
                    autoFocus
                    value={editingSpaceName}
                    onChange={(e) => setEditingSpaceName(e.target.value)}
                    onBlur={() => handleRenameSubmit(sp.id)}
                    style={{ ...selectStyle, width: 110, padding: '5px 8px' }}
                  />
                </form>
              );
            }

            return (
              <div
                key={sp.id}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '5px 10px',
                  borderRadius: 999,
                  background: active ? 'var(--accent)' : 'rgba(255,255,255,0.08)',
                  border: active ? '1px solid transparent' : '1px solid var(--glass-border)',
                  color: active ? '#fff' : 'var(--text-1)',
                  fontSize: 12.5,
                  fontWeight: active ? 600 : 400,
                }}
              >
                <button
                  type="button"
                  onClick={() => setActiveSpace(sp.id)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    color: 'inherit',
                    fontSize: 'inherit',
                    fontWeight: 'inherit',
                  }}
                >
                  <Layers size={13} />
                  <span>{label}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditingSpaceId(sp.id);
                    setEditingSpaceName(label);
                  }}
                  title={dict.rename}
                  aria-label={dict.rename}
                  style={{ display: 'inline-flex', opacity: 0.8, color: 'inherit' }}
                >
                  <Pencil size={11} />
                </button>
                {spaces.length > 1 && (
                  <button
                    type="button"
                    onClick={() => deleteSpace(sp.id)}
                    title={dict.remove}
                    aria-label={dict.remove}
                    style={{ display: 'inline-flex', opacity: 0.8, color: 'inherit' }}
                  >
                    <Trash2 size={11} />
                  </button>
                )}
              </div>
            );
          })}
        </div>

        <form onSubmit={handleCreateSpace} style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          <input
            type="text"
            value={newSpaceName}
            onChange={(e) => setNewSpaceName(e.target.value)}
            placeholder={dict.spaceName}
            style={{ ...selectStyle, flex: 1 }}
          />
          <button
            type="submit"
            className="glass glass-interactive"
            style={{
              padding: '7px 12px',
              borderRadius: 10,
              fontSize: 12.5,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              color: 'var(--text-1)',
            }}
          >
            <Plus size={14} />
            <span>{dict.createSpace}</span>
          </button>
        </form>

        <div style={rowStyle}>
          <span>{dict.minimalMode}</span>
          <input
            type="checkbox"
            checked={settings.minimalMode}
            onChange={(e) => updateSettings({ minimalMode: e.target.checked })}
          />
        </div>

        <div style={rowStyle}>
          <span>{lang === 'fa' ? 'چیدمان و جابه‌جایی ویجت‌ها' : 'Reorder widgets layout'}</span>
          <button
            type="button"
            className="glass glass-interactive"
            onClick={handleToggleEditLayout}
            style={{
              padding: '6px 12px',
              borderRadius: 10,
              fontSize: 12.5,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              background: isEditMode ? 'var(--accent)' : undefined,
              color: isEditMode ? '#fff' : 'var(--text-1)',
            }}
          >
            <SquarePen size={14} />
            <span>{isEditMode ? dict.doneEditing : dict.editMode}</span>
          </button>
        </div>

        <div style={dividerStyle} />

        {/* Wallpaper Section */}
        <div style={sectionTitleStyle}>{dict.wallpaperLabel}</div>
        <WallpaperGallery fa={lang === 'fa'} current={currentWallpaper} onSelect={setSpaceWallpaper} />

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
            gap: 10,
          }}
        >
          {WALLPAPER_PRESETS.map((preset) => {
            const active = currentWallpaper === preset.url;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => setSpaceWallpaper(preset.url)}
                style={{
                  position: 'relative',
                  aspectRatio: '16 / 10',
                  borderRadius: 14,
                  overflow: 'hidden',
                  border: active ? '2px solid var(--accent)' : '1px solid var(--glass-border)',
                  backgroundImage: `url("${preset.url}")`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  display: 'flex',
                  alignItems: 'flex-end',
                  padding: 6,
                }}
              >
                <span
                  style={{
                    fontSize: 10,
                    color: '#fff',
                    background: 'rgba(0,0,0,0.45)',
                    padding: '2px 6px',
                    borderRadius: 999,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    maxWidth: '100%',
                  }}
                >
                  {lang === 'fa' ? preset.nameFa : preset.nameEn}
                </span>
                {active && (
                  <span
                    style={{
                      position: 'absolute',
                      top: 6,
                      insetInlineEnd: 6,
                      width: 18,
                      height: 18,
                      borderRadius: 999,
                      background: 'var(--accent)',
                      color: '#fff',
                      display: 'grid',
                      placeItems: 'center',
                    }}
                  >
                    <Check size={11} />
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          <button
            type="button"
            className="glass glass-interactive"
            style={{
              padding: '8px 13px',
              borderRadius: 12,
              fontSize: 12.5,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              color: 'var(--text-1)',
            }}
            onClick={() => wallpaperInputRef.current?.click()}
          >
            <ImagePlus size={14} />
            <span>{dict.uploadWallpaper}</span>
          </button>
          <input
            ref={wallpaperInputRef}
            type="file"
            accept="image/*"
            onChange={handleWallpaperUpload}
            style={{ display: 'none' }}
          />

          <form onSubmit={handleApplyWallpaperUrl} style={{ display: 'flex', flex: 1, gap: 6, minWidth: 200 }}>
            <input
              type="url"
              value={wallpaperUrlInput}
              onChange={(e) => setWallpaperUrlInput(e.target.value)}
              placeholder={lang === 'fa' ? 'لینک مستقیم تصویر (https://...)' : 'Image URL (https://...)'}
              dir="ltr"
              style={{
                ...selectStyle,
                flex: 1,
                minWidth: 0,
              }}
            />
            <button
              type="submit"
              style={{
                padding: '6px 12px',
                borderRadius: 10,
                background: 'var(--accent)',
                color: '#fff',
                fontSize: 12,
                fontWeight: 500,
              }}
            >
              {dict.save}
            </button>
          </form>
        </div>

        <div style={rowStyle}>
          <span>{lang === 'fa' ? 'تاری تصویر زمینه' : 'Wallpaper Blur'}</span>
          <input
            type="range"
            min={0}
            max={24}
            step={1}
            value={settings.wallpaperBlur ?? 0}
            onChange={(e) => updateSettings({ wallpaperBlur: Number(e.target.value) })}
            style={{ width: 170, accentColor: 'var(--accent)' }}
          />
        </div>

        <div style={rowStyle}>
          <span>{lang === 'fa' ? 'تیرگی لایه روی پس‌زمینه' : 'Background Dim'}</span>
          <input
            type="range"
            min={0.2}
            max={1.5}
            step={0.05}
            value={settings.wallpaperDim ?? 1}
            onChange={(e) => updateSettings({ wallpaperDim: Number(e.target.value) })}
            style={{ width: 170, accentColor: 'var(--accent)' }}
          />
        </div>

        <div style={dividerStyle} />

        {/* Liquid Glass & Appearance */}
        <div style={sectionTitleStyle}>
          {lang === 'fa' ? 'ظاهر لیکویید گلس' : 'Liquid Glass & Appearance'}
        </div>

        <div style={rowStyle}>
          <span>{dict.languageLabel}</span>
          <select
            style={selectStyle}
            value={settings.language}
            onChange={(e) => updateSettings({ language: e.target.value as 'fa' | 'en' })}
          >
            <option value="fa">فارسی (RTL)</option>
            <option value="en">English (LTR)</option>
          </select>
        </div>

        <div style={rowStyle}>
          <span>{dict.themeLabel}</span>
          <select
            style={selectStyle}
            value={settings.theme}
            onChange={(e) => updateSettings({ theme: e.target.value as ThemeMode })}
          >
            <option value="dark">{dict.themeDark}</option>
            <option value="light">{dict.themeLight}</option>
            <option value="auto">{dict.themeAuto}</option>
          </select>
        </div>

        <div style={rowStyle}>
          <span>{dict.blurLabel}</span>
          <input
            type="range"
            min={12}
            max={42}
            step={1}
            value={settings.blurStrength}
            onChange={(e) => updateSettings({ blurStrength: Number(e.target.value) })}
            style={{ width: 170, accentColor: 'var(--accent)' }}
          />
        </div>

        <div style={rowStyle}>
          <span>{dict.opacityLabel}</span>
          <input
            type="range"
            min={0.5}
            max={1.4}
            step={0.05}
            value={settings.glassOpacity}
            onChange={(e) => updateSettings({ glassOpacity: Number(e.target.value) })}
            style={{ width: 170, accentColor: 'var(--accent)' }}
          />
        </div>

        <div style={rowStyle}>
          <span>{dict.radiusLabel}</span>
          <input
            type="range"
            min={0.6}
            max={1.4}
            step={0.05}
            value={settings.radiusScale}
            onChange={(e) => updateSettings({ radiusScale: Number(e.target.value) })}
            style={{ width: 170, accentColor: 'var(--accent)' }}
          />
        </div>

        <div style={rowStyle}>
          <span>{lang === 'fa' ? 'حروف آواتار / نام' : 'Profile / Avatar'}</span>
          <input
            type="text"
            value={settings.userName}
            maxLength={24}
            onChange={(e) => updateSettings({ userName: e.target.value })}
            style={{ ...selectStyle, width: 170 }}
          />
        </div>

        <div style={rowStyle}>
          <span>{dict.accentLabel}</span>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'end', alignItems: 'center', gap: 6 }}>
            <input type="color" aria-label={lang === 'fa' ? 'رنگ دلخواه' : 'Custom accent'}
              value={settings.accentColor} onChange={(e) => updateSettings({ accentColor: e.target.value })} />
            {ACCENTS.map((hex) => (
              <button
                key={hex}
                type="button"
                onClick={() => updateSettings({ accentColor: hex })}
                aria-label={hex}
                style={{
                  width: 20,
                  height: 20,
                  borderRadius: 999,
                  background: hex,
                  border: settings.accentColor === hex ? '2px solid #fff' : '1px solid rgba(255,255,255,0.2)',
                }}
              />
            ))}
          </div>
        </div>

        <div style={dividerStyle} />

        <AppearanceControls />
        <div style={dividerStyle} />
        {/* Clock, Calendar & Search */}
        <div style={sectionTitleStyle}>
          {lang === 'fa' ? 'ساعت، تقویم و جستجو' : 'Clock, Calendar & Search'}
        </div>

        <div style={rowStyle}>
          <span>{dict.clockFormat24}</span>
          <input
            type="checkbox"
            checked={!settings.hour12}
            onChange={(e) => updateSettings({ hour12: !e.target.checked })}
          />
        </div>

        <div style={rowStyle}>
          <span>{dict.showSeconds}</span>
          <input
            type="checkbox"
            checked={settings.showSeconds}
            onChange={(e) => updateSettings({ showSeconds: e.target.checked })}
          />
        </div>

        <div style={rowStyle}>
          <span>{dict.persianDigits}</span>
          <input
            type="checkbox"
            checked={settings.digitSystem === 'persian'}
            onChange={(e) => updateSettings({ digitSystem: e.target.checked ? 'persian' : 'latin' })}
          />
        </div>

        <div style={rowStyle}>
          <span>{dict.calendarSystem}</span>
          <input
            type="checkbox"
            checked={settings.calendarSystem === 'jalali'}
            onChange={(e) => updateSettings({ calendarSystem: e.target.checked ? 'jalali' : 'gregorian' })}
          />
        </div>

        <div style={rowStyle}>
          <span>{dict.clockWeightLabel}</span>
          <select
            style={selectStyle}
            value={settings.clockWeight}
            onChange={(e) => updateSettings({ clockWeight: Number(e.target.value) as 700 | 800 })}
          >
            <option value={700}>700 (Bold)</option>
            <option value={800}>800 (Heavy)</option>
          </select>
        </div>

        <div style={rowStyle}>
          <span>{dict.searchWeb}</span>
          <select
            style={selectStyle}
            value={settings.searchEngine}
            onChange={(e) => updateSettings({ searchEngine: e.target.value as SearchEngineId })}
          >
            <option value="google">Google</option>
            <option value="bing">Bing</option>
            <option value="duckduckgo">DuckDuckGo</option>
            <option value="brave">Brave</option>
          </select>
        </div>

        <div style={dividerStyle} />

        {/* Backup & Reset */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="glass glass-interactive"
            style={{
              padding: '8px 13px',
              borderRadius: 12,
              fontSize: 12.5,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
            }}
            onClick={handleExport}
          >
            <Download size={14} />
            <span>{dict.exportJson}</span>
          </button>

          <button
            type="button"
            className="glass glass-interactive"
            style={{
              padding: '8px 13px',
              borderRadius: 12,
              fontSize: 12.5,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
            }}
            onClick={() => fileRef.current?.click()}
          >
            <Upload size={14} />
            <span>{dict.importJson}</span>
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            onChange={handleImport}
            style={{ display: 'none' }}
          />

          <button
            type="button"
            className="glass glass-interactive"
            style={{
              padding: '8px 13px',
              borderRadius: 12,
              fontSize: 12.5,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              color: 'var(--down)',
            }}
            onClick={resetAll}
          >
            <RotateCcw size={14} />
            <span>{dict.reset}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;
