import React from 'react';

interface MarketSymbolIconProps {
  id: string;
  sarfeKey?: string;
  nobitexPair?: string;
  label?: string;
  size?: number;
}

export const MarketSymbolIcon: React.FC<MarketSymbolIconProps> = ({
  id,
  sarfeKey,
  nobitexPair,
  label = '?',
  size = 22,
}) => {
  const uid = `mk-${id.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const key = (sarfeKey || nobitexPair || id).toLowerCase();

  // US Flag (USD)
  if (key.includes('usd1') || key === 'usd') {
    const clipId = `${uid}-us`;
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
        <defs>
          <clipPath id={clipId}>
            <circle cx="12" cy="12" r="11" />
          </clipPath>
        </defs>
        <g clipPath={`url(#${clipId})`}>
          <rect x="1" y="1" width="22" height="22" fill="#FFFFFF" />
          <rect x="1" y="1" width="22" height="2.4" fill="#D80027" />
          <rect x="1" y="5.6" width="22" height="2.4" fill="#D80027" />
          <rect x="1" y="10.2" width="22" height="2.4" fill="#D80027" />
          <rect x="1" y="14.8" width="22" height="2.4" fill="#D80027" />
          <rect x="1" y="19.4" width="22" height="2.6" fill="#D80027" />
          <rect x="1" y="1" width="11.2" height="11.6" fill="#0052B4" />
          <g fill="#FFFFFF">
            <circle cx="3.6" cy="3.5" r="0.8" />
            <circle cx="6.6" cy="3.5" r="0.8" />
            <circle cx="9.6" cy="3.5" r="0.8" />
            <circle cx="5.1" cy="6.2" r="0.8" />
            <circle cx="8.1" cy="6.2" r="0.8" />
            <circle cx="3.6" cy="8.9" r="0.8" />
            <circle cx="6.6" cy="8.9" r="0.8" />
            <circle cx="9.6" cy="8.9" r="0.8" />
          </g>
        </g>
        <circle cx="12" cy="12" r="11" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="0.7" />
      </svg>
    );
  }

  // European Union Flag (EUR)
  if (key.includes('eur')) {
    const stars = Array.from({ length: 12 }, (_, i) => {
      const a = (i * 30 - 90) * (Math.PI / 180);
      return { cx: 12 + Math.cos(a) * 6.5, cy: 12 + Math.sin(a) * 6.5 };
    });
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="11" fill="#1652D8" />
        {stars.map((s, idx) => (
          <circle key={idx} cx={s.cx} cy={s.cy} r="1.32" fill="#FFE047" />
        ))}
        <circle cx="12" cy="12" r="11" fill="none" stroke="rgba(255,255,255,0.34)" strokeWidth="0.75" />
      </svg>
    );
  }

  // UK Flag (GBP)
  if (key.includes('gbp')) {
    const clipId = `${uid}-gb`;
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
        <defs>
          <clipPath id={clipId}>
            <circle cx="12" cy="12" r="11" />
          </clipPath>
        </defs>
        <g clipPath={`url(#${clipId})`}>
          <rect x="1" y="1" width="22" height="22" fill="#012169" />
          <path d="M1 1l22 22M23 1L1 23" stroke="#FFFFFF" strokeWidth="4.2" />
          <path d="M1 1l22 22M23 1L1 23" stroke="#C8102E" strokeWidth="2.1" />
          <path d="M12 1v22M1 12h22" stroke="#FFFFFF" strokeWidth="6" />
          <path d="M12 1v22M1 12h22" stroke="#C8102E" strokeWidth="3.4" />
        </g>
        <circle cx="12" cy="12" r="11" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="0.7" />
      </svg>
    );
  }

  // UAE Flag (AED)
  if (key.includes('aed')) {
    const clipId = `${uid}-ae`;
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
        <defs>
          <clipPath id={clipId}>
            <circle cx="12" cy="12" r="11" />
          </clipPath>
        </defs>
        <g clipPath={`url(#${clipId})`}>
          <rect x="7" y="1" width="16" height="7.4" fill="#00732F" />
          <rect x="7" y="8.4" width="16" height="7.2" fill="#FFFFFF" />
          <rect x="7" y="15.6" width="16" height="7.4" fill="#16161A" />
          <rect x="1" y="1" width="6.8" height="22" fill="#FF0000" />
        </g>
        <circle cx="12" cy="12" r="11" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="0.7" />
      </svg>
    );
  }

  // Turkey Flag (TRY)
  if (key.includes('try')) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="11" fill="#E30A17" />
        <circle cx="10.6" cy="12" r="4.8" fill="#FFFFFF" />
        <circle cx="11.9" cy="12" r="3.85" fill="#E30A17" />
        <polygon
          points="15.7,12 17.5,12.6 16.4,14.1 16.4,12.2 17.5,13.4"
          fill="#FFFFFF"
          transform="translate(-1.2,-0.6)"
        />
        <circle cx="15.8" cy="12" r="1.45" fill="#FFFFFF" />
        <circle cx="12" cy="12" r="11" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="0.7" />
      </svg>
    );
  }

  // Canada Flag (CAD)
  if (key.includes('cad')) {
    const clipId = `${uid}-ca`;
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
        <defs>
          <clipPath id={clipId}>
            <circle cx="12" cy="12" r="11" />
          </clipPath>
        </defs>
        <g clipPath={`url(#${clipId})`}>
          <rect x="1" y="1" width="5.5" height="22" fill="#D80621" />
          <rect x="6.5" y="1" width="11" height="22" fill="#FFFFFF" />
          <rect x="17.5" y="1" width="5.5" height="22" fill="#D80621" />
          <path d="M12 6.6l1.3 2.7 2.4-.5-.9 2.4 1.8 1.2-1.4 1 .4 1.5-2.8-.4v2.6h-1.6v-2.6l-2.8.4.4-1.5-1.4-1 1.8-1.2-.9-2.4 2.4.5L12 6.6z" fill="#D80621" />
        </g>
        <circle cx="12" cy="12" r="11" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="0.7" />
      </svg>
    );
  }

  // Switzerland Flag (CHF)
  if (key.includes('chf')) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="11" fill="#D52B1E" />
        <rect x="10.2" y="6.2" width="3.6" height="11.6" rx="0.6" fill="#FFFFFF" />
        <rect x="6.2" y="10.2" width="11.6" height="3.6" rx="0.6" fill="#FFFFFF" />
        <circle cx="12" cy="12" r="11" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="0.7" />
      </svg>
    );
  }

  // Gold 18k / Emami Coin / Ounce
  if (key.includes('gol') || key.includes('emami') || key.includes('ounce') || key.includes('azadi')) {
    const gradId = `${uid}-gold`;
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
        <defs>
          <radialGradient id={gradId} cx="35%" cy="28%" r="74%">
            <stop offset="0%" stopColor="#FFF59D" />
            <stop offset="48%" stopColor="#FFE135" />
            <stop offset="100%" stopColor="#E6A100" />
          </radialGradient>
        </defs>
        <circle cx="12" cy="12" r="11" fill={`url(#${gradId})`} />
        <circle cx="12" cy="12" r="7.2" fill="none" stroke="rgba(170, 102, 0, 0.16)" strokeWidth="1" />
        <circle cx="12" cy="12" r="11" fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth="0.75" />
      </svg>
    );
  }

  // Tether (USDT)
  if (key.includes('usdt')) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="11" fill="#26A17B" />
        <path
          fill="#FFFFFF"
          d="M7.5 6.8h9v2.1h-3.3v1.6c2.6.15 4.5.68 4.5 1.32s-1.9 1.18-4.5 1.32v4.66h-2.4v-4.66c-2.6-.14-4.5-.68-4.5-1.32s1.9-1.17 4.5-1.32V8.9H7.5V6.8zm4.5 4.25c-2.05 0-3.7.36-3.7.8s1.65.8 3.7.8 3.7-.36 3.7-.8-1.65-.8-3.7-.8z"
        />
        <circle cx="12" cy="12" r="11" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="0.7" />
      </svg>
    );
  }

  // Bitcoin (BTC)
  if (key.includes('btc')) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="11" fill="#F7931A" />
        <path
          fill="#FFFFFF"
          d="M15.4 10.9c.25-1.6-1-2.45-2.65-3.02l.54-2.16-1.32-.33-.53 2.1c-.35-.09-.71-.17-1.06-.25l.53-2.12-1.32-.33-.54 2.16c-.29-.07-.57-.13-.84-.2l-1.82-.45-.35 1.4s.98.22.96.24c.53.13.63.48.61.76l-.61 2.46c.04.01.08.02.13.04l-.13-.03-.86 3.45c-.06.16-.23.4-.6.31.01.02-.96-.24-.96-.24l-.66 1.51 1.72.43c.32.08.63.16.94.24l-.55 2.19 1.32.33.54-2.16c.36.1.71.19 1.05.28l-.54 2.15 1.32.33.55-2.19c2.25.43 3.94.25 4.65-1.78.57-1.64-.03-2.58-1.21-3.19.86-.2 1.5-.76 1.67-1.92zm-3 4.2c-.41 1.64-3.18.75-4.08.53l.73-2.92c.9.22 3.78.67 3.35 2.39zm.41-4.22c-.37 1.49-2.68.73-3.43.55l.66-2.65c.75.18 3.16.53 2.77 2.1z"
        />
        <circle cx="12" cy="12" r="11" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="0.7" />
      </svg>
    );
  }

  // Ethereum (ETH)
  if (key.includes('eth')) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="11" fill="#627EEA" />
        <path fill="#FFFFFF" fillOpacity="0.92" d="M12 4.5 7.4 12.1 12 14.8l4.6-2.7L12 4.5z" />
        <path fill="#FFFFFF" fillOpacity="0.75" d="M12 15.8 7.4 13.1 12 19.5l4.6-6.4-4.6 2.7z" />
        <circle cx="12" cy="12" r="11" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="0.7" />
      </svg>
    );
  }

  // Toncoin (TON)
  if (key.includes('ton')) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="11" fill="#0098EA" />
        <path
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="1.65"
          strokeLinejoin="round"
          d="M7.6 8.2h8.8c.7 0 1.1.76.74 1.36L12 18.2 6.86 9.56C6.5 8.96 6.9 8.2 7.6 8.2z"
        />
        <line x1="12" y1="8.2" x2="12" y2="18.2" stroke="#FFFFFF" strokeWidth="1.5" />
        <circle cx="12" cy="12" r="11" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="0.7" />
      </svg>
    );
  }

  // Fallback badge for custom symbols
  const initial = (label || '?').trim().charAt(0).toUpperCase() || '$';
  return (
    <span
      style={{
        width: size,
        height: size,
        borderRadius: 999,
        background: 'rgba(255,255,255,0.14)',
        border: '1px solid rgba(255,255,255,0.22)',
        display: 'inline-grid',
        placeItems: 'center',
        fontSize: Math.round(size * 0.48),
        fontWeight: 700,
        color: '#FFFFFF',
      }}
      aria-hidden="true"
    >
      {initial}
    </span>
  );
};
