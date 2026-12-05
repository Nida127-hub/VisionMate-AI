import * as tf from '@tensorflow/tfjs';
import * as cocoSsd from '@tensorflow-models/coco-ssd';
import {
  BoundingBoxOverlay,
  DetectedObject,
  FocusMode,
  NarrationEntry,
  SupportedLanguage,
} from '../types';
import { COCO_CLASS_TRANSLATIONS } from '../i18n/translations';

let cachedModel: cocoSsd.ObjectDetection | null = null;
let loadingPromise: Promise<cocoSsd.ObjectDetection> | null = null;

const HAZARD_CLASSES = new Set([
  'car',
  'bus',
  'truck',
  'motorcycle',
  'bicycle',
  'traffic light',
  'fire hydrant',
  'stop sign',
  'dog',
  'knife',
  'scissors',
]);

const OBSTACLE_CLASSES = new Set([
  'chair',
  'bench',
  'dining table',
  'couch',
  'suitcase',
  'potted plant',
  'person',
]);

export function isOfflineModelLoaded(): boolean {
  return cachedModel !== null;
}

export async function preloadOfflineVisionModel(): Promise<cocoSsd.ObjectDetection> {
  if (cachedModel) return cachedModel;
  if (!loadingPromise) {
    loadingPromise = (async () => {
      await tf.ready();
      const model = await cocoSsd.load({ base: 'lite_mobilenet_v2' });
      cachedModel = model;
      return model;
    })().catch((err) => {
      loadingPromise = null;
      throw err;
    });
  }
  return loadingPromise;
}

type DirectionSlot = 'left' | 'slightLeft' | 'ahead' | 'slightRight' | 'right';
type DistanceSlot = 'near' | 'mid' | 'far';
type LightingSlot = 'dark' | 'dim' | 'wellLit' | 'bright';

const DIRECTION_LABELS: Record<DirectionSlot, Record<SupportedLanguage, string>> = {
  left: { en: '9 o’clock (left)', hi: 'बाईं ओर (9 बजे)', kn: 'ಎಡಭಾಗದಲ್ಲಿ (9 ಗಂಟೆ)', ta: 'இடதுபுறம் (9 மணி)' },
  slightLeft: { en: '10 o’clock (front-left)', hi: 'आगे बाईं ओर (10 बजे)', kn: 'ಮುಂದೆ ಎಡಕ್ಕೆ (10 ಗಂಟೆ)', ta: 'முன்-இடது (10 மணி)' },
  ahead: { en: '12 o’clock (straight ahead)', hi: 'सीधे आगे (12 बजे)', kn: 'ನೇರವಾಗಿ ಮುಂದೆ (12 ಗಂಟೆ)', ta: 'நேராக முன்னால் (12 மணி)' },
  slightRight: { en: '2 o’clock (front-right)', hi: 'आगे दाईं ओर (2 बजे)', kn: 'ಮುಂದೆ ಬಲಕ್ಕೆ (2 ಗಂಟೆ)', ta: 'முன்-வலது (2 மணி)' },
  right: { en: '3 o’clock (right)', hi: 'दाईं ओर (3 बजे)', kn: 'ಬಲಭಾಗದಲ್ಲಿ (3 ಗಂಟೆ)', ta: 'வலதுபுறம் (3 மணி)' },
};

const DISTANCE_LABELS: Record<DistanceSlot, Record<SupportedLanguage, string>> = {
  near: { en: 'Very close', hi: 'बहुत पास', kn: 'ತುಂಬಾ ಹತ್ತಿರ', ta: 'மிக அருகில்' },
  mid: { en: 'A few steps away', hi: 'कुछ कदम दूर', kn: 'ಕೆಲವು ಹೆಜ್ಜೆ ದೂರ', ta: 'சில அடிகள் தூரத்தில்' },
  far: { en: 'Further ahead', hi: 'कुछ दूरी पर', kn: 'ಸ್ವಲ್ಪ ದೂರದಲ್ಲಿ', ta: 'சற்று தூரத்தில்' },
};

const LIGHTING_LABELS: Record<LightingSlot, Record<SupportedLanguage, string>> = {
  dark: { en: 'Very dark environment', hi: 'बहुत अंधेरा है', kn: 'ತುಂಬಾ ಕತ್ತಲಾಗಿದೆ', ta: 'மிகவும் இருட்டாக உள்ளது' },
  dim: { en: 'Dim indoor lighting', hi: 'हल्की रोशनी है', kn: 'ಮಂದ ಬೆಳಕಿದೆ', ta: 'குறைந்த வெளிச்சம் உள்ளது' },
  wellLit: { en: 'Well-lit surroundings', hi: 'अच्छी रोशनी है', kn: 'ಉತ್ತಮ ಬೆಳಕಿದೆ', ta: 'நல்ல வெளிச்சம் உள்ளது' },
  bright: { en: 'Bright daylight or strong light', hi: 'तेज़ दिन की रोशनी है', kn: 'ಪ್ರಕಾಶಮಾನವಾದ ಬೆಳಕಿದೆ', ta: 'பிரகாசமான வெளிச்சம் உள்ளது' },
};

export function analyzeAmbientLighting(canvas: HTMLCanvasElement): LightingSlot {
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return 'wellLit';
  const w = Math.min(canvas.width, 96);
  const h = Math.min(canvas.height, 96);
  const temp = document.createElement('canvas');
  temp.width = w;
  temp.height = h;
  const tctx = temp.getContext('2d', { willReadFrequently: true });
  if (!tctx) return 'wellLit';
  tctx.drawImage(canvas, 0, 0, w, h);
  const data = tctx.getImageData(0, 0, w, h).data;
  let totalLuminance = 0;
  const pixels = w * h;
  for (let i = 0; i < data.length; i += 4) {
    totalLuminance += 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
  }
  const avg = totalLuminance / pixels;
  if (avg < 38) return 'dark';
  if (avg < 92) return 'dim';
  if (avg < 175) return 'wellLit';
  return 'bright';
}

export function computeFrameSignature(canvas: HTMLCanvasElement): Uint8Array {
  const size = 24;
  const temp = document.createElement('canvas');
  temp.width = size;
  temp.height = size;
  const ctx = temp.getContext('2d', { willReadFrequently: true });
  if (!ctx) return new Uint8Array(size * size);
  ctx.drawImage(canvas, 0, 0, size, size);
  const data = ctx.getImageData(0, 0, size, size).data;
  const sig = new Uint8Array(size * size);
  for (let i = 0, p = 0; i < data.length; i += 4, p++) {
    sig[p] = Math.round(0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]);
  }
  return sig;
}

export function computeFrameDiff(a: Uint8Array | null, b: Uint8Array): number {
  if (!a || a.length !== b.length) return 1;
  let totalDiff = 0;
  for (let i = 0; i < a.length; i++) {
    totalDiff += Math.abs(a[i] - b[i]);
  }
  return totalDiff / (a.length * 255);
}

function getDirectionSlot(centerXRatio: number): DirectionSlot {
  if (centerXRatio < 0.22) return 'left';
  if (centerXRatio < 0.4) return 'slightLeft';
  if (centerXRatio <= 0.6) return 'ahead';
  if (centerXRatio <= 0.78) return 'slightRight';
  return 'right';
}

function getDistanceSlot(areaRatio: number, bottomYRatio: number): DistanceSlot {
  if (areaRatio > 0.17 || (areaRatio > 0.09 && bottomYRatio > 0.85)) return 'near';
  if (areaRatio > 0.04 || bottomYRatio > 0.72) return 'mid';
  return 'far';
}

function translateClass(cls: string, lang: SupportedLanguage): string {
  const entry = COCO_CLASS_TRANSLATIONS[cls];
  return entry ? entry[lang] : cls;
}

function buildOfflineNarration(
  objects: Array<{
    translatedName: string;
    rawClass: string;
    direction: DirectionSlot;
    distance: DistanceSlot;
    isHazard: boolean;
  }>,
  lighting: LightingSlot,
  lang: SupportedLanguage,
  focusMode: FocusMode
): { sceneTitle: string; narration: string; hazardAlert: string } {
  const lightText = LIGHTING_LABELS[lighting][lang];

  if (objects.length === 0) {
    const emptyMap: Record<SupportedLanguage, { title: string; body: string }> = {
      en: {
        title: 'Clear view ahead',
        body: `${lightText}. No prominent objects or obstacles are detected right in front of you. Move slowly and pan slightly to scan the sides.`,
      },
      hi: {
        title: 'सामने का रास्ता साफ है',
        body: `${lightText}। आपके ठीक सामने कोई बड़ी वस्तु या बाधा नहीं दिख रही है। कृपया धीरे चलें और किनारों को देखने के लिए कैमरा थोड़ा घुमाएँ।`,
      },
      kn: {
        title: 'ಮುಂದೆ ಸ್ಪಷ್ಟವಾಗಿದೆ',
        body: `${lightText}. ನಿಮ್ಮ ನೇರ ಮುಂದೆ ಯಾವುದೇ ದೊಡ್ಡ ವಸ್ತು ಅಥವಾ ಅಡೆತಡೆ ಕಾಣಿಸುತ್ತಿಲ್ಲ. ನಿಧಾನವಾಗಿ ನಡೆದು ಸುತ್ತಲೂ ನೋಡಲು ಕ್ಯಾಮೆರಾ ತಿರುಗಿಸಿ.`,
      },
      ta: {
        title: 'முன்னால் தெளிவாக உள்ளது',
        body: `${lightText}. உங்கள் நேர் முன்னால் பெரிய பொருட்கள் அல்லது தடைகள் எதுவும் இல்லை. மெதுவாக நகர்ந்து பக்கங்களைப் பார்க்கவும்.`,
      },
    };
    return {
      sceneTitle: emptyMap[lang].title,
      narration: emptyMap[lang].body,
      hazardAlert: '',
    };
  }

  const hazardItems = objects.filter((o) => o.isHazard);
  const topItems = (focusMode === 'safety' && hazardItems.length > 0 ? hazardItems : objects).slice(0, 5);

  const primaryHazard = hazardItems[0];
  let hazardAlert = '';
  if (primaryHazard) {
    const dir = DIRECTION_LABELS[primaryHazard.direction][lang];
    const dist = DISTANCE_LABELS[primaryHazard.distance][lang];
    if (lang === 'en') {
      hazardAlert = `Caution: ${primaryHazard.translatedName} at ${dir}, ${dist.toLowerCase()}.`;
    } else if (lang === 'hi') {
      hazardAlert = `सावधान: ${dir} ${primaryHazard.translatedName} है, ${dist}।`;
    } else if (lang === 'kn') {
      hazardAlert = `ಎಚ್ಚರಿಕೆ: ${dir} ${primaryHazard.translatedName} ಇದೆ, ${dist}.`;
    } else {
      hazardAlert = `கவனம்: ${dir} ${primaryHazard.translatedName} உள்ளது, ${dist}.`;
    }
  }

  const phrases = topItems.map((item) => {
    const dir = DIRECTION_LABELS[item.direction][lang];
    const dist = DISTANCE_LABELS[item.distance][lang];
    if (lang === 'en') return `${item.translatedName} at ${dir}, ${dist.toLowerCase()}`;
    if (lang === 'hi') return `${dir} ${item.translatedName} (${dist})`;
    if (lang === 'kn') return `${dir} ${item.translatedName} (${dist})`;
    return `${dir} ${item.translatedName} (${dist})`;
  });

  const textNote: Record<SupportedLanguage, string> = {
    en: ' Offline mode detects objects and obstacles; connect to the internet to read small printed text.',
    hi: ' ऑफ़लाइन मोड वस्तुओं और बाधाओं को पहचानता है; छोटे लिखे अक्षर पढ़ने के लिए इंटरनेट से जुड़ें।',
    kn: ' ಆಫ್‌ಲೈನ್ ಮೋಡ್ ವಸ್ತುಗಳು ಮತ್ತು ಅಡೆತಡೆಗಳನ್ನು ಗುರುತಿಸುತ್ತದೆ; ಸಣ್ಣ ಬರಹ ಓದಲು ಇಂಟರ್ನೆಟ್ ಸಂಪರ್ಕಿಸಿ.',
    ta: ' ஆஃப்லைன் நிலை பொருட்கள் மற்றும் தடைகளை அறியும்; சிறிய எழுத்துகளைப் படிக்க இணையத்தை இணைக்கவும்.',
  };

  let narration = '';
  if (lang === 'en') {
    narration = `${hazardAlert ? `${hazardAlert} ` : ''}${lightText}. Offline scan detects: ${phrases.join('; ')}.${focusMode === 'text' ? textNote.en : ''}`;
  } else if (lang === 'hi') {
    narration = `${hazardAlert ? `${hazardAlert} ` : ''}${lightText}। ऑफ़लाइन पहचान में सामने मिला: ${phrases.join(', ')}।${focusMode === 'text' ? textNote.hi : ''}`;
  } else if (lang === 'kn') {
    narration = `${hazardAlert ? `${hazardAlert} ` : ''}${lightText}. ಆಫ್‌ಲೈನ್ ಸ್ಕ್ಯಾನ್‌ನಲ್ಲಿ ಕಂಡುಬಂದದ್ದು: ${phrases.join(', ')}.${focusMode === 'text' ? textNote.kn : ''}`;
  } else {
    narration = `${hazardAlert ? `${hazardAlert} ` : ''}${lightText}. ஆஃப்லைன் ஆய்வில் கண்டறியப்பட்டவை: ${phrases.join(', ')}.${focusMode === 'text' ? textNote.ta : ''}`;
  }

  const titlePrefix: Record<SupportedLanguage, string> = {
    en: `Offline: ${topItems[0].translatedName}`,
    hi: `ऑफ़लाइन: ${topItems[0].translatedName}`,
    kn: `ಆಫ್‌ಲೈನ್: ${topItems[0].translatedName}`,
    ta: `ஆஃப்லைன்: ${topItems[0].translatedName}`,
  };

  return {
    sceneTitle: titlePrefix[lang],
    narration,
    hazardAlert,
  };
}

export async function runOfflineVisionAnalysis(
  canvas: HTMLCanvasElement,
  language: SupportedLanguage,
  focusMode: FocusMode
): Promise<{ entry: NarrationEntry; boxes: BoundingBoxOverlay[] }> {
  const model = await preloadOfflineVisionModel();
  const predictions = await model.detect(canvas, 10, 0.38);
  const lightingSlot = analyzeAmbientLighting(canvas);

  const imgW = canvas.width || 1;
  const imgH = canvas.height || 1;

  const enriched = predictions
    .map((pred) => {
      const [bx, by, bw, bh] = pred.bbox;
      const centerXRatio = (bx + bw / 2) / imgW;
      const bottomYRatio = (by + bh) / imgH;
      const areaRatio = (bw * bh) / (imgW * imgH);
      const direction = getDirectionSlot(centerXRatio);
      const distance = getDistanceSlot(areaRatio, bottomYRatio);
      const isHazard =
        HAZARD_CLASSES.has(pred.class) ||
        (OBSTACLE_CLASSES.has(pred.class) && distance === 'near');
      const translatedName = translateClass(pred.class, language);

      return {
        rawClass: pred.class,
        translatedName,
        direction,
        distance,
        isHazard,
        score: pred.score,
        box: {
          label: translatedName,
          clockDirection: DIRECTION_LABELS[direction][language],
          distance: DISTANCE_LABELS[distance][language],
          score: pred.score,
          x: Math.max(0, bx / imgW),
          y: Math.max(0, by / imgH),
          width: Math.min(1, bw / imgW),
          height: Math.min(1, bh / imgH),
          isHazard,
        } as BoundingBoxOverlay,
      };
    })
    .sort((a, b) => {
      if (a.isHazard !== b.isHazard) return a.isHazard ? -1 : 1;
      const distRank = { near: 0, mid: 1, far: 2 };
      if (distRank[a.distance] !== distRank[b.distance]) {
        return distRank[a.distance] - distRank[b.distance];
      }
      return b.score - a.score;
    });

  const { sceneTitle, narration, hazardAlert } = buildOfflineNarration(
    enriched,
    lightingSlot,
    language,
    focusMode
  );

  const objects: DetectedObject[] = enriched.slice(0, 6).map((item) => ({
    name: item.translatedName,
    clockDirection: DIRECTION_LABELS[item.direction][language],
    distance: DISTANCE_LABELS[item.distance][language],
    score: Math.round(item.score * 100),
  }));

  const entry: NarrationEntry = {
    id: `offline-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    sceneTitle,
    narration,
    hazardAlert,
    lighting: LIGHTING_LABELS[lightingSlot][language],
    extractedText: [],
    objects,
    language,
    focusMode,
    engine: 'offline-ondevice',
    timestamp: Date.now(),
  };

  return {
    entry,
    boxes: enriched.map((e) => e.box),
  };
}
