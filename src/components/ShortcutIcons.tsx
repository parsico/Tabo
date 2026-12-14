import React, { useState } from 'react';
import { Folder } from 'lucide-react';
import type { SearchEngineId, ShortcutItem } from '../types/tabo';

interface BrandIconProps {
  item: ShortcutItem;
}

export const SearchEngineLogo: React.FC<{ engine: SearchEngineId; size?: number }> = ({
  engine,
  size = 18,
}) => {
  switch (engine) {
    case 'google':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="#4285F4"
            d="M23.5 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.57-5.17 3.57-8.82z"
          />
          <path
            fill="#34A853"
            d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
          />
          <path
            fill="#FBBC05"
            d="M5.27 14.29c-.24-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
          />
          <path
            fill="#EA4335"
            d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
          />
        </svg>
      );
    case 'bing':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="#008373"
            d="M5.4 2.5v16.1l4.4 2.9 8.8-5.1v-4.2l-6.2-2.3 1.9 4.5-4.5 2.6V4.9L5.4 2.5z"
          />
          <path
            fill="#28D0B9"
            d="M9.8 14.4l4.5-2.6 4.3 1.6v3L9.8 21.5l-4.4-2.9 4.4-4.2z"
            opacity="0.88"
          />
        </svg>
      );
    case 'duckduckgo':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="11" fill="#DE5833" />
          <path
            fill="#FFFFFF"
            d="M10.4 5.2c-2.6 0-4.3 1.9-4.3 4.3 0 1.4.6 2.5 1.4 3.3l-.9 5.5c1.5.7 3.5 1 5.4 1 1.8 0 3.4-.3 4.6-.9l-.5-4.3c.6-.7 1.1-1.7 1.1-2.8 0-3.1-2.6-6.1-6.8-6.1z"
          />
          <path
            fill="#F8B62D"
            d="M13.6 10.6c1.9-.2 4 .3 4.6 1.1.5.7-.4 1.6-2.2 1.8-1.5.2-2.6-.3-2.9-1.2-.2-.7.1-1.6.5-1.7z"
          />
          <circle cx="10.4" cy="9.2" r="1.05" fill="#1D2A44" />
          <path fill="#65BC46" d="M8.8 15.6l2.4 1.1 2.4-1.1v2l-2.4-1-2.4 1v-2z" />
        </svg>
      );
    case 'brave':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="#FB542B"
            d="M12 2.2 4.6 5.4 3.5 9.6l1.7 7.1L12 21.8l6.8-5.1 1.7-7.1-1.1-4.2L12 2.2z"
          />
          <path
            fill="#FFFFFF"
            d="M12 6.4 7.4 8.6l-.8 3.1 2.4 2.1L12 18l3-4.2 2.4-2.1-.8-3.1L12 6.4zm0 5.9-1.6-1.4.7-1.6h1.8l.7 1.6-1.6 1.4z"
          />
          <path
            fill="#FF2000"
            d="M12 2.2v4.2l4.6 2.2.8 3.1-2.4 2.1L12 18v3.8l6.8-5.1 1.7-7.1-1.1-4.2L12 2.2z"
            opacity="0.24"
          />
        </svg>
      );
  }
};

export const ShortcutIcon: React.FC<BrandIconProps> = ({ item }) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (item.isFolder) {
    return (
      <span className="ios-app-tile">
        <Folder size={20} color="var(--text-1)" />
      </span>
    );
  }

  switch (item.iconKey) {
    case 'google':
      return (
        <span className="ios-app-tile">
          <svg width="27" height="27" viewBox="0 0 24 24" aria-hidden="true">
            <path fill="#4285F4" d="M23.5 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.57-5.17 3.57-8.82z" />
            <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z" />
            <path fill="#FBBC05" d="M5.27 14.29c-.24-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z" />
            <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z" />
          </svg>
        </span>
      );
    case 'chatgpt':
      return (
        <span className="ios-app-tile">
          <svg width="27" height="27" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M20.2 10.3a4.9 4.9 0 0 0-.42-4 5 5 0 0 0-5.38-2.4A4.9 4.9 0 0 0 10.7 2.2a5 5 0 0 0-4.77 3.46A4.9 4.9 0 0 0 2.66 8.05a5 5 0 0 0 .62 5.85 4.9 4.9 0 0 0 .42 4 5 5 0 0 0 5.38 2.4 4.9 4.9 0 0 0 3.7 1.7 5 5 0 0 0 4.77-3.46 4.9 4.9 0 0 0 3.27-2.39 5 5 0 0 0-.62-5.85Z"
              stroke="#19C37D"
              strokeWidth="2.1"
              strokeLinejoin="round"
            />
            <path
              d="M12 7.1v9.8M7.75 9.55l8.5 4.9M16.25 9.55l-8.5 4.9"
              stroke="#19C37D"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
        </span>
      );
    case 'github':
      return (
        <span className="ios-app-tile">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="#F0F6FC" aria-hidden="true">
            <path d="M12 1.5C6.2 1.5 1.5 6.2 1.5 12c0 4.65 3.01 8.59 7.19 9.98.52.1.71-.22.71-.5v-1.92c-2.93.64-3.54-1.24-3.54-1.24-.48-1.21-1.17-1.53-1.17-1.53-.96-.65.07-.64.07-.64 1.06.07 1.62 1.09 1.62 1.09.94 1.61 2.46 1.14 3.06.87.09-.68.37-1.14.67-1.4-2.34-.27-4.8-1.17-4.8-5.21 0-1.15.41-2.09 1.09-2.83-.11-.27-.47-1.35.1-2.81 0 0 .89-.28 2.91 1.08a10.1 10.1 0 0 1 5.3 0c2.02-1.36 2.91-1.08 2.91-1.08.57 1.46.21 2.54.1 2.81.68.74 1.09 1.68 1.09 2.83 0 4.05-2.46 4.94-4.81 5.2.38.33.72.97.72 1.96v2.9c0 .28.19.61.72.5A10.5 10.5 0 0 0 22.5 12c0-5.8-4.7-10.5-10.5-10.5Z" />
          </svg>
        </span>
      );
    case 'youtube':
      return (
        <span className="ios-app-tile">
          <svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true">
            <rect x="2" y="5" width="20" height="14" rx="4.5" fill="#FF1E1E" />
            <path d="M10 9.1v5.8l5.2-2.9L10 9.1z" fill="#FFFFFF" />
          </svg>
        </span>
      );
    case 'telegram':
      return (
        <span className="ios-app-tile">
          <svg width="27" height="27" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="12" r="10.5" fill="#29B6F6" />
            <path
              fill="#FFFFFF"
              d="M16.8 7.5 6.4 11.6c-.7.3-.7.7-.1.9l2.6.8 6.1-3.9c.3-.2.6-.1.3.1l-4.9 4.5-.2 2.7c.3 0 .4-.1.6-.3l1.3-1.2 2.7 2c.5.3.8.1 1-.5l1.7-8.2c.2-.7-.3-1.1-.8-.9z"
            />
          </svg>
        </span>
      );
    case 'notion':
      return (
        <span className="ios-app-tile">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <rect x="3.5" y="3.5" width="17" height="17" rx="3.8" fill="#F5F5F7" />
            <path d="M8.5 16V8h1.8l3.8 5.5V8h1.5v8h-1.8L10 10.5V16H8.5Z" fill="#141418" />
          </svg>
        </span>
      );
    case 'figma':
      return (
        <span className="ios-app-tile">
          <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true">
            <path fill="#F24E1E" d="M8 3h4v6H8a3 3 0 0 1 0-6Z" />
            <path fill="#FF7262" d="M12 3h4a3 3 0 0 1 0 6h-4V3Z" />
            <path fill="#A259FF" d="M8 9h4v6H8a3 3 0 0 1 0-6Z" />
            <path fill="#1ABCFE" d="M12 12a3 3 0 1 1 6 0 3 3 0 0 1-6 0Z" />
            <path fill="#0ACF83" d="M8 15h4v3a3 3 0 1 1-4-3Z" />
          </svg>
        </span>
      );
    default: {
      let host = '';
      try {
        host = new URL(item.url).hostname;
      } catch {
        host = '';
      }
      const letter = (item.title || host || '?').trim().charAt(0).toUpperCase();
      if (host && !imgFailed) {
        return (
          <span className="ios-app-tile">
            <img
              src={`https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=64`}
              alt=""
              width={24}
              height={24}
              style={{ borderRadius: 6 }}
              onError={() => setImgFailed(true)}
            />
          </span>
        );
      }
      return (
        <span className="ios-app-tile" style={{ fontWeight: 700, fontSize: 16, color: 'var(--text-1)' }}>
          {letter}
        </span>
      );
    }
  }
};
