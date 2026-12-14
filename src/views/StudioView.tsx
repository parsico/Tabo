import React from 'react';
import { ImagePlus, Layers } from 'lucide-react';
import { useTaboStore } from '../store/useTaboStore';
import { WALLPAPER_PRESETS } from '../store/defaults';
import { t } from '../i18n/translations';
import { handleGlassPointerMove } from '../utils/usePointerGlass';

const ACCENT_PALETTE = ['#6D4AFF', '#2563EB', '#0EA5E9', '#10B981', '#F59E0B', '#EC4899'];

export const StudioView: React.FC = () => {
  const settings = useTaboStore((s) => s.settings);
  const updateSettings = useTaboStore((s) => s.updateSettings);
  const spaces = useTaboStore((s) => s.spaces);
  const activeSpaceId = useTaboStore((s) => s.activeSpaceId);
  const setSpaceWallpaper = useTaboStore((s) => s.setSpaceWallpaper);

  const lang = settings.language;
  const dict = t(lang);
  const activeSpace = spaces.find((s) => s.id === activeSpaceId) || spaces[0];

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setSpaceWallpaper(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <section
      style={{
        width: 'min(860px, 100%)',
        margin: '20px auto',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
        gap: 16,
      }}
    >
      <div className="glass" onPointerMove={handleGlassPointerMove} style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600 }}>
          <Layers size={18} color="var(--accent)" />
          <span>{dict.studioTitle}</span>
        </div>

        <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>{dict.blurLabel}</span>
            <span className="tabular-nums">{settings.blurStrength}px</span>
          </div>
          <input
            type="range"
            min={8}
            max={48}
            value={settings.blurStrength}
            onChange={(e) => updateSettings({ blurStrength: Number(e.target.value) })}
          />
        </label>

        <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>{dict.opacityLabel}</span>
            <span className="tabular-nums">{Math.round(settings.glassOpacity * 100)}%</span>
          </div>
          <input
            type="range"
            min={0.4}
            max={1.6}
            step={0.05}
            value={settings.glassOpacity}
            onChange={(e) => updateSettings({ glassOpacity: Number(e.target.value) })}
          />
        </label>

        <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>{dict.radiusLabel}</span>
            <span className="tabular-nums">{Math.round(settings.radiusScale * 28)}px</span>
          </div>
          <input
            type="range"
            min={0.5}
            max={1.3}
            step={0.05}
            value={settings.radiusScale}
            onChange={(e) => updateSettings({ radiusScale: Number(e.target.value) })}
          />
        </label>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 13 }}>
          <span>{dict.accentLabel}</span>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            {ACCENT_PALETTE.map((hex) => (
              <button
                key={hex}
                type="button"
                onClick={() => updateSettings({ accentColor: hex })}
                aria-label={hex}
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 999,
                  background: hex,
                  border: settings.accentColor === hex ? '2px solid #ffffff' : '1px solid rgba(255,255,255,0.2)',
                }}
              />
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 13 }}>
          <span>{dict.clockWeightLabel}</span>
          <div style={{ display: 'flex', gap: 6 }}>
            {([700, 800] as const).map((w) => (
              <button
                key={w}
                type="button"
                onClick={() => updateSettings({ clockWeight: w })}
                style={{
                  padding: '5px 12px',
                  borderRadius: 10,
                  background: settings.clockWeight === w ? 'var(--accent)' : 'rgba(255,255,255,0.08)',
                  color: settings.clockWeight === w ? '#fff' : 'var(--text-1)',
                  fontSize: 12,
                }}
              >
                {w}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="glass" onPointerMove={handleGlassPointerMove} style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ fontWeight: 600 }}>{dict.wallpaperLabel}</div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          {WALLPAPER_PRESETS.map((wp) => {
            const active = activeSpace?.wallpaper === wp.url;
            return (
              <button
                key={wp.id}
                type="button"
                onClick={() => setSpaceWallpaper(wp.url)}
                style={{
                  position: 'relative',
                  height: 84,
                  borderRadius: 16,
                  overflow: 'hidden',
                  border: active ? '2px solid var(--accent)' : '1px solid var(--glass-border)',
                  backgroundImage: `url("${wp.url}")`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                }}
              >
                <span
                  style={{
                    position: 'absolute',
                    insetInline: 0,
                    bottom: 0,
                    padding: '4px 8px',
                    background: 'rgba(0,0,0,0.55)',
                    fontSize: 11.5,
                    color: '#fff',
                    textAlign: 'start',
                  }}
                >
                  {lang === 'fa' ? wp.nameFa : wp.nameEn}
                </span>
              </button>
            );
          })}
        </div>

        <label
          style={{
            marginTop: 4,
            padding: '10px 14px',
            borderRadius: 14,
            background: 'rgba(255,255,255,0.08)',
            border: '1px solid var(--glass-border)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            fontSize: 13,
            cursor: 'pointer',
          }}
        >
          <ImagePlus size={16} />
          <span>{dict.uploadWallpaper}</span>
          <input type="file" accept="image/*" onChange={handleUpload} style={{ display: 'none' }} />
        </label>
      </div>
    </section>
  );
};

export default StudioView;
