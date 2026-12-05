import { useCallback, useEffect, useRef, useState } from 'react';
import { SupportedLanguage } from '../types';
import { LANGUAGES } from '../i18n/translations';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: SpeechRecognitionResultLike;
  };
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface SpeechRecognitionInstance {
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  lang: string;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onstart: (() => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionInstance;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  return (
    (window as unknown as { SpeechRecognition?: SpeechRecognitionCtor })
      .SpeechRecognition ||
    (window as unknown as { webkitSpeechRecognition?: SpeechRecognitionCtor })
      .webkitSpeechRecognition ||
    null
  );
}

export interface UseHandsFreeVoiceOptions {
  enabled: boolean;
  paused: boolean;
  language: SupportedLanguage;
  onCommandTranscript: (transcript: string) => void;
}

export function useHandsFreeVoice({
  enabled,
  paused,
  language,
  onCommandTranscript,
}: UseHandsFreeVoiceOptions) {
  const [supported] = useState(() => getSpeechRecognitionCtor() !== null);
  const [isListening, setIsListening] = useState(false);
  const [needsGesture, setNeedsGesture] = useState(false);
  const [permissionDenied, setPermissionDenied] = useState(false);
  const [lastHeard, setLastHeard] = useState('');
  const [interimHeard, setInterimHeard] = useState('');

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const restartTimerRef = useRef<number | null>(null);
  const shouldKeepRunningRef = useRef(false);
  const onCommandRef = useRef(onCommandTranscript);
  const lastTranscriptTimeRef = useRef(0);
  const lastTranscriptTextRef = useRef('');

  useEffect(() => {
    onCommandRef.current = onCommandTranscript;
  }, [onCommandTranscript]);

  const clearRestartTimer = useCallback(() => {
    if (restartTimerRef.current !== null) {
      window.clearTimeout(restartTimerRef.current);
      restartTimerRef.current = null;
    }
  }, []);

  const stopRecognition = useCallback(() => {
    clearRestartTimer();
    const rec = recognitionRef.current;
    recognitionRef.current = null;
    if (rec) {
      rec.onstart = null;
      rec.onresult = null;
      rec.onerror = null;
      rec.onend = null;
      try {
        rec.abort();
      } catch {
        // Ignore stop errors
      }
    }
    setIsListening(false);
    setInterimHeard('');
  }, [clearRestartTimer]);

  const startRecognition = useCallback(() => {
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor || !shouldKeepRunningRef.current) return;

    stopRecognition();

    const rec = new Ctor();
    const langMeta = LANGUAGES.find((l) => l.code === language);
    rec.lang = langMeta?.bcp47 ?? 'en-IN';
    rec.continuous = true;
    rec.interimResults = true;
    rec.maxAlternatives = 1;

    rec.onstart = () => {
      setIsListening(true);
      setNeedsGesture(false);
      setPermissionDenied(false);
    };

    rec.onresult = (event: SpeechRecognitionEventLike) => {
      let interim = '';
      let finalChunk = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const res = event.results[i];
        const text = res?.[0]?.transcript?.trim() ?? '';
        if (!text) continue;
        if (res.isFinal) {
          finalChunk += (finalChunk ? ' ' : '') + text;
        } else {
          interim += (interim ? ' ' : '') + text;
        }
      }

      setInterimHeard(interim);

      if (finalChunk) {
        const now = Date.now();
        // Deduplicate rapid duplicate emissions from mobile browsers
        if (
          finalChunk.toLowerCase() === lastTranscriptTextRef.current &&
          now - lastTranscriptTimeRef.current < 1500
        ) {
          return;
        }
        lastTranscriptTextRef.current = finalChunk.toLowerCase();
        lastTranscriptTimeRef.current = now;
        setLastHeard(finalChunk);
        setInterimHeard('');
        onCommandRef.current(finalChunk);
      }
    };

    rec.onerror = (event: SpeechRecognitionErrorEventLike) => {
      const code = event?.error || '';
      if (code === 'not-allowed' || code === 'service-not-allowed') {
        setPermissionDenied(true);
        setNeedsGesture(true);
        setIsListening(false);
        shouldKeepRunningRef.current = false;
        return;
      }
      if (code === 'aborted') {
        setIsListening(false);
        return;
      }
      // Transient errors ('no-speech', 'network', 'audio-capture') auto-recover in onend
    };

    rec.onend = () => {
      setIsListening(false);
      setInterimHeard('');
      if (shouldKeepRunningRef.current) {
        clearRestartTimer();
        restartTimerRef.current = window.setTimeout(() => {
          if (shouldKeepRunningRef.current) {
            startRecognition();
          }
        }, 300);
      }
    };

    recognitionRef.current = rec;
    try {
      rec.start();
    } catch {
      setNeedsGesture(true);
      setIsListening(false);
    }
  }, [clearRestartTimer, language, stopRecognition]);

  // Synchronize recognition lifecycle with enabled, paused (while Drishti speaks), and language
  useEffect(() => {
    if (!supported) return;

    if (!enabled || paused) {
      shouldKeepRunningRef.current = false;
      stopRecognition();
      return;
    }

    shouldKeepRunningRef.current = true;
    startRecognition();

    return () => {
      shouldKeepRunningRef.current = false;
      stopRecognition();
    };
  }, [enabled, paused, language, supported, startRecognition, stopRecognition]);

  // Allow any single tap/keypress anywhere on the screen to unlock the mic if browser blocked auto-start
  useEffect(() => {
    if (!supported || !enabled || !needsGesture || permissionDenied) return;

    const unlock = () => {
      if (!enabled || paused) return;
      shouldKeepRunningRef.current = true;
      startRecognition();
    };

    window.addEventListener('pointerdown', unlock, { once: true });
    window.addEventListener('keydown', unlock, { once: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, [enabled, needsGesture, paused, permissionDenied, startRecognition, supported]);

  const manualActivate = useCallback(() => {
    setPermissionDenied(false);
    setNeedsGesture(false);
    shouldKeepRunningRef.current = true;
    startRecognition();
  }, [startRecognition]);

  return {
    supported,
    isListening,
    needsGesture,
    permissionDenied,
    lastHeard,
    interimHeard,
    manualActivate,
  };
}
