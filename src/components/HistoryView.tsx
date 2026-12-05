import React from 'react';
import { Volume2, Trash2, AlertTriangle } from 'lucide-react';
import { NarrationEntry } from '../types';
import { LANGUAGES, UIStrings } from '../i18n/translations';

interface HistoryViewProps {
  entries: NarrationEntry[];
  strings: UIStrings;
  onReplay: (entry: NarrationEntry) => void;
  onClear: () => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({
  entries,
  strings,
  onReplay,
  onClear,
}) => {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-950 dark:text-slate-50 text-balance">
            {strings.navHistory}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400 font-mono-tabular">
            {entries.length} saved locally
          </p>
        </div>

        {entries.length > 0 && (
          <button
            type="button"
            onClick={onClear}
            className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
          >
            <Trash2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{strings.clearHistory}</span>
          </button>
        )}
      </div>

      {entries.length === 0 ? (
        <div className="rounded-2xl bg-slate-50 dark:bg-[#14161B] border border-slate-200 dark:border-slate-800 p-8 text-center">
          <p className="text-base text-slate-600 dark:text-slate-300 max-w-lg mx-auto leading-relaxed">
            {strings.historyEmpty}
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-slate-200 dark:divide-slate-800 rounded-2xl bg-slate-50 dark:bg-[#14161B] border border-slate-200 dark:border-slate-800 overflow-hidden">
          {entries.map((item) => {
            const langMeta = LANGUAGES.find((l) => l.code === item.language);
            return (
              <li
                key={item.id}
                className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
              >
                <div className="space-y-2 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-semibold text-slate-900 dark:text-slate-100">
                      {item.sceneTitle}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{langMeta?.nativeLabel ?? item.language}</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {item.engine === 'cloud-gemini'
                        ? strings.modeCloud
                        : strings.modeOffline}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular">
                      {new Date(item.timestamp).toLocaleString([], {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>

                  {item.hazardAlert && (
                    <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-amber-800 dark:text-[#F5B700]">
                      <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{item.hazardAlert}</span>
                    </p>
                  )}

                  <p className="text-base leading-relaxed text-slate-800 dark:text-slate-100">
                    {item.narration}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onReplay(item)}
                  className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-[#F5B700] text-[#090A0D] font-semibold text-sm hover:bg-[#e5ab00] active:scale-[0.98] transition-all shrink-0 cursor-pointer whitespace-nowrap"
                >
                  <Volume2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{strings.playEntry}</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};
