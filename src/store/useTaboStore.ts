import { create } from 'zustand';
import type {
  AiMessage,
  AiSettings,
  CalendarEvent,
  FocusState,
  MarketSymbol,
  ShortcutItem,
  SpaceConfig,
  TabId,
  TaboSettings,
  TaboState,
  TaskItem,
  WidgetInstance,
  WidgetSize,
  WidgetType,
} from '../types/tabo';
import { createInitialState, DEFAULT_MARKET_SYMBOLS, DEFAULT_WIDGETS, MARKET_PRESET_CATALOG } from './defaults';
import { getGregorianDateKey } from '../utils/date';
import { loadCachedStateSync, loadExtensionState, persistExtensionState, sendTimerMessage } from '../utils/storage';

interface UIState {
  isEditMode: boolean;
  isSettingsOpen: boolean;
  isCommandPaletteOpen: boolean;
  isWidgetGalleryOpen: boolean;
  pendingAiPrompt: string | null;
}

interface TaboActions {
  hydrateFromExtensionStorage: () => Promise<void>;
  setActiveTab: (tab: TabId) => void;
  setActiveSpace: (spaceId: string) => void;
  createSpace: (name: string) => void;
  renameSpace: (spaceId: string, name: string) => void;
  deleteSpace: (spaceId: string) => void;
  setSpaceWallpaper: (wallpaper: string) => void;

  updateSettings: (partial: Partial<TaboSettings>) => void;
  updateAiSettings: (partial: Partial<AiSettings>) => void;

  // Shortcuts
  addShortcut: (item: Omit<ShortcutItem, 'id'>, parentFolderId?: string) => void;
  updateShortcut: (id: string, patch: Partial<ShortcutItem>) => void;
  removeShortcut: (id: string) => void;
  reorderShortcuts: (fromIndex: number, toIndex: number) => void;

  // Widgets
  addWidget: (type: WidgetType) => void;
  removeWidget: (id: string) => void;
  resizeWidget: (id: string, size: WidgetSize) => void;
  reorderWidgets: (zone: 'side' | 'bottom', fromIndex: number, toIndex: number) => void;

  // Tasks
  addTask: (text: string) => void;
  toggleTask: (id: string) => void;
  editTask: (id: string, text: string) => void;
  removeTask: (id: string) => void;
  reorderTasks: (fromIndex: number, toIndex: number) => void;

  // Calendar events
  addCalendarEvent: (dateKey: string, title: string) => void;
  removeCalendarEvent: (id: string) => void;

  // Market
  addMarketSymbol: (sym: Omit<MarketSymbol, 'id'> & { id?: string }) => void;
  removeMarketSymbol: (id: string) => void;
  updateMarketPrices: (
    updates: Record<string, { price: number; changePct: number | null; changeAmount?: number | null }>
  ) => void;

  // Extra widget data
  setNotesText: (text: string) => void;
  toggleHabitToday: (id: string) => void;
  addHabit: (title: string) => void;

  // Focus timer
  adjustFocusMinutes: (delta: number) => void;
  toggleFocusRunning: (phaseLabel: string) => void;
  resetFocusTimer: () => void;
  setFocusMode: (mode: FocusState['mode']) => void;
  tickFocus: () => boolean;

  // Search & AI
  recordSearch: (query: string) => void;
  addAiMessage: (msg: Omit<AiMessage, 'id' | 'timestamp'>) => string;
  appendAiMessageContent: (id: string, chunk: string) => void;
  clearAiMessages: () => void;
  sendPromptToAi: (prompt: string) => void;
  consumePendingAiPrompt: () => string | null;

  // UI toggles
  setEditMode: (val: boolean) => void;
  setSettingsOpen: (val: boolean) => void;
  setCommandPaletteOpen: (val: boolean) => void;
  setWidgetGalleryOpen: (val: boolean) => void;

  // Import/Export
  importStateJson: (json: string) => boolean;
  exportStateJson: () => string;
  resetAll: () => void;
}

export type TaboStore = TaboState & UIState & TaboActions;

function resolveLanguageSettings(stored: Partial<TaboSettings> | undefined): Pick<TaboSettings, 'language' | 'languagePreferenceSet' | 'languageDefaultVersion'> {
  const hasSavedPreference =
    stored?.languageDefaultVersion === 3 && stored.languagePreferenceSet === true;
  const language = hasSavedPreference ? stored?.language : undefined;
  return {
    language: language || 'en',
    languagePreferenceSet: Boolean(language),
    languageDefaultVersion: 3,
  };
}

function extractPersisted(state: TaboStore): TaboState {
  return {
    activeTab: state.activeTab,
    activeSpaceId: state.activeSpaceId,
    spaces: state.spaces,
    tasks: state.tasks,
    lastTaskResetDate: state.lastTaskResetDate,
    calendarEvents: state.calendarEvents,
    marketSymbols: state.marketSymbols,
    notesText: state.notesText,
    habits: state.habits,
    worldClocks: state.worldClocks,
    aiMessages: state.aiMessages,
    aiSettings: state.aiSettings,
    recentSearches: state.recentSearches,
    focus: state.focus,
    settings: state.settings,
  };
}

const ALLOWED_WIDGET_TYPES = new Set<WidgetType>(['market', 'weather', 'calendar']);

function normalizeState(merged: TaboState): TaboState {
  const normalizedSpaces = (merged.spaces || []).map((sp) => {
    const existing = (sp.widgets || [])
      .filter((w) => ALLOWED_WIDGET_TYPES.has(w.type))
      .map((w, i) => ({ ...w, zone: 'bottom' as const, order: i }));
    const present = new Set(existing.map((w) => w.type));
    const widgets: WidgetInstance[] = [...existing];
    for (const def of DEFAULT_WIDGETS) {
      if (!present.has(def.type)) {
        widgets.push({ ...def, zone: 'bottom', id: `${def.id}-${sp.id}`, order: widgets.length });
      }
    }
    return { ...sp, widgets };
  });

  const hasLiveSources =
    Array.isArray(merged.marketSymbols) &&
    merged.marketSymbols.length > 0 &&
    merged.marketSymbols.every((m) => Boolean(m.source));

  const enrichedMarketSymbols = hasLiveSources
    ? merged.marketSymbols.map((m) => {
        const preset = MARKET_PRESET_CATALOG.find((p) => p.id === m.id);
        return preset ? { ...preset, ...m, ticker: m.ticker || preset.ticker } : m;
      })
    : DEFAULT_MARKET_SYMBOLS;

  return {
    ...merged,
    activeTab: 'home',
    spaces: normalizedSpaces.length > 0 ? normalizedSpaces : createInitialState().spaces,
    marketSymbols: enrichedMarketSymbols,
  };
}

function getHydratedInitial(): TaboState {
  const base = createInitialState();
  const cached = loadCachedStateSync<Partial<TaboState>>();
  if (!cached) return base;
  const merged: TaboState = {
    ...base,
    ...cached,
    activeTab: 'home',
    settings: {
      ...base.settings,
      ...(cached.settings || {}),
      ...resolveLanguageSettings(cached.settings),
      weatherLocation:
        cached.settings?.weatherLocation?.name === 'تهران'
          ? { ...cached.settings.weatherLocation, name: 'Tehran' }
          : cached.settings?.weatherLocation || base.settings.weatherLocation,
    },
    aiSettings: { ...base.aiSettings, ...(cached.aiSettings || {}) },
    focus: { ...base.focus, ...(cached.focus || {}) },
  };
  const today = getGregorianDateKey(new Date());
  if (merged.settings.tasksDailyReset && merged.lastTaskResetDate !== today) {
    merged.tasks = merged.tasks.map((t) => ({ ...t, done: false, dateKey: today }));
    merged.lastTaskResetDate = today;
  }
  return normalizeState(merged);
}

const initialPersisted = getHydratedInitial();

export const useTaboStore = create<TaboStore>((set, get) => {
  const commit = (updater: (s: TaboStore) => Partial<TaboStore>) => {
    set((prev) => {
      const nextPatch = updater(prev);
      const merged = { ...prev, ...nextPatch };
      persistExtensionState(extractPersisted(merged));
      return nextPatch;
    });
  };

  const updateActiveSpace = (fn: (space: SpaceConfig) => SpaceConfig) => {
    commit((s) => ({
      spaces: s.spaces.map((sp) => (sp.id === s.activeSpaceId ? fn(sp) : sp)),
    }));
  };

  return {
    ...initialPersisted,
    isEditMode: false,
    isSettingsOpen: false,
    isCommandPaletteOpen: false,
    isWidgetGalleryOpen: false,
    pendingAiPrompt: null,

    hydrateFromExtensionStorage: async () => {
      const extState = await loadExtensionState<Partial<TaboState>>();
      if (!extState) return;
      const base = createInitialState();
      const today = getGregorianDateKey(new Date());
      const merged: TaboState = {
        ...base,
        ...extState,
        activeTab: 'home',
        settings: {
          ...base.settings,
          ...(extState.settings || {}),
          ...resolveLanguageSettings(extState.settings),
          weatherLocation:
            extState.settings?.weatherLocation?.name === 'تهران'
              ? { ...extState.settings.weatherLocation, name: 'Tehran' }
              : extState.settings?.weatherLocation || base.settings.weatherLocation,
        },
        aiSettings: { ...base.aiSettings, ...(extState.aiSettings || {}) },
        focus: { ...base.focus, ...(extState.focus || {}) },
      };
      if (merged.settings.tasksDailyReset && merged.lastTaskResetDate !== today) {
        merged.tasks = merged.tasks.map((t) => ({ ...t, done: false, dateKey: today }));
        merged.lastTaskResetDate = today;
      }
      // Reconcile running timer against wall clock
      set(normalizeState(merged));
    },

    setActiveTab: (activeTab) => set({ activeTab }),

    setActiveSpace: (activeSpaceId) => commit(() => ({ activeSpaceId })),

    createSpace: (name) => {
      const base = createInitialState().spaces[0];
      const newSpace: SpaceConfig = {
        ...base,
        id: `space-${Date.now()}`,
        nameFa: name,
        nameEn: name,
      };
      commit((s) => ({
        spaces: [...s.spaces, newSpace],
        activeSpaceId: newSpace.id,
      }));
    },

    renameSpace: (spaceId, name) => {
      commit((s) => ({
        spaces: s.spaces.map((sp) =>
          sp.id === spaceId ? { ...sp, nameFa: name, nameEn: name } : sp
        ),
      }));
    },

    deleteSpace: (spaceId) => {
      commit((s) => {
        if (s.spaces.length <= 1) return {};
        const filtered = s.spaces.filter((sp) => sp.id !== spaceId);
        const nextActive = s.activeSpaceId === spaceId ? filtered[0].id : s.activeSpaceId;
        return { spaces: filtered, activeSpaceId: nextActive };
      });
    },

    setSpaceWallpaper: (wallpaper) => {
      updateActiveSpace((sp) => ({ ...sp, wallpaper }));
    },

    updateSettings: (partial) => {
      commit((s) => ({
        settings: {
          ...s.settings,
          ...partial,
          ...(partial.language !== undefined ? { languagePreferenceSet: true, languageDefaultVersion: 3 } : {}),
        },
      }));
    },

    updateAiSettings: (partial) => {
      commit((s) => ({ aiSettings: { ...s.aiSettings, ...partial } }));
    },

    addShortcut: (item, parentFolderId) => {
      const newItem: ShortcutItem = { ...item, id: `sc-${Date.now()}` };
      updateActiveSpace((sp) => {
        if (!parentFolderId) {
          return { ...sp, shortcuts: [...sp.shortcuts, newItem] };
        }
        return {
          ...sp,
          shortcuts: sp.shortcuts.map((sc) =>
            sc.id === parentFolderId
              ? { ...sc, isFolder: true, children: [...(sc.children || []), newItem] }
              : sc
          ),
        };
      });
    },

    updateShortcut: (id, patch) => {
      updateActiveSpace((sp) => ({
        ...sp,
        shortcuts: sp.shortcuts.map((sc) => (sc.id === id ? { ...sc, ...patch } : sc)),
      }));
    },

    removeShortcut: (id) => {
      updateActiveSpace((sp) => ({
        ...sp,
        shortcuts: sp.shortcuts.filter((sc) => sc.id !== id),
      }));
    },

    reorderShortcuts: (fromIndex, toIndex) => {
      updateActiveSpace((sp) => {
        const list = [...sp.shortcuts];
        if (fromIndex < 0 || toIndex < 0 || fromIndex >= list.length || toIndex >= list.length) {
          return sp;
        }
        const [moved] = list.splice(fromIndex, 1);
        list.splice(toIndex, 0, moved);
        return { ...sp, shortcuts: list };
      });
    },

    addWidget: (type) => {
      updateActiveSpace((sp) => {
        const zone: 'side' | 'bottom' = type === 'focus' || type === 'market' ? 'side' : 'bottom';
        const zoneWidgets = sp.widgets.filter((w) => w.zone === zone);
        const widget: WidgetInstance = {
          id: `w-${type}-${Date.now()}`,
          type,
          size: 'M',
          zone,
          order: zoneWidgets.length,
        };
        return { ...sp, widgets: [...sp.widgets, widget] };
      });
    },

    removeWidget: (id) => {
      updateActiveSpace((sp) => ({
        ...sp,
        widgets: sp.widgets.filter((w) => w.id !== id),
      }));
    },

    resizeWidget: (id, size) => {
      updateActiveSpace((sp) => ({
        ...sp,
        widgets: sp.widgets.map((w) => (w.id === id ? { ...w, size } : w)),
      }));
    },

    reorderWidgets: (zone, fromIndex, toIndex) => {
      updateActiveSpace((sp) => {
        const zoneList = sp.widgets.filter((w) => w.zone === zone).sort((a, b) => a.order - b.order);
        if (fromIndex < 0 || toIndex < 0 || fromIndex >= zoneList.length || toIndex >= zoneList.length) {
          return sp;
        }
        const [moved] = zoneList.splice(fromIndex, 1);
        zoneList.splice(toIndex, 0, moved);
        const reordered = zoneList.map((w, idx) => ({ ...w, order: idx }));
        const others = sp.widgets.filter((w) => w.zone !== zone);
        return { ...sp, widgets: [...others, ...reordered] };
      });
    },

    addTask: (text) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      const item: TaskItem = {
        id: `t-${Date.now()}`,
        text: trimmed,
        done: false,
        dateKey: getGregorianDateKey(new Date()),
      };
      commit((s) => ({ tasks: [...s.tasks, item] }));
    },

    toggleTask: (id) => {
      commit((s) => ({
        tasks: s.tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)),
      }));
    },

    editTask: (id, text) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      commit((s) => ({
        tasks: s.tasks.map((t) => (t.id === id ? { ...t, text: trimmed } : t)),
      }));
    },

    removeTask: (id) => {
      commit((s) => ({ tasks: s.tasks.filter((t) => t.id !== id) }));
    },

    reorderTasks: (fromIndex, toIndex) => {
      commit((s) => {
        const list = [...s.tasks];
        if (fromIndex < 0 || toIndex < 0 || fromIndex >= list.length || toIndex >= list.length) return {};
        const [moved] = list.splice(fromIndex, 1);
        list.splice(toIndex, 0, moved);
        return { tasks: list };
      });
    },

    addCalendarEvent: (dateKey, title) => {
      const trimmed = title.trim();
      if (!trimmed) return;
      const ev: CalendarEvent = { id: `ev-${Date.now()}`, dateKey, title: trimmed };
      commit((s) => ({ calendarEvents: [...s.calendarEvents, ev] }));
    },

    removeCalendarEvent: (id) => {
      commit((s) => ({ calendarEvents: s.calendarEvents.filter((e) => e.id !== id) }));
    },

    addMarketSymbol: (sym) => {
      commit((s) => {
        const nextId = sym.id || `sym-${Date.now()}`;
        if (s.marketSymbols.some((m) => m.id === nextId)) return {};
        const newSym: MarketSymbol = { ...sym, id: nextId };
        return { marketSymbols: [...s.marketSymbols, newSym] };
      });
    },

    removeMarketSymbol: (id) => {
      commit((s) => ({ marketSymbols: s.marketSymbols.filter((m) => m.id !== id) }));
    },

    updateMarketPrices: (updates) => {
      commit((s) => ({
        marketSymbols: s.marketSymbols.map((m) =>
          updates[m.id]
            ? {
                ...m,
                price: updates[m.id].price,
                changePct: updates[m.id].changePct,
                changeAmount:
                  updates[m.id].changeAmount !== undefined
                    ? updates[m.id].changeAmount
                    : m.changeAmount ?? null,
              }
            : m
        ),
      }));
    },

    setNotesText: (notesText) => commit(() => ({ notesText })),

    toggleHabitToday: (id) => {
      const today = getGregorianDateKey(new Date());
      commit((s) => ({
        habits: s.habits.map((h) => {
          if (h.id !== id) return h;
          const has = h.completedDays.includes(today);
          return {
            ...h,
            completedDays: has
              ? h.completedDays.filter((d) => d !== today)
              : [...h.completedDays, today],
          };
        }),
      }));
    },

    addHabit: (title) => {
      const trimmed = title.trim();
      if (!trimmed) return;
      commit((s) => ({
        habits: [...s.habits, { id: `h-${Date.now()}`, title: trimmed, completedDays: [] }],
      }));
    },

    adjustFocusMinutes: (delta) => {
      commit((s) => {
        if (s.focus.isRunning) return {};
        const nextMins = Math.max(1, Math.min(90, s.focus.durationMinutes + delta));
        return {
          focus: {
            ...s.focus,
            durationMinutes: nextMins,
            remainingSeconds: nextMins * 60,
          },
        };
      });
    },

    toggleFocusRunning: (phaseLabel) => {
      commit((s) => {
        if (s.focus.isRunning) {
          const remaining = s.focus.endTime
            ? Math.max(1, Math.ceil((s.focus.endTime - Date.now()) / 1000))
            : s.focus.remainingSeconds;
          sendTimerMessage('TABO_CLEAR_TIMER');
          return {
            focus: { ...s.focus, isRunning: false, endTime: null, remainingSeconds: remaining },
          };
        }
        const secs = s.focus.remainingSeconds > 0 ? s.focus.remainingSeconds : s.focus.durationMinutes * 60;
        const endTime = Date.now() + secs * 1000;
        sendTimerMessage('TABO_SET_TIMER', { endTime, phaseLabel });
        return {
          focus: { ...s.focus, isRunning: true, remainingSeconds: secs, endTime },
        };
      });
    },

    resetFocusTimer: () => {
      sendTimerMessage('TABO_CLEAR_TIMER');
      commit((s) => ({
        focus: {
          ...s.focus,
          isRunning: false,
          endTime: null,
          remainingSeconds: s.focus.durationMinutes * 60,
        },
      }));
    },

    setFocusMode: (mode) => {
      sendTimerMessage('TABO_CLEAR_TIMER');
      const defaultMins = mode === 'focus' ? 25 : mode === 'shortBreak' ? 5 : 15;
      commit((s) => ({
        focus: {
          ...s.focus,
          mode,
          durationMinutes: defaultMins,
          remainingSeconds: defaultMins * 60,
          isRunning: false,
          endTime: null,
        },
      }));
    },

    tickFocus: () => {
      const s = get();
      if (!s.focus.isRunning || !s.focus.endTime) return false;
      const remaining = Math.max(0, Math.ceil((s.focus.endTime - Date.now()) / 1000));
      if (remaining > 0) {
        if (remaining !== s.focus.remainingSeconds) {
          set({ focus: { ...s.focus, remainingSeconds: remaining } });
        }
        return false;
      }
      // Completed! Cycle focus -> shortBreak / longBreak -> focus
      sendTimerMessage('TABO_CLEAR_TIMER');
      const nextCount = s.focus.mode === 'focus' ? s.focus.completedPomodoros + 1 : s.focus.completedPomodoros;
      const nextMode: FocusState['mode'] =
        s.focus.mode === 'focus' ? (nextCount % 4 === 0 ? 'longBreak' : 'shortBreak') : 'focus';
      const nextMins = nextMode === 'focus' ? 25 : nextMode === 'shortBreak' ? 5 : 15;
      commit(() => ({
        focus: {
          mode: nextMode,
          durationMinutes: nextMins,
          remainingSeconds: nextMins * 60,
          isRunning: false,
          endTime: null,
          completedPomodoros: nextCount,
        },
      }));
      return true;
    },

    recordSearch: (query) => {
      const trimmed = query.trim();
      if (!trimmed) return;
      commit((s) => ({
        recentSearches: [trimmed, ...s.recentSearches.filter((q) => q !== trimmed)].slice(0, 8),
      }));
    },

    addAiMessage: (msg) => {
      const id = `ai-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const full: AiMessage = { ...msg, id, timestamp: Date.now() };
      commit((s) => ({ aiMessages: [...s.aiMessages, full] }));
      return id;
    },

    appendAiMessageContent: (id, chunk) => {
      commit((s) => ({
        aiMessages: s.aiMessages.map((m) => (m.id === id ? { ...m, content: m.content + chunk } : m)),
      }));
    },

    clearAiMessages: () => commit(() => ({ aiMessages: [] })),

    sendPromptToAi: (prompt) => {
      set({ activeTab: 'ai', pendingAiPrompt: prompt });
    },

    consumePendingAiPrompt: () => {
      const p = get().pendingAiPrompt;
      if (p) set({ pendingAiPrompt: null });
      return p;
    },

    setEditMode: (isEditMode) => set({ isEditMode }),
    setSettingsOpen: (isSettingsOpen) => set({ isSettingsOpen }),
    setCommandPaletteOpen: (isCommandPaletteOpen) => set({ isCommandPaletteOpen }),
    setWidgetGalleryOpen: (isWidgetGalleryOpen) => set({ isWidgetGalleryOpen }),

    importStateJson: (json) => {
      try {
        const parsed = JSON.parse(json) as Partial<TaboState>;
        if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.spaces)) return false;
        const base = createInitialState();
        const next: TaboState = {
          ...base,
          ...parsed,
          settings: { ...base.settings, ...(parsed.settings || {}) },
          aiSettings: { ...base.aiSettings, ...(parsed.aiSettings || {}) },
          focus: { ...base.focus, ...(parsed.focus || {}) },
        };
        persistExtensionState(next);
        set(next);
        return true;
      } catch {
        return false;
      }
    },

    exportStateJson: () => JSON.stringify(extractPersisted(get()), null, 2),

    resetAll: () => {
      const fresh = createInitialState();
      persistExtensionState(fresh);
      set(fresh);
    },
  };
});
