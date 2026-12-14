import React, { useEffect, useRef } from 'react';
import { useTaboStore } from '../store/useTaboStore';
import { attachWallpaperMotion } from './useWallpaperMotion';

export const WallpaperLayer: React.FC<{ isModalOpen: boolean }> = ({ isModalOpen }) => {
  const imageRef = useRef<HTMLDivElement>(null);
  const animate = useTaboStore((s) => s.settings.wallpaperMotion === true);
  useEffect(() => attachWallpaperMotion(animate && !isModalOpen ? imageRef.current : null), [animate, isModalOpen]);
  const activeSpaceId = useTaboStore((s) => s.activeSpaceId);
  const spaces = useTaboStore((s) => s.spaces);
  const theme = useTaboStore((s) => s.settings.theme);
  const wallpaperBlur = useTaboStore((s) => s.settings.wallpaperBlur ?? 0);
  const lightweightEffects = useTaboStore((s) => s.settings.lightweightEffects !== false);
  const effectiveWallpaperBlur = lightweightEffects ? 0 : wallpaperBlur;
  const wallpaperPosition = useTaboStore((s) => s.settings.wallpaperPosition ?? 'center');
  const wallpaperDim = useTaboStore((s) => s.settings.wallpaperDim ?? 1);

  const space = spaces.find((sp) => sp.id === activeSpaceId) || spaces[0];
  const wallpaperUrl = space?.wallpaper || './assets/wallpapers/misty-lake.svg';
  const isLight =
    theme === 'light' ||
    (theme === 'auto' &&
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-color-scheme: light)').matches);

  return (
    <>
      <div
        aria-hidden="true"
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 0,
          overflow: 'hidden',
          pointerEvents: 'none',
        }}
      >
        <div
          ref={imageRef}
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: animate || effectiveWallpaperBlur > 0 ? '-12px' : 0,
            backgroundImage: `url("${wallpaperUrl}")`,
            backgroundSize: 'cover',
            backgroundPosition: wallpaperPosition,
            transition: animate ? 'transform 180ms cubic-bezier(0.22, 1, 0.36, 1)' : undefined,
            filter: effectiveWallpaperBlur > 0 ? `blur(${effectiveWallpaperBlur}px)` : undefined,
          }}
        />

        <div
          style={{
            position: 'absolute',
            inset: 0,
            opacity: wallpaperDim,
            background: isLight
              ? 'linear-gradient(180deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0.06) 45%, rgba(220,228,238,0.3) 100%)'
              : 'linear-gradient(180deg, rgba(0,0,0,0.28) 0%, rgba(0,0,0,0.14) 45%, rgba(0,0,0,0.48) 100%)',
            transition: 'opacity 220ms ease',
          }}
        />

      </div>
    </>
  );
};
