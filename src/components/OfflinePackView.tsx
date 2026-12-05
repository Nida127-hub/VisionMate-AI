import React from 'react';
import {
  CheckCircle2,
  Cpu,
  Download,
  Wifi,
  WifiOff,
  Loader2,
} from 'lucide-react';
import { UIStrings } from '../i18n/translations';
import { PWAInstallButton } from './PWAInstallButton';

interface OfflinePackViewProps {
  isOnline: boolean;
  offlineModelReady: boolean;
  downloadingModel: boolean;
  modelError: string | null;
  strings: UIStrings;
  onDownloadOfflineModel: () => void;
}

export const OfflinePackView: React.FC<OfflinePackViewProps> = ({
  isOnline,
  offlineModelReady,
  downloadingModel,
  modelError,
  strings,
  onDownloadOfflineModel,
}) => {
  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="pb-4 border-b border-slate-200 dark:border-slate-800">
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-950 dark:text-slate-50 text-balance">
          {strings.offlinePackTitle}
        </h1>
        <p className="mt-2 text-base leading-relaxed text-slate-600 dark:text-slate-300 max-w-2xl">
          {strings.offlinePackBody}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
        {/* On-Device Vision Model Card */}
        <section className="rounded-2xl bg-slate-50 dark:bg-[#14161B] border border-slate-200 dark:border-slate-800 p-6 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="w-11 h-11 rounded-xl bg-[#F5B700]/15 text-[#B45309] dark:text-[#F5B700] flex items-center justify-center">
                <Cpu className="w-6 h-6" aria-hidden="true" />
              </div>
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
                {isOnline ? (
                  <Wifi className="w-4 h-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                ) : (
                  <WifiOff className="w-4 h-4 text-amber-600 dark:text-[#F5B700]" aria-hidden="true" />
                )}
                <span>{isOnline ? strings.onlineStatus : strings.offlineStatus}</span>
              </div>
            </div>

            <div className="space-y-1.5">
              <h2 className="text-lg font-bold text-slate-950 dark:text-slate-50">
                On-Device Neural Vision (COCO-SSD)
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Detects 80 everyday objects, vehicles, traffic lights, furniture, and people directly in your browser using TensorFlow.js, with spatial clock-face directions and lighting analysis in English, Hindi, Kannada, and Tamil.
              </p>
            </div>

            <div className="flex items-center gap-2 text-sm font-medium">
              {offlineModelReady ? (
                <span className="inline-flex items-center gap-2 text-emerald-700 dark:text-emerald-400">
                  <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  {strings.modelReadyLabel}
                </span>
              ) : (
                <span className="text-slate-600 dark:text-slate-400">
                  {strings.modelNotLoadedLabel}
                </span>
              )}
            </div>

            {modelError && (
              <p role="alert" className="text-sm text-red-600 dark:text-red-400">
                {modelError}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onDownloadOfflineModel}
            disabled={downloadingModel}
            className="w-full inline-flex items-center justify-center gap-2.5 min-h-[52px] px-5 py-3 rounded-xl bg-[#F5B700] text-[#090A0D] font-bold text-sm hover:bg-[#e5ab00] disabled:opacity-60 active:scale-[0.98] transition-all cursor-pointer"
          >
            {downloadingModel ? (
              <Loader2 className="w-5 h-5 animate-spin shrink-0" aria-hidden="true" />
            ) : (
              <Download className="w-5 h-5 shrink-0" aria-hidden="true" />
            )}
            <span>
              {downloadingModel
                ? strings.downloadingModel
                : offlineModelReady
                  ? strings.modelReadyLabel
                  : strings.downloadOfflineModel}
            </span>
          </button>
        </section>

        {/* Installable PWA Card */}
        <section className="rounded-2xl bg-slate-50 dark:bg-[#14161B] border border-slate-200 dark:border-slate-800 p-6 flex flex-col justify-between gap-6">
          <div className="space-y-3">
            <h2 className="text-lg font-bold text-slate-950 dark:text-slate-50">
              {strings.installAppTitle}
            </h2>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {strings.installAppBody}
            </p>
            <ul className="pt-2 space-y-2 text-sm text-slate-700 dark:text-slate-300">
              <li>01. Full app shell & multilingual interface cached by Service Worker</li>
              <li>02. Instant on-device speech synthesis when network is absent</li>
              <li>03. Tactile audio cues (earcons) & vibration warnings generated locally</li>
              <li>04. Saved narration history stored privately on your device</li>
            </ul>
          </div>

          <div>
            <PWAInstallButton
              installLabel={strings.installButton}
              installedLabel={strings.installedLabel}
            />
          </div>
        </section>
      </div>
    </div>
  );
};
