export type SupportedLanguage = 'en' | 'hi' | 'kn' | 'ta';

export type FocusMode = 'everything' | 'safety' | 'text' | 'ask';

export type VisionEngineMode = 'auto' | 'cloud' | 'offline';

export type VoiceEngineMode = 'studio' | 'device';

export type VoicePersona = 'Kore' | 'Zephyr' | 'Puck' | 'Charon';

export type ActiveTab = 'live' | 'history' | 'offline' | 'settings';

export type TextScale = 'normal' | 'large' | 'xlarge';

export interface DetectedObject {
  name: string;
  clockDirection: string;
  distance: string;
  note?: string;
  score?: number;
}

export interface BoundingBoxOverlay {
  label: string;
  clockDirection: string;
  distance: string;
  score: number;
  /** Normalized 0..1 coordinates relative to image dimensions */
  x: number;
  y: number;
  width: number;
  height: number;
  isHazard: boolean;
}

export interface NarrationEntry {
  id: string;
  sceneTitle: string;
  narration: string;
  hazardAlert: string;
  lighting: string;
  extractedText: string[];
  objects: DetectedObject[];
  language: SupportedLanguage;
  focusMode: FocusMode;
  engine: 'cloud-gemini' | 'offline-ondevice';
  latencyMs?: number;
  timestamp: number;
  question?: string;
}

export interface AppSettings {
  language: SupportedLanguage;
  visionMode: VisionEngineMode;
  voiceEngine: VoiceEngineMode;
  voicePersona: VoicePersona;
  speechRate: number;
  autoIntervalSec: number;
  earconsEnabled: boolean;
  hapticsEnabled: boolean;
  handsFreeVoice: boolean;
  sosContactName: string;
  sosPhoneNumber: string;
  textScale: TextScale;
  theme: 'dark' | 'light';
}

export interface SampleScene {
  id: string;
  titleKey: 'sampleStreet' | 'sampleDesk' | 'sampleCafe';
  imageUrl: string;
  alt: string;
}
