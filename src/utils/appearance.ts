import type { TaboSettings as Settings } from '../types/tabo';

const uiFonts = {
  peyda: 'Peyda, Inter, system-ui, sans-serif',
  vazir: 'Vazirmatn, Inter, system-ui, sans-serif',
  inter: 'Inter, Vazirmatn, system-ui, sans-serif',
  system: 'system-ui, Vazirmatn, sans-serif',
};
const clockFonts = {
  rounded: "ui-rounded, 'SF Pro Rounded', Nunito, Vazirmatn, system-ui, sans-serif",
  nunito: 'Nunito, Vazirmatn, system-ui, sans-serif',
  inter: uiFonts.inter,
  vazir: uiFonts.vazir,
};

export function applyAppearance(root: HTMLElement, settings: Settings) {
  const font = uiFonts[settings.uiFont ?? 'peyda'] ?? uiFonts.peyda;
  root.style.setProperty('--font-fa', font);
  root.style.setProperty('--font-en', font);
  root.style.setProperty('--font-clock', clockFonts[settings.clockFont ?? 'rounded'] ?? clockFonts.rounded);
  root.style.setProperty('--clock-scale', String(settings.clockScale ?? 1));
  root.style.setProperty('--dashboard-width', `${settings.dashboardWidth ?? 572}px`);
  root.style.setProperty('--widget-gap', `${settings.widgetGap ?? 14}px`);
}
