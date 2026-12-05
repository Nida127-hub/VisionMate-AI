import React, { useEffect, useRef, useState } from 'react';
import {
  PhoneCall,
  MessageSquare,
  Volume2,
  VolumeX,
  X,
  MapPin,
  ShieldAlert,
} from 'lucide-react';
import { UIStrings } from '../i18n/translations';
import {
  startSOSSiren,
  stopSOSSiren,
  triggerHaptic,
} from '../services/audioEngine';

interface SOSModalProps {
  open: boolean;
  contactName: string;
  phoneNumber: string;
  hapticsEnabled: boolean;
  strings: UIStrings;
  onCancel: () => void;
}

export const SOSModal: React.FC<SOSModalProps> = ({
  open,
  contactName,
  phoneNumber,
  hapticsEnabled,
  strings,
  onCancel,
}) => {
  const [countdown, setCountdown] = useState(5);
  const [dialed, setDialed] = useState(false);
  const [sirenActive, setSirenActive] = useState(false);
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [locStatus, setLocStatus] = useState<'loading' | 'ready' | 'unavailable'>('loading');
  const callLinkRef = useRef<HTMLAnchorElement | null>(null);

  const cleanNumber = phoneNumber.replace(/[^0-9+*#]/g, '') || '112';

  useEffect(() => {
    if (!open) {
      stopSOSSiren();
      setSirenActive(false);
      setDialed(false);
      setCountdown(5);
      return;
    }

    setCountdown(5);
    setDialed(false);
    setLocStatus('loading');
    triggerHaptic([200, 100, 200, 100, 200], hapticsEnabled);

    // Fetch current GPS coordinates for emergency sharing
    if (typeof navigator !== 'undefined' && 'geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setCoords({
            lat: Number(pos.coords.latitude.toFixed(6)),
            lng: Number(pos.coords.longitude.toFixed(6)),
          });
          setLocStatus('ready');
        },
        () => {
          setLocStatus('unavailable');
        },
        { enableHighAccuracy: true, timeout: 6000 }
      );
    } else {
      setLocStatus('unavailable');
    }

    const timer = window.setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      window.clearInterval(timer);
      stopSOSSiren();
    };
  }, [open, hapticsEnabled]);

  // Automatically trigger native phone dialer (tel:) when countdown hits 0
  useEffect(() => {
    if (open && countdown === 0 && !dialed) {
      setDialed(true);
      triggerHaptic([300, 120, 300], hapticsEnabled);
      callLinkRef.current?.click();
    }
  }, [open, countdown, dialed, hapticsEnabled]);

  if (!open) return null;

  const mapsLink = coords
    ? `https://maps.google.com/?q=${coords.lat},${coords.lng}`
    : '';
  const smsBody = encodeURIComponent(
    coords
      ? `EMERGENCY SOS from Drishti: I need help right now. My location: ${mapsLink} (${coords.lat}, ${coords.lng})`
      : `EMERGENCY SOS from Drishti: I need urgent help right now. Please call me back immediately.`
  );

  const toggleSiren = () => {
    if (sirenActive) {
      stopSOSSiren();
      setSirenActive(false);
    } else {
      startSOSSiren();
      setSirenActive(true);
    }
  };

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="sos-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4"
    >
      <div className="w-full max-w-lg rounded-3xl bg-[#14161B] border-2 border-red-500 p-6 sm:p-8 text-slate-50 shadow-2xl space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-red-600 text-white flex items-center justify-center shrink-0">
              <ShieldAlert className="w-7 h-7" aria-hidden="true" />
            </div>
            <div>
              <h2 id="sos-modal-title" className="text-2xl font-extrabold text-white">
                {strings.sosModalTitle}
              </h2>
              <p className="text-sm text-slate-300">
                {contactName} · <span className="font-mono-tabular font-bold text-white">{cleanNumber}</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onCancel}
            aria-label={strings.sosCancelButton}
            className="min-h-[44px] min-w-[44px] rounded-xl bg-slate-800 text-slate-200 hover:bg-slate-700 flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Countdown Display */}
        <div className="rounded-2xl bg-red-950/60 border border-red-700/80 p-5 text-center space-y-2">
          {countdown > 0 ? (
            <>
              <p className="text-5xl font-extrabold font-mono-tabular text-[#F5B700]">
                {countdown}
              </p>
              <p className="text-sm font-medium text-red-100">
                {strings.sosVoiceHint}
              </p>
            </>
          ) : (
            <p className="text-lg font-bold text-white py-2">
              {strings.sosCallingNow} ({cleanNumber})
            </p>
          )}
        </div>

        {/* GPS Location Readout */}
        <div className="flex items-start gap-2.5 text-sm text-slate-300">
          <MapPin className="w-4 h-4 text-[#F5B700] shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <span className="font-semibold text-slate-100">{strings.sosLocationLabel}: </span>
            {locStatus === 'loading' && <span>{strings.sosLocationFetching}</span>}
            {locStatus === 'unavailable' && <span>{strings.sosLocationUnavailable}</span>}
            {locStatus === 'ready' && coords && (
              <span className="font-mono-tabular text-slate-200">
                {coords.lat}, {coords.lng}
              </span>
            )}
          </div>
        </div>

        {/* Primary Emergency Action Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <a
            ref={callLinkRef}
            href={`tel:${cleanNumber}`}
            onClick={() => setDialed(true)}
            className="min-h-[56px] px-5 py-3 rounded-2xl bg-red-600 text-white font-extrabold text-base flex items-center justify-center gap-2.5 hover:bg-red-700 active:scale-[0.98] transition-all"
          >
            <PhoneCall className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span>{strings.sosCallNowButton}</span>
          </a>

          <a
            href={`sms:${cleanNumber}?body=${smsBody}`}
            className="min-h-[56px] px-5 py-3 rounded-2xl bg-[#F5B700] text-[#090A0D] font-extrabold text-base flex items-center justify-center gap-2.5 hover:bg-[#e5ab00] active:scale-[0.98] transition-all"
          >
            <MessageSquare className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span>{strings.sosSendSmsButton}</span>
          </a>
        </div>

        {/* Secondary Siren + Cancel Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <button
            type="button"
            onClick={toggleSiren}
            aria-pressed={sirenActive}
            className={`min-h-[52px] px-4 py-3 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer ${
              sirenActive
                ? 'bg-amber-500 text-[#090A0D]'
                : 'bg-slate-800 text-slate-100 hover:bg-slate-700'
            }`}
          >
            {sirenActive ? (
              <VolumeX className="w-5 h-5 shrink-0" aria-hidden="true" />
            ) : (
              <Volume2 className="w-5 h-5 shrink-0" aria-hidden="true" />
            )}
            <span>{sirenActive ? strings.sosSirenOn : strings.sosSirenOff}</span>
          </button>

          <button
            type="button"
            onClick={onCancel}
            className="min-h-[52px] px-4 py-3 rounded-2xl bg-slate-100 text-slate-950 font-extrabold text-sm hover:bg-white transition-colors cursor-pointer"
          >
            {strings.sosCancelButton}
          </button>
        </div>
      </div>
    </div>
  );
};
