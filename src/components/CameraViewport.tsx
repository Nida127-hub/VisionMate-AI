import React, { useState } from 'react';
import {
  Camera,
  CameraOff,
  Flashlight,
  FlashlightOff,
  RefreshCw,
  Upload,
  Image as ImageIcon,
} from 'lucide-react';
import { BoundingBoxOverlay, SampleScene } from '../types';
import { UIStrings } from '../i18n/translations';
import { SAMPLE_SCENES } from '../data/sampleScenes';

export type VisualSource =
  | { type: 'camera' }
  | { type: 'sample'; scene: SampleScene }
  | { type: 'upload'; dataUrl: string; fileName: string };

interface CameraViewportProps {
  source: VisualSource;
  videoRef: React.RefObject<HTMLVideoElement | null>;
  imageRef: React.RefObject<HTMLImageElement | null>;
  cameraActive: boolean;
  cameraError: string | null;
  torchSupported: boolean;
  torchOn: boolean;
  isAnalyzing: boolean;
  boxes: BoundingBoxOverlay[];
  strings: UIStrings;
  onSelectCamera: () => void;
  onSelectSample: (scene: SampleScene) => void;
  onUploadFile: (file: File) => void;
  onFlipCamera: () => void;
  onToggleTorch: () => void;
}

export const CameraViewport: React.FC<CameraViewportProps> = ({
  source,
  videoRef,
  imageRef,
  cameraActive,
  cameraError,
  torchSupported,
  torchOn,
  isAnalyzing,
  boxes,
  strings,
  onSelectCamera,
  onSelectSample,
  onUploadFile,
  onFlipCamera,
  onToggleTorch,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImgFailed(false);
      onUploadFile(file);
    }
    e.target.value = '';
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Main 16:9 Viewfinder Frame */}
      <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-[#111318] border border-slate-200 dark:border-slate-800">
        {source.type === 'camera' ? (
          <>
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className={`w-full h-full object-cover ${cameraActive ? 'opacity-100' : 'opacity-0'}`}
              aria-label={strings.cameraSource}
            />
            {!cameraActive && (
              <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-[#111318]">
                <CameraOff
                  className="w-10 h-10 text-slate-400 mb-3"
                  aria-hidden="true"
                />
                <p className="text-base font-semibold text-slate-100 max-w-md">
                  {cameraError || strings.cameraPermissionError}
                </p>
                <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={onSelectCamera}
                    className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-[#F5B700] text-[#090A0D] font-semibold text-sm hover:bg-[#e5ab00] cursor-pointer whitespace-nowrap"
                  >
                    <Camera className="w-4 h-4" aria-hidden="true" />
                    <span>{strings.cameraSource}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectSample(SAMPLE_SCENES[0])}
                    className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-slate-800 text-slate-100 font-medium text-sm hover:bg-slate-700 cursor-pointer whitespace-nowrap"
                  >
                    <ImageIcon className="w-4 h-4" aria-hidden="true" />
                    <span>{strings.sampleStreet}</span>
                  </button>
                </div>
              </div>
            )}
          </>
        ) : (
          <>
            {!imgFailed ? (
              <img
                ref={imageRef}
                src={source.type === 'sample' ? source.scene.imageUrl : source.dataUrl}
                alt={source.type === 'sample' ? source.scene.alt : source.fileName}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-6 bg-slate-900 text-slate-200">
                <ImageIcon className="w-10 h-10 text-[#F5B700] mb-2" aria-hidden="true" />
                <p className="text-sm font-medium">
                  {source.type === 'sample' ? strings[source.scene.titleKey] : source.fileName}
                </p>
              </div>
            )}
          </>
        )}

        {/* On-device bounding boxes overlay */}
        {boxes.length > 0 && (
          <div className="pointer-events-none absolute inset-0" aria-hidden="true">
            {boxes.slice(0, 6).map((box, idx) => (
              <div
                key={`${box.label}-${idx}`}
                style={{
                  left: `${box.x * 100}%`,
                  top: `${box.y * 100}%`,
                  width: `${box.width * 100}%`,
                  height: `${box.height * 100}%`,
                }}
                className={`absolute rounded-lg border-2 ${
                  box.isHazard
                    ? 'border-red-500 bg-red-500/10'
                    : 'border-[#F5B700] bg-[#F5B700]/10'
                }`}
              >
                <span
                  className={`inline-block px-2 py-0.5 text-xs font-semibold rounded-br-md ${
                    box.isHazard
                      ? 'bg-red-600 text-white'
                      : 'bg-[#F5B700] text-[#090A0D]'
                  }`}
                >
                  {box.label}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Measured bottom scrim with camera utility controls */}
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent px-4 py-3 flex items-center justify-between gap-3">
          <p className="text-xs sm:text-sm font-medium text-slate-100 truncate">
            {isAnalyzing
              ? strings.analyzing
              : source.type === 'camera'
                ? strings.cameraSource
                : source.type === 'sample'
                  ? strings[source.scene.titleKey]
                  : source.fileName}
          </p>

          {source.type === 'camera' && cameraActive && (
            <div className="flex items-center gap-2 shrink-0">
              {torchSupported && (
                <button
                  type="button"
                  onClick={onToggleTorch}
                  aria-pressed={torchOn}
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-lg bg-black/60 text-white text-xs font-medium hover:bg-black/80 cursor-pointer whitespace-nowrap"
                >
                  {torchOn ? (
                    <FlashlightOff className="w-4 h-4 text-[#F5B700]" aria-hidden="true" />
                  ) : (
                    <Flashlight className="w-4 h-4" aria-hidden="true" />
                  )}
                  <span>{torchOn ? strings.torchOff : strings.torchOn}</span>
                </button>
              )}
              <button
                type="button"
                onClick={onFlipCamera}
                className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-lg bg-black/60 text-white text-xs font-medium hover:bg-black/80 cursor-pointer whitespace-nowrap"
              >
                <RefreshCw className="w-4 h-4" aria-hidden="true" />
                <span>{strings.flipCamera}</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Input Source & Sample Scene Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setImgFailed(false);
              onSelectCamera();
            }}
            className={`inline-flex items-center gap-2 min-h-[44px] px-3.5 py-2 rounded-xl text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              source.type === 'camera'
                ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-[#090A0D]'
                : 'bg-slate-100 dark:bg-[#181B22] text-slate-800 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-800'
            }`}
          >
            <Camera className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{strings.cameraSource}</span>
          </button>

          <label className="inline-flex items-center gap-2 min-h-[44px] px-3.5 py-2 rounded-xl text-sm font-medium bg-slate-100 dark:bg-[#181B22] text-slate-800 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer">
            <Upload className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{strings.uploadPhoto}</span>
            <input
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleFileChange}
              className="sr-only"
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400 mr-1">
            {strings.sampleScenesLabel}:
          </span>
          {SAMPLE_SCENES.map((scene) => {
            const active =
              source.type === 'sample' && source.scene.id === scene.id;
            return (
              <button
                key={scene.id}
                type="button"
                onClick={() => {
                  setImgFailed(false);
                  onSelectSample(scene);
                }}
                className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#F5B700] text-[#090A0D] font-semibold'
                    : 'bg-slate-100 dark:bg-[#181B22] text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800'
                }`}
              >
                {strings[scene.titleKey]}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
