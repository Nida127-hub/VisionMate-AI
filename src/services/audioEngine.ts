import { SupportedLanguage, VoiceEngineMode, VoicePersona } from '../types';
import { LANGUAGES } from '../i18n/translations';

let activeAudioEl: HTMLAudioElement | null = null;
let audioCtx: AudioContext | null = null;
let speechGenerationId = 0;
let activeSirenInterval: number | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (Ctx) {
      audioCtx = new Ctx();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export type EarconType = 'scan' | 'ready' | 'hazard' | 'switch' | 'stop' | 'sos';

/**
 * Tactile audio earcons generated locally via Web Audio API (100% offline-capable).
 */
export function playEarcon(type: EarconType, enabled = true): void {
  if (!enabled && type !== 'sos') return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const playTone = (
    freq: number,
    startOffset: number,
    duration: number,
    gainPeak = 0.09,
    wave: OscillatorType = 'sine'
  ) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(freq, now + startOffset);
    gain.gain.setValueAtTime(0.0001, now + startOffset);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + startOffset + 0.015);
    gain.gain.exponentialRampToValueAtTime(
      0.0001,
      now + startOffset + duration
    );
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + startOffset);
    osc.stop(now + startOffset + duration + 0.02);
  };

  if (type === 'scan') {
    playTone(523.25, 0, 0.07, 0.06);
    playTone(659.25, 0.06, 0.08, 0.06);
  } else if (type === 'ready') {
    playTone(587.33, 0, 0.07, 0.05);
    playTone(880, 0.06, 0.1, 0.05);
  } else if (type === 'hazard') {
    playTone(440, 0, 0.11, 0.13, 'triangle');
    playTone(440, 0.14, 0.12, 0.13, 'triangle');
  } else if (type === 'switch') {
    playTone(740, 0, 0.06, 0.05);
  } else if (type === 'stop') {
    playTone(392, 0, 0.09, 0.05);
  } else if (type === 'sos') {
    // Urgent high-attention SOS pulse
    playTone(880, 0, 0.18, 0.22, 'sawtooth');
    playTone(660, 0.2, 0.18, 0.22, 'sawtooth');
    playTone(880, 0.4, 0.18, 0.22, 'sawtooth');
  }
}

export function startSOSSiren(): void {
  stopSOSSiren();
  playEarcon('sos', true);
  activeSirenInterval = window.setInterval(() => {
    playEarcon('sos', true);
  }, 900);
}

export function stopSOSSiren(): void {
  if (activeSirenInterval !== null) {
    window.clearInterval(activeSirenInterval);
    activeSirenInterval = null;
  }
}

export function triggerHaptic(pattern: number | number[], enabled = true): void {
  if (!enabled) return;
  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    try {
      navigator.vibrate(pattern);
    } catch {
      // Ignore unsupported browsers
    }
  }
}

export function stopSpeaking(): void {
  speechGenerationId++;
  if (activeAudioEl) {
    activeAudioEl.pause();
    activeAudioEl.src = '';
    activeAudioEl = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore cancellation errors
    }
  }
}

function pickBestSystemVoice(
  lang: SupportedLanguage
): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return null;
  }
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  const meta = LANGUAGES.find((l) => l.code === lang);
  const targetBcp47 = (meta?.bcp47 ?? 'en-IN').toLowerCase();
  const shortPrefix = lang.toLowerCase();

  return (
    voices.find((v) => v.lang.toLowerCase() === targetBcp47) ||
    voices.find((v) => v.lang.toLowerCase().startsWith(shortPrefix)) ||
    voices.find((v) => v.lang.toLowerCase().startsWith('en')) ||
    voices[0] ||
    null
  );
}

function speakViaDevice(
  text: string,
  language: SupportedLanguage,
  rate: number,
  genId: number,
  onStart?: () => void,
  onEnd?: () => void
): Promise<void> {
  return new Promise((resolve) => {
    if (
      genId !== speechGenerationId ||
      typeof window === 'undefined' ||
      !('speechSynthesis' in window)
    ) {
      onEnd?.();
      resolve();
      return;
    }

    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(watchdog);
      if (genId === speechGenerationId) onEnd?.();
      resolve();
    };

    // Safety watchdog so Chrome's speechSynthesis bug (where onend never fires in iframes)
    // NEVER locks isSpeaking or freezes hands-free voice listening!
    const estimatedMs = Math.max(2500, Math.min(18000, text.length * 85));
    const watchdog = window.setTimeout(finish, estimatedMs);

    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }

    const utterance = new SpeechSynthesisUtterance(text);
    const meta = LANGUAGES.find((l) => l.code === language);
    utterance.lang = meta?.bcp47 ?? 'en-IN';
    utterance.rate = Math.max(0.75, Math.min(1.6, rate));
    const voice = pickBestSystemVoice(language);
    if (voice) {
      utterance.voice = voice;
    }

    utterance.onstart = () => {
      if (genId === speechGenerationId && !settled) onStart?.();
    };
    utterance.onend = finish;
    utterance.onerror = finish;

    try {
      window.speechSynthesis.speak(utterance);
    } catch {
      finish();
    }
  });
}

export interface SpeakOptions {
  text: string;
  language: SupportedLanguage;
  voiceEngine: VoiceEngineMode;
  voicePersona: VoicePersona;
  rate: number;
  isOnline: boolean;
  onStart?: () => void;
  onEnd?: () => void;
}

/**
 * Speaks narration aloud immediately. Uses instant on-device Web Speech by default
 * for zero latency, or Gemini Studio TTS when explicitly chosen (with strict 4.5s timeout
 * and seamless instant fallback to device speech).
 */
export async function speakNarration(options: SpeakOptions): Promise<void> {
  const {
    text,
    language,
    voiceEngine,
    voicePersona,
    rate,
    isOnline,
    onStart,
    onEnd,
  } = options;

  if (!text.trim()) return;

  stopSpeaking();
  const currentGen = speechGenerationId;

  const useStudioVoice = voiceEngine === 'studio' && isOnline;

  if (useStudioVoice) {
    try {
      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), 4500);
      const res = await fetch('/api/speech/synthesize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text,
          language,
          voiceName: voicePersona,
        }),
        signal: controller.signal,
      });
      window.clearTimeout(timeoutId);

      if (currentGen !== speechGenerationId) return;

      const contentType = res.headers.get('content-type') || '';
      if (res.ok && contentType.includes('application/json')) {
        const data = (await res.json()) as {
          audioBase64?: string;
          mimeType?: string;
        };
        if (data.audioBase64 && currentGen === speechGenerationId) {
          await new Promise<void>((resolve) => {
            const audio = new Audio(
              `data:${data.mimeType || 'audio/wav'};base64,${data.audioBase64}`
            );
            audio.playbackRate = Math.max(0.75, Math.min(1.5, rate));
            activeAudioEl = audio;

            audio.onplay = () => {
              if (currentGen === speechGenerationId) onStart?.();
            };
            audio.onended = () => {
              if (activeAudioEl === audio) activeAudioEl = null;
              if (currentGen === speechGenerationId) onEnd?.();
              resolve();
            };
            audio.onerror = () => {
              if (activeAudioEl === audio) activeAudioEl = null;
              speakViaDevice(text, language, rate, currentGen, onStart, onEnd).then(
                resolve
              );
            };

            audio.play().catch(() => {
              if (activeAudioEl === audio) activeAudioEl = null;
              speakViaDevice(text, language, rate, currentGen, onStart, onEnd).then(
                resolve
              );
            });
          });
          return;
        }
      }
    } catch {
      // Seamless fallback to instant local speech synthesis
    }
  }

  if (currentGen !== speechGenerationId) return;
  await speakViaDevice(text, language, rate, currentGen, onStart, onEnd);
}
