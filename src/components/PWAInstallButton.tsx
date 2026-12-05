import React, { useState } from 'react';
import { Download, CheckCircle2, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  installLabel: string;
  installedLabel: string;
  compact?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  installLabel,
  installedLabel,
  compact = false,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    if (compact) return null;
    return (
      <div className="inline-flex items-center gap-2 text-sm font-medium text-emerald-600 dark:text-emerald-400">
        <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>{installedLabel}</span>
      </div>
    );
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={
          compact
            ? 'inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-[#F5B700] text-[#090A0D] font-semibold text-sm hover:bg-[#e5ab00] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer'
            : 'inline-flex items-center justify-center gap-2.5 min-h-[48px] px-5 py-2.5 rounded-xl bg-[#F5B700] text-[#090A0D] font-semibold text-sm hover:bg-[#e5ab00] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer'
        }
      >
        <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>{installLabel}</span>
      </button>
    );
  }

  // Provide guided installation for iOS Safari or browsers where beforeinstallprompt has not yet fired
  return (
    <>
      <button
        type="button"
        onClick={() => setShowGuide(true)}
        className={
          compact
            ? 'inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 font-medium text-sm hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer'
            : 'inline-flex items-center justify-center gap-2.5 min-h-[48px] px-5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 font-semibold text-sm hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer'
        }
      >
        <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>{installLabel}</span>
      </button>

      {showGuide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-install-guide-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
        >
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#14161B] border border-slate-200 dark:border-slate-800 p-6 shadow-2xl">
            <div className="flex items-center justify-between gap-4">
              <h3
                id="pwa-install-guide-title"
                className="text-lg font-bold text-slate-950 dark:text-slate-50"
              >
                {isIOS ? 'Install Drishti on iPhone / iPad' : 'Install Drishti App'}
              </h3>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Close install instructions"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <ol className="mt-4 space-y-3 text-sm leading-relaxed text-slate-700 dark:text-slate-300 list-decimal pl-5">
              {isIOS ? (
                <>
                  <li>Tap the <strong>Share</strong> button in the Safari browser toolbar.</li>
                  <li>Scroll down and choose <strong>Add to Home Screen</strong>.</li>
                  <li>Tap <strong>Add</strong> to launch Drishti fullscreen with offline support.</li>
                </>
              ) : (
                <>
                  <li>Open your browser menu or look for the <strong>Install</strong> icon in the address bar.</li>
                  <li>Select <strong>Install Drishti</strong> or <strong>Add to Home Screen</strong>.</li>
                  <li>Once installed, Drishti launches directly into live narration even offline.</li>
                </>
              )}
            </ol>
            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-6 w-full min-h-[48px] rounded-xl bg-[#F5B700] text-[#090A0D] font-semibold text-sm hover:bg-[#e5ab00] transition-colors cursor-pointer"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
};
