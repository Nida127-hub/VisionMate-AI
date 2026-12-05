import { AppSettings, NarrationEntry } from '../types';

const SETTINGS_KEY = 'drishti_settings_v1';
const HISTORY_KEY = 'drishti_history_v1';
const MAX_HISTORY_ITEMS = 40;

export const DEFAULT_SETTINGS: AppSettings = {
  language: 'en',
  visionMode: 'auto',
  voiceEngine: 'device',
  voicePersona: 'Kore',
  speechRate: 1.05,
  autoIntervalSec: 1,
  earconsEnabled: true,
  hapticsEnabled: true,
  handsFreeVoice: true,
  sosContactName: 'Emergency Helpline',
  sosPhoneNumber: '112',
  textScale: 'large',
  theme: 'dark',
};

export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    return { ...DEFAULT_SETTINGS, ...parsed };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: AppSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadHistory(): NarrationEntry[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as NarrationEntry[]) : [];
  } catch {
    return [];
  }
}

export function saveHistory(entries: NarrationEntry[]): void {
  try {
    localStorage.setItem(
      HISTORY_KEY,
      JSON.stringify(entries.slice(0, MAX_HISTORY_ITEMS))
    );
  } catch {
    // Ignore storage quota errors
  }
}

export function clearStoredHistory(): void {
  try {
    localStorage.removeItem(HISTORY_KEY);
  } catch {
    // Ignore
  }
}
