export type Language = 'fa' | 'en';
export type ThemeMode = 'dark' | 'light' | 'auto';
export type TabId = 'home' | 'ai' | 'studio';
export type SearchEngineId = 'google' | 'bing' | 'duckduckgo' | 'brave';
export type WidgetType =
  | 'focus'
  | 'market'
  | 'weather'
  | 'calendar'
  | 'tasks'
  | 'notes'
  | 'quicklinks'
  | 'bookmarks'
  | 'recenttabs'
  | 'habits'
  | 'worldclock'
  | 'quote';

export type WidgetSize = 'S' | 'M' | 'L';

export interface ShortcutItem {
  id: string;
  title: string;
  url: string;
  iconKey?: string;
  isFolder?: boolean;
  children?: ShortcutItem[];
}

export interface WidgetInstance {
  id: string;
  type: WidgetType;
  size: WidgetSize;
  zone: 'side' | 'bottom';
  order: number;
}

export interface TaskItem {
  id: string;
  text: string;
  done: boolean;
  dateKey: string;
}

export interface CalendarEvent {
  id: string;
  dateKey: string; // YYYY-MM-DD (Gregorian canonical key)
  title: string;
}

export interface MarketSymbol {
  id: string;
  labelFa: string;
  labelEn: string;
  ticker?: string;
  prefix?: string;
  unitFa?: string;
  unitEn?: string;
  price: number;
  changePct: number | null;
  changeAmount?: number | null;
  source?: 'sarfe' | 'nobitex' | 'custom';
  sarfeKey?: string;
  nobitexPair?: string;
  rlsToToman?: boolean;
  decimals?: number;
}

export interface HabitItem {
  id: string;
  title: string;
  completedDays: string[];
}

export interface WorldClockCity {
  id: string;
  labelFa: string;
  labelEn: string;
  timeZone: string;
}

export interface SpaceConfig {
  id: string;
  nameFa: string;
  nameEn: string;
  wallpaper: string;
  shortcuts: ShortcutItem[];
  widgets: WidgetInstance[];
}

export interface AiMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

export interface AiSettings {
  provider: 'openai' | 'anthropic' | 'gemini' | 'custom';
  apiKey: string;
  model: string;
  baseUrl: string;
}

export interface WeatherLocation {
  name: string;
  latitude: number;
  longitude: number;
}

export interface FocusState {
  mode: 'focus' | 'shortBreak' | 'longBreak';
  durationMinutes: number;
  remainingSeconds: number;
  isRunning: boolean;
  endTime: number | null;
  completedPomodoros: number;
}

export interface TaboSettings {
  language: Language;
  languagePreferenceSet?: boolean;
  languageDefaultVersion?: 3;
  theme: ThemeMode;
  accentColor: string;
  blurStrength: number;
  glassOpacity: number;
  uiFont?: 'peyda' | 'vazir' | 'inter' | 'system';
  clockFont?: 'rounded' | 'nunito' | 'inter' | 'vazir';
  clockScale?: number;
  dashboardWidth?: number;
  widgetGap?: number;
  wallpaperPosition?: 'center' | 'top' | 'bottom';
  radiusScale: number;
  wallpaperMotion?: boolean;
  lightweightEffects?: boolean;
  wallpaperBlur: number;
  wallpaperDim: number;
  hour12: boolean;
  showSeconds: boolean;
  digitSystem: 'persian' | 'latin';
  calendarSystem: 'jalali' | 'gregorian';
  clockWeight: 700 | 800;
  searchEngine: SearchEngineId;
  weatherUnit: 'C' | 'F';
  weatherLocation: WeatherLocation;
  tasksDailyReset: boolean;
  marketSource: 'live' | 'static';
  minimalMode: boolean;
  userName: string;
}

export interface TaboState {
  activeTab: TabId;
  activeSpaceId: string;
  spaces: SpaceConfig[];
  tasks: TaskItem[];
  lastTaskResetDate: string;
  calendarEvents: CalendarEvent[];
  marketSymbols: MarketSymbol[];
  notesText: string;
  habits: HabitItem[];
  worldClocks: WorldClockCity[];
  aiMessages: AiMessage[];
  aiSettings: AiSettings;
  recentSearches: string[];
  focus: FocusState;
  settings: TaboSettings;
}
