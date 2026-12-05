import React from 'react';
import { AppSettings, TextScale, VoicePersona } from '../types';
import { UIStrings } from '../i18n/translations';
import { PWAInstallButton } from './PWAInstallButton';

interface SettingsViewProps {
  settings: AppSettings;
  strings: UIStrings;
  onUpdate: (partial: Partial<AppSettings>) => void;
}

const VOICE_PERSONAS: Array<{ id: VoicePersona; label: string }> = [
  { id: 'Kore', label: 'Kore (Warm & Clear)' },
  { id: 'Zephyr', label: 'Zephyr (Calm & Steady)' },
  { id: 'Puck', label: 'Puck (Bright & Crisp)' },
  { id: 'Charon', label: 'Charon (Deep & Grounded)' },
];

const TEXT_SCALES: Array<{ id: TextScale; label: string }> = [
  { id: 'normal', label: 'Standard' },
  { id: 'large', label: 'Large' },
  { id: 'xlarge', label: 'Extra Large' },
];

const INTERVALS = [1, 2, 4, 8];

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  strings,
  onUpdate,
}) => {
  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-950 dark:text-slate-50 text-balance">
          {strings.settingsTitle}
        </h1>
        <PWAInstallButton
          installLabel={strings.installButton}
          installedLabel={strings.installedLabel}
          compact
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Speech & Audio Controls */}
        <section className="rounded-2xl bg-slate-50 dark:bg-[#14161B] border border-slate-200 dark:border-slate-800 p-6 space-y-6">
          {/* Voice Engine */}
          <div className="space-y-2.5">
            <label className="block text-sm font-semibold text-slate-900 dark:text-slate-100">
              {strings.voiceEngineLabel}
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onUpdate({ voiceEngine: 'studio' })}
                aria-pressed={settings.voiceEngine === 'studio'}
                className={`min-h-[48px] px-3.5 py-2 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                  settings.voiceEngine === 'studio'
                    ? 'bg-[#F5B700] text-[#090A0D]'
                    : 'bg-white dark:bg-[#1C2028] border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200'
                }`}
              >
                {strings.voiceStudio}
              </button>
              <button
                type="button"
                onClick={() => onUpdate({ voiceEngine: 'device' })}
                aria-pressed={settings.voiceEngine === 'device'}
                className={`min-h-[48px] px-3.5 py-2 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                  settings.voiceEngine === 'device'
                    ? 'bg-[#F5B700] text-[#090A0D]'
                    : 'bg-white dark:bg-[#1C2028] border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200'
                }`}
              >
                {strings.voiceDevice}
              </button>
            </div>
          </div>

          {/* Guide Voice Persona */}
          <div className="space-y-2.5">
            <label
              htmlFor="voice-persona-select"
              className="block text-sm font-semibold text-slate-900 dark:text-slate-100"
            >
              {strings.voicePersonaLabel}
            </label>
            <select
              id="voice-persona-select"
              value={settings.voicePersona}
              onChange={(e) =>
                onUpdate({ voicePersona: e.target.value as VoicePersona })
              }
              className="w-full min-h-[48px] px-4 rounded-xl bg-white dark:bg-[#1C2028] border border-slate-300 dark:border-slate-700 text-slate-950 dark:text-slate-50 text-sm font-medium"
            >
              {VOICE_PERSONAS.map((vp) => (
                <option key={vp.id} value={vp.id}>
                  {vp.label}
                </option>
              ))}
            </select>
          </div>

          {/* Speech Rate */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="speech-rate-slider"
                className="text-sm font-semibold text-slate-900 dark:text-slate-100"
              >
                {strings.speechRateLabel}
              </label>
              <span className="text-sm font-mono-tabular font-semibold text-[#B45309] dark:text-[#F5B700]">
                {settings.speechRate.toFixed(2)}x
              </span>
            </div>
            <input
              id="speech-rate-slider"
              type="range"
              min={0.75}
              max={1.5}
              step={0.05}
              value={settings.speechRate}
              onChange={(e) =>
                onUpdate({ speechRate: parseFloat(e.target.value) })
              }
              className="w-full accent-[#F5B700] h-3 cursor-pointer"
            />
          </div>

          {/* Auto-Narrate Interval */}
          <div className="space-y-2.5">
            <span className="block text-sm font-semibold text-slate-900 dark:text-slate-100">
              {strings.autoIntervalLabel}
            </span>
            <div className="grid grid-cols-4 gap-2">
              {INTERVALS.map((sec) => (
                <button
                  key={sec}
                  type="button"
                  onClick={() => onUpdate({ autoIntervalSec: sec })}
                  aria-pressed={settings.autoIntervalSec === sec}
                  className={`min-h-[44px] rounded-xl text-sm font-mono-tabular font-semibold transition-colors cursor-pointer ${
                    settings.autoIntervalSec === sec
                      ? 'bg-[#F5B700] text-[#090A0D]'
                      : 'bg-white dark:bg-[#1C2028] border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200'
                  }`}
                >
                  {sec}s
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Visual Contrast, Feedback & Shortcuts */}
        <section className="rounded-2xl bg-slate-50 dark:bg-[#14161B] border border-slate-200 dark:border-slate-800 p-6 space-y-6">
          {/* Theme */}
          <div className="space-y-2.5">
            <span className="block text-sm font-semibold text-slate-900 dark:text-slate-100">
              {strings.themeLabel}
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onUpdate({ theme: 'dark' })}
                aria-pressed={settings.theme === 'dark'}
                className={`min-h-[48px] px-3.5 py-2 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                  settings.theme === 'dark'
                    ? 'bg-[#F5B700] text-[#090A0D]'
                    : 'bg-white dark:bg-[#1C2028] border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200'
                }`}
              >
                {strings.themeDark}
              </button>
              <button
                type="button"
                onClick={() => onUpdate({ theme: 'light' })}
                aria-pressed={settings.theme === 'light'}
                className={`min-h-[48px] px-3.5 py-2 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                  settings.theme === 'light'
                    ? 'bg-[#F5B700] text-[#090A0D]'
                    : 'bg-white dark:bg-[#1C2028] border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200'
                }`}
              >
                {strings.themeLight}
              </button>
            </div>
          </div>

          {/* Caption Text Scale */}
          <div className="space-y-2.5">
            <span className="block text-sm font-semibold text-slate-900 dark:text-slate-100">
              {strings.textSizeLabel}
            </span>
            <div className="grid grid-cols-3 gap-2">
              {TEXT_SCALES.map((scale) => (
                <button
                  key={scale.id}
                  type="button"
                  onClick={() => onUpdate({ textScale: scale.id })}
                  aria-pressed={settings.textScale === scale.id}
                  className={`min-h-[44px] px-3 py-2 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                    settings.textScale === scale.id
                      ? 'bg-[#F5B700] text-[#090A0D]'
                      : 'bg-white dark:bg-[#1C2028] border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200'
                  }`}
                >
                  {scale.label}
                </button>
              ))}
            </div>
          </div>

          {/* Toggles: Hands-Free Voice, Earcons & Haptics */}
          <div className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800">
            <label className="flex items-center justify-between gap-4 min-h-[44px] cursor-pointer">
              <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {strings.handsFreeSettingLabel}
              </span>
              <input
                type="checkbox"
                checked={settings.handsFreeVoice}
                onChange={(e) => onUpdate({ handsFreeVoice: e.target.checked })}
                className="w-6 h-6 accent-[#F5B700] cursor-pointer"
              />
            </label>

            <label className="flex items-center justify-between gap-4 min-h-[44px] cursor-pointer">
              <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {strings.soundCuesLabel}
              </span>
              <input
                type="checkbox"
                checked={settings.earconsEnabled}
                onChange={(e) => onUpdate({ earconsEnabled: e.target.checked })}
                className="w-6 h-6 accent-[#F5B700] cursor-pointer"
              />
            </label>

            <label className="flex items-center justify-between gap-4 min-h-[44px] cursor-pointer">
              <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {strings.hapticsLabel}
              </span>
              <input
                type="checkbox"
                checked={settings.hapticsEnabled}
                onChange={(e) => onUpdate({ hapticsEnabled: e.target.checked })}
                className="w-6 h-6 accent-[#F5B700] cursor-pointer"
              />
            </label>
          </div>
        </section>
      </div>

      {/* Emergency SOS Contact Configuration */}
      <section className="rounded-2xl bg-slate-50 dark:bg-[#14161B] border border-slate-200 dark:border-slate-800 p-6 space-y-4">
        <h2 className="text-lg font-bold text-slate-950 dark:text-slate-50">
          {strings.sosContactHeading}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label
              htmlFor="sos-contact-name"
              className="block text-sm font-semibold text-slate-900 dark:text-slate-100"
            >
              {strings.sosContactNameLabel}
            </label>
            <input
              id="sos-contact-name"
              type="text"
              value={settings.sosContactName}
              onChange={(e) => onUpdate({ sosContactName: e.target.value })}
              placeholder="Emergency Helpline"
              className="w-full min-h-[48px] px-4 rounded-xl bg-white dark:bg-[#1C2028] border border-slate-300 dark:border-slate-700 text-slate-950 dark:text-slate-50 text-sm font-medium"
            />
          </div>
          <div className="space-y-2">
            <label
              htmlFor="sos-contact-phone"
              className="block text-sm font-semibold text-slate-900 dark:text-slate-100"
            >
              {strings.sosContactPhoneLabel}
            </label>
            <input
              id="sos-contact-phone"
              type="tel"
              value={settings.sosPhoneNumber}
              onChange={(e) => onUpdate({ sosPhoneNumber: e.target.value })}
              placeholder="112"
              className="w-full min-h-[48px] px-4 rounded-xl bg-white dark:bg-[#1C2028] border border-slate-300 dark:border-slate-700 text-slate-950 dark:text-slate-50 text-sm font-mono-tabular font-medium"
            />
          </div>
        </div>
      </section>

      {/* Hands-Free Voice Commands Guide */}
      <section className="rounded-2xl bg-slate-50 dark:bg-[#14161B] border border-slate-200 dark:border-slate-800 p-6">
        <h2 className="text-lg font-bold text-slate-950 dark:text-slate-50 mb-4">
          {strings.voiceCommandsHeading}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
          {[
            ['"SOS" / "Emergency" / "बचाओ"', 'Trigger instant Emergency SOS Call'],
            ['"Describe" / "सामने क्या है"', 'Narrate everything around you'],
            ['"Every second" / "Start auto"', 'Live 1-second continuous updates'],
            ['"Safety" / "सुरक्षा" / "ಸುರಕ್ಷತೆ"', 'Check path & nearby obstacles'],
            ['"Read text" / "पढ़ो" / "படி"', 'Read signs, menus, and labels'],
            ['"Hindi" / "Kannada" / "Tamil"', 'Switch spoken language instantly'],
            ['"Offline" / "Online"', 'Switch on-device or cloud AI'],
            ['"Repeat" / "Stop" / "Cancel"', 'Replay, silence, or cancel SOS'],
            ['Any question', 'Ask anything about what is ahead'],
          ].map(([phrase, desc]) => (
            <div
              key={phrase}
              className="flex flex-col gap-1 py-2 border-b border-slate-200 dark:border-slate-800"
            >
              <span className="font-semibold text-[#B45309] dark:text-[#F5B700]">
                {phrase}
              </span>
              <span className="text-slate-700 dark:text-slate-300">{desc}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Accessible Keyboard Shortcuts Reference */}
      <section className="rounded-2xl bg-slate-50 dark:bg-[#14161B] border border-slate-200 dark:border-slate-800 p-6">
        <h2 className="text-lg font-bold text-slate-950 dark:text-slate-50 mb-4">
          {strings.shortcutsHeading}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
          {[
            ['Space', 'Describe surroundings right now'],
            ['C', 'Toggle 1-second continuous updates'],
            ['E', 'Trigger Emergency SOS Call'],
            ['L', 'Cycle language (EN / HI / KN / TA)'],
            ['R', 'Repeat last spoken narration'],
            ['M', 'Stop speaking immediately'],
          ].map(([key, desc]) => (
            <div
              key={key}
              className="flex items-center justify-between gap-3 py-2 border-b border-slate-200 dark:border-slate-800"
            >
              <span className="text-slate-700 dark:text-slate-300">{desc}</span>
              <kbd className="px-2.5 py-1 rounded-lg bg-white dark:bg-[#1C2028] border border-slate-300 dark:border-slate-700 font-mono-tabular text-xs font-semibold text-slate-950 dark:text-slate-50 shrink-0">
                {key}
              </kbd>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
