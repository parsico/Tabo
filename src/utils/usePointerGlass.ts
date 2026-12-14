import type React from 'react';

type PendingMove = { x: number; y: number; scheduled: boolean };
const pendingMoves = new WeakMap<HTMLElement, PendingMove>();

export function handleGlassPointerMove(e: React.PointerEvent<HTMLElement>): void {
  if (document.hidden || document.documentElement.dataset.performance === 'light') return;
  const el = e.currentTarget;
  let pending = pendingMoves.get(el);
  if (!pending) {
    pending = { x: e.clientX, y: e.clientY, scheduled: false };
    pendingMoves.set(el, pending);
  }
  pending.x = e.clientX;
  pending.y = e.clientY;
  if (pending.scheduled) return;
  pending.scheduled = true;
  requestAnimationFrame(() => {
    pendingMoves.delete(el);
    if (document.hidden || !el.isConnected || document.documentElement.dataset.performance === 'light') return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${((pending!.x - rect.left) / Math.max(1, rect.width) * 100).toFixed(1)}%`);
    el.style.setProperty('--my', `${((pending!.y - rect.top) / Math.max(1, rect.height) * 100).toFixed(1)}%`);
  });
}
