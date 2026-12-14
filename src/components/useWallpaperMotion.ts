export function attachWallpaperMotion(image: HTMLDivElement | null) {
  if (!image) return;
  const media = window.matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)');
  let frame = 0;
  let listening = false;
  let x = 0;
  let y = 0;

  const reset = () => {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    image.style.transform = '';
  };
  const move = (event: MouseEvent) => {
    x = ((event.clientX / window.innerWidth) - 0.5) * 16;
    y = ((event.clientY / window.innerHeight) - 0.5) * 16;
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      image.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    });
  };
  const syncListeners = () => {
    const shouldListen = media.matches && !document.hidden;
    if (shouldListen === listening) return;
    listening = shouldListen;
    if (listening) window.addEventListener('mousemove', move, { passive: true });
    else {
      window.removeEventListener('mousemove', move);
      reset();
    }
  };

  window.addEventListener('blur', reset);
  document.addEventListener('visibilitychange', syncListeners);
  media.addEventListener('change', syncListeners);
  syncListeners();
  return () => {
    window.removeEventListener('blur', reset);
    document.removeEventListener('visibilitychange', syncListeners);
    media.removeEventListener('change', syncListeners);
    if (listening) window.removeEventListener('mousemove', move);
    reset();
  };
}
