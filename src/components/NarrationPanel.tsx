import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Mic,
  MicOff,
  RotateCcw,
  Square,
  Volume2,
  FileText,
  Compass,
} from 'lucide-react';
import { NarrationEntry, TextScale } from '../types';
import { UIStrings } from '../i18n/translations';

interface NarrationPanelProps {
  entry: NarrationEntry | null;
  isAnalyzing: boolean;
  isSpeaking: boolean;
  isListeningVoice: boolean;
  errorMessage: string | null;
  textScale: TextScale;
  strings: UIStrings;
  onRepeat: () => void;
  onStopSpeaking: () => void;
  onVoiceAsk: () => void;
}

const SCALE_CLASSES: Record<TextScale, string> = {
  normal: 'text-base sm:text-lg leading-relaxed',
  large: 'text-lg sm:text-xl leading-relaxed',
  xlarge: 'text-xl sm:text-2xl leading-relaxed',
};

export const NarrationPanel: React.FC<NarrationPanelProps> = ({
  entry,
  isAnalyzing,
  isSpeaking,
  isListeningVoice,
  errorMessage,
  textScale,
  strings,
  onRepeat,
  onStopSpeaking,
  onVoiceAsk,
}) => {
  return (
    <section
      aria-label="Spoken narration output"
      className="flex flex-col gap-5 rounded-2xl bg-slate-50 dark:bg-[#14161B] border border-slate-200 dark:border-slate-800 p-5 sm:p-6"
    >
      {/* Top playback bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
          <Volume2
            className={`w-4 h-4 shrink-0 ${
              isSpeaking
                ? 'text-[#B45309] dark:text-[#F5B700]'
                : 'text-slate-500 dark:text-slate-400'
            }`}
            aria-hidden="true"
          />
          <span className="font-medium text-slate-900 dark:text-slate-100">
            {entry
              ? entry.engine === 'cloud-gemini'
                ? strings.engineCloudLabel
                : strings.engineOfflineLabel
              : strings.appName}
          </span>
          {entry?.lighting && (
            <>
              <span aria-hidden="true">·</span>
              <span>{entry.lighting}</span>
            </>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onRepeat}
            disabled={!entry}
            className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl bg-white dark:bg-[#1C2028] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 text-xs sm:text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{strings.repeatLast}</span>
          </button>

          {isSpeaking && (
            <button
              type="button"
              onClick={onStopSpeaking}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl bg-red-600 text-white text-xs sm:text-sm font-semibold hover:bg-red-700 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Square className="w-3.5 h-3.5 fill-current shrink-0" aria-hidden="true" />
              <span>{strings.stopSpeaking}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onVoiceAsk}
            aria-pressed={isListeningVoice}
            className={`inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              isListeningVoice
                ? 'bg-[#F5B700] text-[#090A0D]'
                : 'bg-white dark:bg-[#1C2028] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            {isListeningVoice ? (
              <MicOff className="w-4 h-4 shrink-0" aria-hidden="true" />
            ) : (
              <Mic className="w-4 h-4 shrink-0" aria-hidden="true" />
            )}
            <span>{isListeningVoice ? strings.listening : strings.voiceAsk}</span>
          </button>
        </div>
      </div>

      {/* Explicit error message if any */}
      {errorMessage && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-300 dark:border-red-800 p-4 text-sm text-red-900 dark:text-red-100"
        >
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5 text-red-600 dark:text-red-400" aria-hidden="true" />
          <p>{errorMessage}</p>
        </div>
      )}

      {/* Explicit Hazard Alert (icon + clear text label, never color alone) */}
      {entry?.hazardAlert && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl bg-amber-100 dark:bg-amber-950/60 border border-amber-400 dark:border-amber-600 p-4"
        >
          <AlertTriangle
            className="w-5 h-5 shrink-0 mt-0.5 text-amber-800 dark:text-[#F5B700]"
            aria-hidden="true"
          />
          <div>
            <p className="text-xs font-bold text-amber-900 dark:text-[#F5B700]">
              {strings.cautionAhead}
            </p>
            <p className="mt-1 text-base font-semibold text-amber-950 dark:text-amber-50">
              {entry.hazardAlert}
            </p>
          </div>
        </div>
      )}

      {/* Main Live Narration Region */}
      <div
        role="status"
        aria-live="assertive"
        aria-atomic="true"
        className="min-h-[120px] flex flex-col justify-center"
      >
        {isAnalyzing && !entry ? (
          <p className="text-lg font-medium text-slate-600 dark:text-slate-300">
            {strings.analyzing}
          </p>
        ) : entry ? (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                {entry.sceneTitle}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular">
                {new Date(entry.timestamp).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                  second: '2-digit',
                })}
              </span>
              {typeof entry.latencyMs === 'number' && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-tabular">
                    {(entry.latencyMs / 1000).toFixed(1)}s
                  </span>
                </>
              )}
              {!entry.hazardAlert && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                    {strings.pathClearNote}
                  </span>
                </>
              )}
            </div>

            {entry.question && (
              <p className="text-sm italic text-slate-600 dark:text-slate-400">
                “{entry.question}”
              </p>
            )}

            <p
              className={`font-medium text-slate-950 dark:text-slate-50 tracking-[0.01em] ${SCALE_CLASSES[textScale]}`}
            >
              {entry.narration}
            </p>
          </div>
        ) : (
          <div className="space-y-2 py-2">
            <h2 className="text-xl font-bold text-slate-950 dark:text-slate-50 text-balance">
              {strings.noNarrationYetTitle}
            </h2>
            <p className="text-base leading-relaxed text-slate-600 dark:text-slate-300">
              {strings.noNarrationYetBody}
            </p>
          </div>
        )}
      </div>

      {/* Extracted Readable Text / Signage */}
      {entry && entry.extractedText.length > 0 && (
        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
            <FileText className="w-4 h-4 text-[#B45309] dark:text-[#F5B700]" aria-hidden="true" />
            <span>{strings.readableTextHeading}</span>
          </h3>
          <ul className="space-y-1.5 text-sm sm:text-base text-slate-800 dark:text-slate-200">
            {entry.extractedText.map((line, i) => (
              <li
                key={`${line}-${i}`}
                className="py-1.5 border-b last:border-b-0 border-slate-200/70 dark:border-slate-800/80"
              >
                {line}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Detected Spatial Elements List */}
      {entry && entry.objects.length > 0 && (
        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
            <Compass className="w-4 h-4 text-[#B45309] dark:text-[#F5B700]" aria-hidden="true" />
            <span>{strings.detectedItemsHeading}</span>
          </h3>
          <ul className="divide-y divide-slate-200/80 dark:divide-slate-800/80">
            {entry.objects.map((obj, idx) => (
              <li
                key={`${obj.name}-${idx}`}
                className="py-2.5 flex items-baseline justify-between gap-4"
              >
                <div className="min-w-0">
                  <p className="text-sm sm:text-base font-semibold text-slate-950 dark:text-slate-50">
                    {obj.name}
                  </p>
                  {obj.note && (
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5">
                      {obj.note}
                    </p>
                  )}
                </div>
                <div className="text-right shrink-0 text-xs sm:text-sm text-slate-600 dark:text-slate-300 font-mono-tabular">
                  <span>{obj.clockDirection}</span>
                  <span aria-hidden="true" className="mx-1.5 text-slate-400">
                    ·
                  </span>
                  <span>{obj.distance}</span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
};
