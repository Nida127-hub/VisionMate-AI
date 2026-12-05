import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Camera,
  Eye,
  History,
  WifiOff,
  Settings as SettingsIcon,
  Play,
  Square,
  Loader2,
  Send,
  HardDriveDownload,
  Volume2,
  VolumeX,
  Mic,
  MicOff,
  PhoneCall,
} from 'lucide-react';
import {
  ActiveTab,
  AppSettings,
  BoundingBoxOverlay,
  FocusMode,
  NarrationEntry,
  SampleScene,
  SupportedLanguage,
  VisionEngineMode,
} from './types';
import { LANGUAGES, UI_STRINGS } from './i18n/translations';
import { SAMPLE_SCENES } from './data/sampleScenes';
import {
  clearStoredHistory,
  loadHistory,
  loadSettings,
  saveHistory,
  saveSettings,
} from './services/storage';
import {
  computeFrameDiff,
  computeFrameSignature,
  isOfflineModelLoaded,
  preloadOfflineVisionModel,
  runOfflineVisionAnalysis,
} from './services/offlineVision';
import {
  playEarcon,
  speakNarration,
  stopSpeaking,
  triggerHaptic,
} from './services/audioEngine';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import { useHandsFreeVoice } from './hooks/useHandsFreeVoice';
import {
  parseVoiceCommand,
  VOICE_HELP_SPEECH,
} from './services/voiceCommands';
import { CameraViewport, VisualSource } from './components/CameraViewport';
import { NarrationPanel } from './components/NarrationPanel';
import { HistoryView } from './components/HistoryView';
import { OfflinePackView } from './components/OfflinePackView';
import { SettingsView } from './components/SettingsView';
import { SOSModal } from './components/SOSModal';

export default function App() {
  const isOnline = useOnlineStatus();
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [history, setHistory] = useState<NarrationEntry[]>(() => loadHistory());
  const [activeTab, setActiveTab] = useState<ActiveTab>('live');
  const [focusMode, setFocusMode] = useState<FocusMode>('everything');
  const [questionText, setQuestionText] = useState('');

  // Visual source state: tries live camera on launch, falls back cleanly to Street Crosswalk sample if no camera
  const [source, setSource] = useState<VisualSource>({ type: 'camera' });
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [torchSupported, setTorchSupported] = useState(false);
  const [torchOn, setTorchOn] = useState(false);

  // Analysis & audio state
  const [currentEntry, setCurrentEntry] = useState<NarrationEntry | null>(
    () => loadHistory()[0] ?? null
  );
  const [boxes, setBoxes] = useState<BoundingBoxOverlay[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isAutoNarrating, setIsAutoNarrating] = useState(false);
  const [sosOpen, setSosOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Offline model state
  const [offlineModelReady, setOfflineModelReady] = useState(() =>
    isOfflineModelLoaded()
  );
  const [downloadingModel, setDownloadingModel] = useState(false);
  const [modelError, setModelError] = useState<string | null>(null);

  // Refs for capture, stream, and timers
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const captureCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const lastFrameSigRef = useRef<Uint8Array | null>(null);
  const isAnalyzingRef = useRef(false);
  const initialCameraAttemptedRef = useRef(false);
  const prevOnlineRef = useRef(isOnline);

  const strings = UI_STRINGS[settings.language];

  // Sync light/dark theme class on <html>
  useEffect(() => {
    const html = document.documentElement;
    if (settings.theme === 'dark') {
      html.classList.add('dark');
    } else {
      html.classList.remove('dark');
    }
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute(
        'content',
        settings.theme === 'dark' ? '#090A0D' : '#FFFFFF'
      );
    }
  }, [settings.theme]);

  // Persist settings
  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  // Persist history
  useEffect(() => {
    saveHistory(history);
  }, [history]);

  // Quietly warm up the on-device neural vision model in the background so
  // offline mode, 1-second updates, and cloud-timeout fallback respond in ~150ms.
  useEffect(() => {
    if (isOfflineModelLoaded()) return;
    const warmTimer = window.setTimeout(() => {
      preloadOfflineVisionModel()
        .then(() => setOfflineModelReady(true))
        .catch(() => {
          // Silent background warmup failure; user can still trigger manually
        });
    }, 1500);
    return () => window.clearTimeout(warmTimer);
  }, []);

  // Announce connectivity transitions aloud for blind users
  useEffect(() => {
    if (prevOnlineRef.current === isOnline) return;
    prevOnlineRef.current = isOnline;
    const msg = isOnline
      ? strings.switchedToOnlineSpeech
      : strings.switchedToOfflineSpeech;
    playEarcon(isOnline ? 'ready' : 'hazard', settings.earconsEnabled);
    triggerHaptic(isOnline ? 50 : [80, 60, 80], settings.hapticsEnabled);
    speakNarration({
      text: msg,
      language: settings.language,
      voiceEngine: 'device',
      voicePersona: settings.voicePersona,
      rate: settings.speechRate,
      isOnline,
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
    });
  }, [isOnline, settings.earconsEnabled, settings.hapticsEnabled, settings.language, settings.speechRate, settings.voicePersona, strings.switchedToOfflineSpeech, strings.switchedToOnlineSpeech]);

  const stopCameraStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
    setTorchSupported(false);
    setTorchOn(false);
  }, []);

  const startCameraStream = useCallback(
    async (mode: 'environment' | 'user', fallbackToSampleOnFail = false) => {
      stopCameraStream();
      setCameraError(null);
      if (
        typeof navigator === 'undefined' ||
        !navigator.mediaDevices?.getUserMedia
      ) {
        if (fallbackToSampleOnFail) {
          setSource({ type: 'sample', scene: SAMPLE_SCENES[0] });
          return;
        }
        setCameraError(strings.cameraPermissionError);
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: mode },
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
          audio: false,
        });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
        }
        setCameraActive(true);

        // Detect torch capability if supported by rear camera
        const track = stream.getVideoTracks()[0];
        if (track && typeof track.getCapabilities === 'function') {
          const caps = track.getCapabilities() as { torch?: boolean };
          setTorchSupported(Boolean(caps?.torch));
        }
      } catch {
        if (fallbackToSampleOnFail) {
          setSource({ type: 'sample', scene: SAMPLE_SCENES[0] });
        } else {
          setCameraError(strings.cameraPermissionError);
        }
      }
    },
    [stopCameraStream, strings.cameraPermissionError]
  );

  // Start camera when source is camera and on live tab
  useEffect(() => {
    if (source.type === 'camera' && activeTab === 'live') {
      const shouldFallback = !initialCameraAttemptedRef.current;
      initialCameraAttemptedRef.current = true;
      startCameraStream(facingMode, shouldFallback);
    } else {
      stopCameraStream();
    }
    return () => {
      stopCameraStream();
    };
  }, [source.type, activeTab, facingMode, startCameraStream, stopCameraStream]);

  // Capture current video or image source onto an offscreen canvas
  const captureCurrentFrame = useCallback((): {
    canvas: HTMLCanvasElement;
    base64: string;
  } | null => {
    if (!captureCanvasRef.current) {
      captureCanvasRef.current = document.createElement('canvas');
    }
    const canvas = captureCanvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    const maxDim = 512;

    if (source.type === 'camera') {
      const video = videoRef.current;
      if (!video || !video.videoWidth || !video.videoHeight) return null;
      const scale = Math.min(1, maxDim / Math.max(video.videoWidth, video.videoHeight));
      canvas.width = Math.round(video.videoWidth * scale);
      canvas.height = Math.round(video.videoHeight * scale);
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    } else {
      const img = imageRef.current;
      if (!img || !img.naturalWidth || !img.naturalHeight) return null;
      const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
      canvas.width = Math.round(img.naturalWidth * scale);
      canvas.height = Math.round(img.naturalHeight * scale);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    }

    const dataUrl = canvas.toDataURL('image/jpeg', 0.68);
    return {
      canvas,
      base64: dataUrl.replace(/^data:image\/jpeg;base64,/, ''),
    };
  }, [source.type]);

  const speakEntryAloud = useCallback(
    async (entry: NarrationEntry) => {
      const spokenText = entry.hazardAlert
        ? `${entry.hazardAlert} ${entry.narration}`
        : entry.narration;

      if (entry.hazardAlert) {
        playEarcon('hazard', settings.earconsEnabled);
        triggerHaptic([120, 70, 120], settings.hapticsEnabled);
      } else {
        playEarcon('ready', settings.earconsEnabled);
        triggerHaptic(45, settings.hapticsEnabled);
      }

      await speakNarration({
        text: spokenText,
        language: entry.language,
        voiceEngine: settings.voiceEngine,
        voicePersona: settings.voicePersona,
        rate: settings.speechRate,
        isOnline,
        onStart: () => setIsSpeaking(true),
        onEnd: () => setIsSpeaking(false),
      });
    },
    [
      isOnline,
      settings.earconsEnabled,
      settings.hapticsEnabled,
      settings.speechRate,
      settings.voiceEngine,
      settings.voicePersona,
    ]
  );

  const handleDescribe = useCallback(
    async (options?: {
      overrideFocus?: FocusMode;
      overrideQuestion?: string;
      skipIfUnchanged?: boolean;
      fastMode?: boolean;
    }) => {
      if (isAnalyzingRef.current) return;

      const captured = captureCurrentFrame();
      if (!captured) {
        setErrorMessage(strings.cameraPermissionError);
        return;
      }

      const sig = computeFrameSignature(captured.canvas);
      if (options?.skipIfUnchanged) {
        const diff = computeFrameDiff(lastFrameSigRef.current, sig);
        if (diff < 0.04) {
          return;
        }
      }
      lastFrameSigRef.current = sig;

      const startedAt = performance.now();
      const activeFocus = options?.overrideFocus ?? focusMode;
      const activeQuestion = (options?.overrideQuestion ?? questionText).trim();
      const fastMode = Boolean(options?.fastMode);

      isAnalyzingRef.current = true;
      setIsAnalyzing(true);
      setErrorMessage(null);
      if (!fastMode) {
        playEarcon('scan', settings.earconsEnabled);
        triggerHaptic(30, settings.hapticsEnabled);
      }

      const shouldUseOffline =
        settings.visionMode === 'offline' ||
        (settings.visionMode === 'auto' && !isOnline) ||
        (fastMode &&
          settings.visionMode === 'auto' &&
          activeFocus !== 'text' &&
          activeFocus !== 'ask');

      const finishAndSpeak = (entry: NarrationEntry, detectedBoxes: BoundingBoxOverlay[]) => {
        // Release analyzing lock IMMEDIATELY before speech starts so the UI never appears stuck
        isAnalyzingRef.current = false;
        setIsAnalyzing(false);
        setBoxes(detectedBoxes);
        setCurrentEntry(entry);
        setHistory((prev) => [entry, ...prev].slice(0, 40));
        void speakEntryAloud(entry);
      };

      const executeOffline = async () => {
        const { entry, boxes: detectedBoxes } = await runOfflineVisionAnalysis(
          captured.canvas,
          settings.language,
          activeFocus
        );
        setOfflineModelReady(true);
        finishAndSpeak(
          { ...entry, latencyMs: Math.round(performance.now() - startedAt) },
          detectedBoxes
        );
      };

      try {
        if (shouldUseOffline) {
          await executeOffline();
          return;
        }

        // Cloud Gemini vision recognition with safe timeout & JSON content-type guard
        const controller = new AbortController();
        const timeoutMs = fastMode ? 8000 : 15000;
        const timeoutId = window.setTimeout(() => controller.abort(), timeoutMs);

        let res: Response;
        try {
          res = await fetch('/api/vision/describe', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Accept: 'application/json',
            },
            body: JSON.stringify({
              imageBase64: captured.base64,
              mimeType: 'image/jpeg',
              language: settings.language,
              focusMode: activeFocus,
              question: activeFocus === 'ask' ? activeQuestion : '',
              fastMode,
            }),
            signal: controller.signal,
          });
        } finally {
          window.clearTimeout(timeoutId);
        }

        const contentType = (res.headers.get('content-type') || '').toLowerCase();
        const rawBody = await res.text();
        const looksLikeJson =
          contentType.includes('application/json') ||
          rawBody.trim().startsWith('{');

        if (!looksLikeJson) {
          // Guard against HTML (<!doctype html>) proxy/SW responses — never throw raw SyntaxError
          if (settings.visionMode === 'auto') {
            await executeOffline();
            return;
          }
          throw new Error(
            'Cloud vision endpoint returned an unexpected response. Switched or try Offline-First mode.'
          );
        }

        let parsedPayload: Record<string, unknown>;
        try {
          parsedPayload = JSON.parse(rawBody) as Record<string, unknown>;
        } catch {
          if (settings.visionMode === 'auto') {
            await executeOffline();
            return;
          }
          throw new Error('Could not read vision response. Please try again.');
        }

        if (!res.ok) {
          // Gracefully degrade to instant on-device neural vision when cloud API has temporary 503/5xx load
          if (settings.visionMode === 'auto' && (res.status >= 500 || res.status === 429)) {
            await executeOffline();
            return;
          }
          throw new Error(
            typeof parsedPayload.error === 'string'
              ? parsedPayload.error
              : `Vision request failed (${res.status}).`
          );
        }

        const data = parsedPayload as unknown as Omit<NarrationEntry, 'id'>;
        const entry: NarrationEntry = {
          ...data,
          id: `cloud-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          latencyMs: Math.round(performance.now() - startedAt),
          question:
            activeFocus === 'ask' && activeQuestion ? activeQuestion : undefined,
        };

        finishAndSpeak(entry, []);
      } catch (err: unknown) {
        const isAbortOrNetwork =
          (err instanceof DOMException && err.name === 'AbortError') ||
          err instanceof TypeError;

        // Automatic instant on-device fallback in Smart Auto mode on network drop or slow timeout
        if (settings.visionMode === 'auto' && isAbortOrNetwork) {
          try {
            await executeOffline();
            return;
          } catch {
            // Fall through to show error
          }
        }

        const msg =
          err instanceof DOMException && err.name === 'AbortError'
            ? 'Cloud vision timed out. Switch to Smart Auto or Offline-First for instant updates.'
            : err instanceof Error
              ? err.message
              : 'Unable to describe surroundings right now.';
        setErrorMessage(msg);
      } finally {
        isAnalyzingRef.current = false;
        setIsAnalyzing(false);
      }
    },
    [
      captureCurrentFrame,
      focusMode,
      isOnline,
      questionText,
      settings.earconsEnabled,
      settings.hapticsEnabled,
      settings.language,
      settings.visionMode,
      speakEntryAloud,
      strings.cameraPermissionError,
    ]
  );

  // Continuous Auto-Narrate interval loop (supports true 1-second live updates)
  useEffect(() => {
    if (!isAutoNarrating || activeTab !== 'live') return;

    const isFastEverySecond = settings.autoIntervalSec <= 2;

    // Trigger an immediate scan when Auto-Narrate turns on
    handleDescribe({ skipIfUnchanged: false, fastMode: isFastEverySecond });

    const intervalMs = Math.max(1, settings.autoIntervalSec) * 1000;
    const timer = window.setInterval(() => {
      if (!isAnalyzingRef.current) {
        handleDescribe({
          skipIfUnchanged: source.type === 'camera',
          fastMode: isFastEverySecond,
        });
      }
    }, intervalMs);

    return () => window.clearInterval(timer);
  }, [isAutoNarrating, activeTab, settings.autoIntervalSec, source.type, handleDescribe]);

  const handleLanguageChange = useCallback(
    (lang: SupportedLanguage) => {
      setSettings((prev) => ({ ...prev, language: lang }));
      playEarcon('switch', settings.earconsEnabled);
      triggerHaptic(30, settings.hapticsEnabled);
      const meta = LANGUAGES.find((l) => l.code === lang);
      if (meta) {
        speakNarration({
          text: meta.spokenAnnouncement,
          language: lang,
          voiceEngine: 'device',
          voicePersona: settings.voicePersona,
          rate: settings.speechRate,
          isOnline,
          onStart: () => setIsSpeaking(true),
          onEnd: () => setIsSpeaking(false),
        });
      }
    },
    [isOnline, settings.earconsEnabled, settings.hapticsEnabled, settings.speechRate, settings.voicePersona]
  );

  const handleToggleAutoNarrate = useCallback(() => {
    setIsAutoNarrating((prev) => {
      const next = !prev;
      const announcement = next
        ? strings.autoNarrateStartedSpeech
        : strings.autoNarrateStoppedSpeech;
      playEarcon(next ? 'scan' : 'stop', settings.earconsEnabled);
      triggerHaptic(next ? [40, 40, 40] : 50, settings.hapticsEnabled);
      if (!next) {
        stopSpeaking();
      }
      speakNarration({
        text: announcement,
        language: settings.language,
        voiceEngine: 'device',
        voicePersona: settings.voicePersona,
        rate: settings.speechRate,
        isOnline,
        onStart: () => setIsSpeaking(true),
        onEnd: () => setIsSpeaking(false),
      });
      return next;
    });
  }, [
    isOnline,
    settings.earconsEnabled,
    settings.hapticsEnabled,
    settings.language,
    settings.speechRate,
    settings.voicePersona,
    strings.autoNarrateStartedSpeech,
    strings.autoNarrateStoppedSpeech,
  ]);

  const handleStopSpeaking = useCallback(() => {
    stopSpeaking();
    setIsSpeaking(false);
    playEarcon('stop', settings.earconsEnabled);
  }, [settings.earconsEnabled]);

  const handleRepeat = useCallback(() => {
    if (currentEntry) {
      speakEntryAloud(currentEntry);
    }
  }, [currentEntry, speakEntryAloud]);

  const handleDownloadOfflineModel = useCallback(async () => {
    setDownloadingModel(true);
    setModelError(null);
    try {
      await preloadOfflineVisionModel();
      setOfflineModelReady(true);
      playEarcon('ready', settings.earconsEnabled);
      triggerHaptic(60, settings.hapticsEnabled);
      speakNarration({
        text: strings.offlineModelReadySpeech,
        language: settings.language,
        voiceEngine: 'device',
        voicePersona: settings.voicePersona,
        rate: settings.speechRate,
        isOnline,
        onStart: () => setIsSpeaking(true),
        onEnd: () => setIsSpeaking(false),
      });
    } catch (err: unknown) {
      setModelError(
        err instanceof Error
          ? err.message
          : 'Could not download the offline vision model. Please check your internet connection.'
      );
    } finally {
      setDownloadingModel(false);
    }
  }, [
    isOnline,
    settings.earconsEnabled,
    settings.hapticsEnabled,
    settings.language,
    settings.speechRate,
    settings.voicePersona,
    strings.offlineModelReadySpeech,
  ]);

  const speakShortFeedback = useCallback(
    (text: string, langOverride?: SupportedLanguage) => {
      speakNarration({
        text,
        language: langOverride ?? settings.language,
        voiceEngine: 'device',
        voicePersona: settings.voicePersona,
        rate: settings.speechRate,
        isOnline,
        onStart: () => setIsSpeaking(true),
        onEnd: () => setIsSpeaking(false),
      });
    },
    [isOnline, settings.language, settings.speechRate, settings.voicePersona]
  );

  const handleToggleTorch = useCallback(
    async (forceState?: boolean) => {
      const track = streamRef.current?.getVideoTracks()[0];
      if (!track) return;
      const next = typeof forceState === 'boolean' ? forceState : !torchOn;
      try {
        await track.applyConstraints({
          advanced: [{ torch: next } as MediaTrackConstraintSet],
        });
        setTorchOn(next);
      } catch {
        setTorchSupported(false);
      }
    },
    [torchOn]
  );

  const handleTriggerSOS = useCallback(() => {
    setIsAutoNarrating(false);
    stopSpeaking();
    playEarcon('sos', true);
    triggerHaptic([200, 80, 200, 80, 200], settings.hapticsEnabled);
    setSosOpen(true);
    speakShortFeedback(strings.sosCountdownSpeech);
  }, [settings.hapticsEnabled, speakShortFeedback, strings.sosCountdownSpeech]);

  const handleCancelSOS = useCallback(() => {
    setSosOpen(false);
    stopSpeaking();
    playEarcon('stop', settings.earconsEnabled);
    speakShortFeedback(strings.sosCancelledSpeech);
  }, [settings.earconsEnabled, speakShortFeedback, strings.sosCancelledSpeech]);

  const handleVoiceCommandTranscript = useCallback(
    (transcript: string) => {
      const intent = parseVoiceCommand(transcript);

      switch (intent.type) {
        case 'sos':
          handleTriggerSOS();
          break;
        case 'cancel_sos':
          if (sosOpen) {
            handleCancelSOS();
          } else {
            handleStopSpeaking();
          }
          break;
        case 'stop_speaking':
          handleStopSpeaking();
          break;
        case 'describe':
          setActiveTab('live');
          setFocusMode('everything');
          handleDescribe({ overrideFocus: 'everything' });
          break;
        case 'safety':
          setActiveTab('live');
          setFocusMode('safety');
          handleDescribe({ overrideFocus: 'safety' });
          break;
        case 'read_text':
          setActiveTab('live');
          setFocusMode('text');
          handleDescribe({ overrideFocus: 'text' });
          break;
        case 'auto_start':
          setActiveTab('live');
          if (!isAutoNarrating) handleToggleAutoNarrate();
          break;
        case 'auto_stop':
          if (isAutoNarrating) handleToggleAutoNarrate();
          break;
        case 'repeat':
          handleRepeat();
          break;
        case 'language':
          handleLanguageChange(intent.language);
          break;
        case 'mode':
          setSettings((prev) => ({ ...prev, visionMode: intent.mode }));
          playEarcon('switch', settings.earconsEnabled);
          speakShortFeedback(
            intent.mode === 'offline'
              ? strings.engineOfflineLabel
              : intent.mode === 'cloud'
                ? strings.engineCloudLabel
                : strings.modeAuto
          );
          break;
        case 'navigate':
          setActiveTab(intent.tab);
          playEarcon('switch', settings.earconsEnabled);
          speakShortFeedback(
            intent.tab === 'history'
              ? strings.navHistory
              : intent.tab === 'settings'
                ? strings.navSettings
                : intent.tab === 'offline'
                  ? strings.navOffline
                  : strings.navLive
          );
          break;
        case 'flip_camera':
          setFacingMode((prev) =>
            prev === 'environment' ? 'user' : 'environment'
          );
          playEarcon('switch', settings.earconsEnabled);
          speakShortFeedback(strings.flipCamera);
          break;
        case 'torch':
          handleToggleTorch(intent.on);
          playEarcon('switch', settings.earconsEnabled);
          speakShortFeedback(intent.on ? strings.torchOn : strings.torchOff);
          break;
        case 'speed': {
          const nextRate = Math.max(
            0.75,
            Math.min(1.5, Number((settings.speechRate + intent.delta).toFixed(2)))
          );
          setSettings((prev) => ({ ...prev, speechRate: nextRate }));
          playEarcon('switch', settings.earconsEnabled);
          speakNarration({
            text: `${strings.speechRateLabel} ${nextRate.toFixed(1)}`,
            language: settings.language,
            voiceEngine: 'device',
            voicePersona: settings.voicePersona,
            rate: nextRate,
            isOnline,
            onStart: () => setIsSpeaking(true),
            onEnd: () => setIsSpeaking(false),
          });
          break;
        }
        case 'help':
          speakShortFeedback(VOICE_HELP_SPEECH[settings.language]);
          break;
        case 'ask':
          setActiveTab('live');
          setFocusMode('ask');
          setQuestionText(intent.question);
          handleDescribe({
            overrideFocus: 'ask',
            overrideQuestion: intent.question,
          });
          break;
      }
    },
    [
      handleCancelSOS,
      handleDescribe,
      handleLanguageChange,
      handleRepeat,
      handleStopSpeaking,
      handleToggleAutoNarrate,
      handleToggleTorch,
      handleTriggerSOS,
      isAutoNarrating,
      isOnline,
      settings.earconsEnabled,
      settings.language,
      settings.speechRate,
      settings.voicePersona,
      sosOpen,
      speakShortFeedback,
      strings.engineCloudLabel,
      strings.engineOfflineLabel,
      strings.flipCamera,
      strings.modeAuto,
      strings.navHistory,
      strings.navLive,
      strings.navOffline,
      strings.navSettings,
      strings.speechRateLabel,
      strings.torchOff,
      strings.torchOn,
    ]
  );

  // Always-on hands-free voice listener (automatically pauses while Drishti speaks/analyzes to avoid echo)
  const handsFree = useHandsFreeVoice({
    enabled: settings.handsFreeVoice,
    paused: isSpeaking || isAnalyzing,
    language: settings.language,
    onCommandTranscript: handleVoiceCommandTranscript,
  });

  const handleToggleHandsFree = useCallback(() => {
    if (!handsFree.supported) {
      setErrorMessage(strings.noSpeechRecognition);
      return;
    }

    if (!settings.handsFreeVoice) {
      setSettings((prev) => ({ ...prev, handsFreeVoice: true }));
      playEarcon('ready', settings.earconsEnabled);
      triggerHaptic(50, settings.hapticsEnabled);
      speakShortFeedback(strings.handsFreeActivatedSpeech);
      return;
    }

    if (handsFree.needsGesture || handsFree.permissionDenied || !handsFree.isListening) {
      handsFree.manualActivate();
      playEarcon('ready', settings.earconsEnabled);
      triggerHaptic(50, settings.hapticsEnabled);
      speakShortFeedback(strings.handsFreeActivatedSpeech);
      return;
    }

    setSettings((prev) => ({ ...prev, handsFreeVoice: false }));
    playEarcon('stop', settings.earconsEnabled);
    speakShortFeedback(strings.handsFreePausedSpeech);
  }, [
    handsFree,
    settings.earconsEnabled,
    settings.handsFreeVoice,
    settings.hapticsEnabled,
    speakShortFeedback,
    strings.handsFreeActivatedSpeech,
    strings.handsFreePausedSpeech,
    strings.noSpeechRecognition,
  ]);

  const handleSelectSample = useCallback((scene: SampleScene) => {
    setIsAutoNarrating(false);
    setBoxes([]);
    setErrorMessage(null);
    lastFrameSigRef.current = null;
    setSource({ type: 'sample', scene });
  }, []);

  const handleUploadFile = useCallback((file: File) => {
    setIsAutoNarrating(false);
    setBoxes([]);
    setErrorMessage(null);
    lastFrameSigRef.current = null;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setSource({
          type: 'upload',
          dataUrl: reader.result,
          fileName: file.name,
        });
      }
    };
    reader.readAsDataURL(file);
  }, []);

  // Accessible keyboard shortcuts (Space, C, L, R, O, M)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT')
      ) {
        return;
      }

      if (e.code === 'Space') {
        e.preventDefault();
        if (activeTab !== 'live') setActiveTab('live');
        handleDescribe();
      } else if (e.key === 'c' || e.key === 'C') {
        e.preventDefault();
        if (activeTab !== 'live') setActiveTab('live');
        handleToggleAutoNarrate();
      } else if (e.key === 'l' || e.key === 'L') {
        e.preventDefault();
        const idx = LANGUAGES.findIndex((l) => l.code === settings.language);
        const nextLang = LANGUAGES[(idx + 1) % LANGUAGES.length].code;
        handleLanguageChange(nextLang);
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        handleRepeat();
      } else if (e.key === 'm' || e.key === 'M') {
        e.preventDefault();
        handleStopSpeaking();
      } else if (e.key === 'e' || e.key === 'E') {
        e.preventDefault();
        handleTriggerSOS();
      } else if (e.key === 'Escape' && sosOpen) {
        e.preventDefault();
        handleCancelSOS();
      } else if (e.key === 'o' || e.key === 'O') {
        e.preventDefault();
        setSettings((prev) => ({
          ...prev,
          visionMode: prev.visionMode === 'offline' ? 'auto' : 'offline',
        }));
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    activeTab,
    handleCancelSOS,
    handleDescribe,
    handleLanguageChange,
    handleRepeat,
    handleStopSpeaking,
    handleToggleAutoNarrate,
    handleTriggerSOS,
    settings.language,
    sosOpen,
  ]);

  const effectiveOffline =
    settings.visionMode === 'offline' ||
    (settings.visionMode === 'auto' && !isOnline);

  const navItems: Array<{
    id: ActiveTab;
    label: string;
    icon: React.FC<{ className?: string }>;
  }> = [
    { id: 'live', label: strings.navLive, icon: Eye },
    { id: 'history', label: strings.navHistory, icon: History },
    { id: 'offline', label: strings.navOffline, icon: HardDriveDownload },
    { id: 'settings', label: strings.navSettings, icon: SettingsIcon },
  ];

  const focusModes: Array<{ id: FocusMode; label: string }> = [
    { id: 'everything', label: strings.focusEverything },
    { id: 'safety', label: strings.focusSafety },
    { id: 'text', label: strings.focusText },
    { id: 'ask', label: strings.focusAsk },
  ];

  const visionModes: Array<{ id: VisionEngineMode; label: string }> = [
    { id: 'auto', label: strings.modeAuto },
    { id: 'cloud', label: strings.modeCloud },
    { id: 'offline', label: strings.modeOffline },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-[#090A0D] text-slate-950 dark:text-slate-50 transition-colors">
      {/* Skip link for screen readers & keyboard users */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-[#F5B700] focus:text-[#090A0D] focus:font-bold"
      >
        Skip to main content
      </a>

      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 h-14 bg-white/90 dark:bg-[#090A0D]/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('live')}
            className="text-xl font-extrabold tracking-tight text-slate-950 dark:text-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {strings.appName}
          </button>

          {/* Zone 2: 4 Single-line Navigation Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium"
          >
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'border-[#B45309] dark:border-[#F5B700] text-slate-950 dark:text-slate-50 font-semibold'
                      : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-slate-100'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={
                isSpeaking
                  ? handleStopSpeaking
                  : () => {
                      if (activeTab !== 'live') setActiveTab('live');
                      handleDescribe();
                    }
              }
              className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-xl bg-[#F5B700] text-[#090A0D] font-bold text-xs sm:text-sm hover:bg-[#e5ab00] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isSpeaking ? (
                <>
                  <VolumeX className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{strings.stopSpeaking}</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{strings.describeNow}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Non-intrusive connectivity banner when device is offline */}
      {!isOnline && (
        <div
          role="status"
          className="bg-amber-100 dark:bg-amber-950/70 border-b border-amber-300 dark:border-amber-800 px-4 py-2 text-center text-xs sm:text-sm font-semibold text-amber-950 dark:text-amber-100 flex items-center justify-center gap-2"
        >
          <WifiOff className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>
            {strings.offlineStatus} · {strings.engineOfflineLabel}
          </span>
        </div>
      )}

      {/* Main Content Area */}
      <main
        id="main-content"
        className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 pt-5 pb-24 md:pb-12"
      >
        {/* Hands-Free Voice Control Banner — zero-touch operation */}
        <section
          aria-label={strings.handsFreeHeading}
          className="mb-5 rounded-2xl bg-slate-50 dark:bg-[#14161B] border border-slate-200 dark:border-slate-800 px-4 py-3.5 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-start sm:items-center gap-3 min-w-0">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                handsFree.isListening
                  ? 'bg-[#F5B700] text-[#090A0D]'
                  : 'bg-slate-200 dark:bg-[#1C2028] text-slate-700 dark:text-slate-300'
              }`}
              aria-hidden="true"
            >
              {settings.handsFreeVoice && !handsFree.permissionDenied ? (
                <Mic className="w-5 h-5" />
              ) : (
                <MicOff className="w-5 h-5" />
              )}
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                <p className="text-sm font-bold text-slate-950 dark:text-slate-50">
                  {!handsFree.supported
                    ? strings.noSpeechRecognition
                    : !settings.handsFreeVoice
                      ? strings.handsFreeOff
                      : isSpeaking || isAnalyzing
                        ? strings.handsFreePausedSpeaking
                        : handsFree.isListening
                          ? strings.handsFreeListening
                          : strings.handsFreeEnablePrompt}
                </p>
                {(handsFree.interimHeard || handsFree.lastHeard) && (
                  <span className="text-xs sm:text-sm font-medium text-[#B45309] dark:text-[#F5B700] truncate">
                    · {strings.handsFreeHeardPrefix}: “
                    {handsFree.interimHeard || handsFree.lastHeard}”
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                {strings.handsFreeHint}
              </p>
            </div>
          </div>

          {handsFree.supported && (
            <button
              type="button"
              onClick={handleToggleHandsFree}
              aria-pressed={settings.handsFreeVoice && handsFree.isListening}
              className={`inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                settings.handsFreeVoice && handsFree.isListening
                  ? 'bg-slate-200 dark:bg-[#1C2028] text-slate-900 dark:text-slate-100 hover:bg-slate-300 dark:hover:bg-slate-800'
                  : 'bg-[#F5B700] text-[#090A0D] hover:bg-[#e5ab00]'
              }`}
            >
              {settings.handsFreeVoice && handsFree.isListening ? (
                <>
                  <MicOff className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{strings.handsFreePauseButton}</span>
                </>
              ) : (
                <>
                  <Mic className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{strings.handsFreeStartButton}</span>
                </>
              )}
            </button>
          )}
        </section>

        {activeTab === 'live' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
            {/* Left Column (7/12): Visual Input + Giant Tactile Action Controls */}
            <div className="lg:col-span-7 flex flex-col gap-5">
              <CameraViewport
                source={source}
                videoRef={videoRef}
                imageRef={imageRef}
                cameraActive={cameraActive}
                cameraError={cameraError}
                torchSupported={torchSupported}
                torchOn={torchOn}
                isAnalyzing={isAnalyzing}
                boxes={boxes}
                strings={strings}
                onSelectCamera={() => {
                  setBoxes([]);
                  setSource({ type: 'camera' });
                  startCameraStream(facingMode, false);
                }}
                onSelectSample={handleSelectSample}
                onUploadFile={handleUploadFile}
                onFlipCamera={() =>
                  setFacingMode((prev) =>
                    prev === 'environment' ? 'user' : 'environment'
                  )
                }
                onToggleTorch={() => handleToggleTorch()}
              />

              {/* Giant Tactile Primary, 1s Auto-Narrate & Emergency SOS Controls */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                <button
                  type="button"
                  onClick={() => handleDescribe()}
                  disabled={isAnalyzing}
                  className="sm:col-span-5 min-h-[64px] px-5 py-4 rounded-2xl bg-[#F5B700] text-[#090A0D] font-extrabold text-base flex items-center justify-center gap-2.5 hover:bg-[#e5ab00] disabled:opacity-70 active:scale-[0.98] transition-all cursor-pointer"
                >
                  {isAnalyzing ? (
                    <Loader2 className="w-5 h-5 animate-spin shrink-0" aria-hidden="true" />
                  ) : (
                    <Camera className="w-5 h-5 shrink-0" aria-hidden="true" />
                  )}
                  <span className="truncate">
                    {isAnalyzing ? strings.analyzing : strings.describeNow}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleToggleAutoNarrate}
                  aria-pressed={isAutoNarrating}
                  className={`sm:col-span-4 min-h-[64px] px-4 py-4 rounded-2xl font-bold text-sm sm:text-base flex items-center justify-center gap-2.5 active:scale-[0.98] transition-all cursor-pointer border ${
                    isAutoNarrating
                      ? 'bg-slate-950 dark:bg-slate-100 border-slate-950 dark:border-slate-100 text-white dark:text-[#090A0D]'
                      : 'bg-slate-100 dark:bg-[#14161B] border-slate-300 dark:border-slate-700 text-slate-950 dark:text-slate-50 hover:bg-slate-200 dark:hover:bg-[#1C2028]'
                  }`}
                >
                  {isAutoNarrating ? (
                    <Square className="w-4 h-4 fill-current shrink-0" aria-hidden="true" />
                  ) : (
                    <Play className="w-4 h-4 fill-current shrink-0" aria-hidden="true" />
                  )}
                  <span className="truncate">
                    {isAutoNarrating
                      ? `${strings.autoNarrateOn} (${settings.autoIntervalSec}s)`
                      : `${strings.autoNarrateOff} (${settings.autoIntervalSec}s)`}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleTriggerSOS}
                  className="sm:col-span-3 min-h-[64px] px-4 py-4 rounded-2xl bg-red-600 text-white font-extrabold text-sm sm:text-base flex items-center justify-center gap-2 hover:bg-red-700 active:scale-[0.98] transition-all cursor-pointer"
                >
                  <PhoneCall className="w-5 h-5 shrink-0" aria-hidden="true" />
                  <span className="truncate">{strings.sosButtonLabel}</span>
                </button>
              </div>

              {/* Focus Mode Selector */}
              <div className="space-y-3">
                <div
                  role="tablist"
                  aria-label="Narration focus mode"
                  className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-1.5 rounded-2xl bg-slate-100 dark:bg-[#14161B] border border-slate-200 dark:border-slate-800"
                >
                  {focusModes.map((fm) => {
                    const active = focusMode === fm.id;
                    return (
                      <button
                        key={fm.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => {
                          setFocusMode(fm.id);
                          playEarcon('switch', settings.earconsEnabled);
                        }}
                        className={`min-h-[44px] px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap truncate cursor-pointer ${
                          active
                            ? 'bg-white dark:bg-[#222630] text-slate-950 dark:text-[#F5B700] shadow-sm'
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-slate-100'
                        }`}
                      >
                        {fm.label}
                      </button>
                    );
                  })}
                </div>

                {/* Ask Question Input when Ask View focus mode is active */}
                {focusMode === 'ask' && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleDescribe({
                        overrideFocus: 'ask',
                        overrideQuestion: questionText,
                      });
                    }}
                    className="flex items-center gap-2"
                  >
                    <input
                      type="text"
                      value={questionText}
                      onChange={(e) => setQuestionText(e.target.value)}
                      placeholder={strings.askPlaceholder}
                      aria-label={strings.askPlaceholder}
                      className="flex-1 min-h-[48px] px-4 rounded-xl bg-white dark:bg-[#14161B] border border-slate-300 dark:border-slate-700 text-sm sm:text-base text-slate-950 dark:text-slate-50 placeholder:text-slate-500"
                    />
                    <button
                      type="submit"
                      disabled={isAnalyzing}
                      className="inline-flex items-center gap-2 min-h-[48px] px-5 rounded-xl bg-[#F5B700] text-[#090A0D] font-bold text-sm hover:bg-[#e5ab00] cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <Send className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{strings.askSubmit}</span>
                    </button>
                  </form>
                )}
              </div>
            </div>

            {/* Right Column (5/12): 4-Language Selector, Offline-First Mode & Live Narration */}
            <div className="lg:col-span-5 flex flex-col gap-5">
              {/* Language Selector — English, Hindi, Kannada, Tamil */}
              <section
                aria-label={strings.languageHeading}
                className="rounded-2xl bg-slate-50 dark:bg-[#14161B] border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-3"
              >
                <div className="flex items-center justify-between gap-3">
                  <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {strings.languageHeading}
                  </h2>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    English · हिन्दी · ಕನ್ನಡ · தமிழ்
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-2">
                  {LANGUAGES.map((lang) => {
                    const active = settings.language === lang.code;
                    return (
                      <button
                        key={lang.code}
                        type="button"
                        onClick={() => handleLanguageChange(lang.code)}
                        aria-pressed={active}
                        className={`min-h-[48px] px-3.5 py-2 rounded-xl text-sm sm:text-base font-bold transition-all cursor-pointer whitespace-nowrap flex items-center justify-center gap-2 ${
                          active
                            ? 'bg-[#F5B700] text-[#090A0D]'
                            : 'bg-white dark:bg-[#1C2028] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        <span>{lang.nativeLabel}</span>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Recognition Engine Mode (Smart Auto / Cloud AI / Offline-First) */}
              <section
                aria-label={strings.engineHeading}
                className="rounded-2xl bg-slate-50 dark:bg-[#14161B] border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-3"
              >
                <div className="flex items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400">
                  <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {strings.engineHeading}
                  </h2>
                  <span>
                    {isOnline ? strings.onlineStatus : strings.offlineStatus}
                    <span aria-hidden="true" className="mx-1.5">
                      ·
                    </span>
                    {effectiveOffline
                      ? offlineModelReady
                        ? 'Model ready'
                        : 'On-device'
                      : 'Gemini Vision'}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-slate-200/70 dark:bg-[#0E1014]">
                  {visionModes.map((vm) => {
                    const active = settings.visionMode === vm.id;
                    return (
                      <button
                        key={vm.id}
                        type="button"
                        onClick={() => {
                          setSettings((prev) => ({ ...prev, visionMode: vm.id }));
                          playEarcon('switch', settings.earconsEnabled);
                        }}
                        aria-pressed={active}
                        className={`min-h-[42px] px-2.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap truncate cursor-pointer ${
                          active
                            ? 'bg-white dark:bg-[#222630] text-slate-950 dark:text-[#F5B700] shadow-sm'
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-slate-100'
                        }`}
                      >
                        {vm.label}
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Live Spoken Narration Panel */}
              <NarrationPanel
                entry={currentEntry}
                isAnalyzing={isAnalyzing}
                isSpeaking={isSpeaking}
                isListeningVoice={handsFree.isListening}
                errorMessage={errorMessage}
                textScale={settings.textScale}
                strings={strings}
                onRepeat={handleRepeat}
                onStopSpeaking={handleStopSpeaking}
                onVoiceAsk={handleToggleHandsFree}
              />
            </div>
          </div>
        )}

        {activeTab === 'history' && (
          <HistoryView
            entries={history}
            strings={strings}
            onReplay={(entry) => {
              setCurrentEntry(entry);
              speakEntryAloud(entry);
            }}
            onClear={() => {
              clearStoredHistory();
              setHistory([]);
            }}
          />
        )}

        {activeTab === 'offline' && (
          <OfflinePackView
            isOnline={isOnline}
            offlineModelReady={offlineModelReady}
            downloadingModel={downloadingModel}
            modelError={modelError}
            strings={strings}
            onDownloadOfflineModel={handleDownloadOfflineModel}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsView
            settings={settings}
            strings={strings}
            onUpdate={(partial) =>
              setSettings((prev) => ({ ...prev, ...partial }))
            }
          />
        )}
      </main>

      {/* Mobile Fixed Bottom Navigation Bar (compact 56px height, <15% total sticky height) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 h-14 bg-white/95 dark:bg-[#090A0D]/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 grid grid-cols-4"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              aria-current={active ? 'page' : undefined}
              className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                active
                  ? 'text-[#B45309] dark:text-[#F5B700]'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <Icon className="w-5 h-5" aria-hidden="true" />
              <span className="truncate max-w-full px-1">{item.label}</span>
            </button>
          );
        })}
      </nav>
      {/* Emergency SOS Overlay Modal */}
      <SOSModal
        open={sosOpen}
        contactName={settings.sosContactName}
        phoneNumber={settings.sosPhoneNumber}
        hapticsEnabled={settings.hapticsEnabled}
        strings={strings}
        onCancel={handleCancelSOS}
      />
    </div>
  );
}
