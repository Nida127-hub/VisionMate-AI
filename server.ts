import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

type SupportedLanguage = 'en' | 'hi' | 'kn' | 'ta';
type FocusMode = 'everything' | 'safety' | 'text' | 'ask';

const LANGUAGE_PROFILES: Record<
  SupportedLanguage,
  { name: string; nativeScript: string; ttsStyle: string }
> = {
  en: {
    name: 'English',
    nativeScript: 'Clear, natural everyday English',
    ttsStyle: 'Warm, calm, articulate assistive guide speaking clearly at a brisk steady pace',
  },
  hi: {
    name: 'Hindi',
    nativeScript: 'Natural everyday Hindi written strictly in Devanagari script (हिन्दी)',
    ttsStyle: 'Warm, calm, clear Hindi assistive guide speaking naturally',
  },
  kn: {
    name: 'Kannada',
    nativeScript: 'Natural everyday Kannada written strictly in Kannada script (ಕನ್ನಡ)',
    ttsStyle: 'Warm, calm, clear Kannada assistive guide speaking naturally',
  },
  ta: {
    name: 'Tamil',
    nativeScript: 'Natural everyday Tamil written strictly in Tamil script (தமிழ்)',
    ttsStyle: 'Warm, calm, clear Tamil assistive guide speaking naturally',
  },
};

const VALID_VOICES = new Set(['Kore', 'Zephyr', 'Puck', 'Charon', 'Fenrir']);

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function buildVisionSystemInstruction(
  language: SupportedLanguage,
  focusMode: FocusMode,
  fastMode: boolean
): string {
  const lang = LANGUAGE_PROFILES[language];
  const lengthRule = fastMode
    ? 'Be ultra-concise: respond in 1 to 2 crisp spoken sentences (under 30 words) so it can be spoken immediately in real time.'
    : 'Keep narration vivid, direct, and concise: 2 to 3 clear spoken sentences so it sounds natural and fast aloud.';

  const modeGuidance: Record<FocusMode, string> = {
    everything: `Describe the surroundings directly to a blind user: lead immediately with any hazard or clear path, then key people, objects with clock-face direction (9 left, 12 ahead, 3 right), colors, lighting, and visible text. ${lengthRule}`,
    safety: `Focus urgently on walking safety: immediate obstacles, vehicles, traffic signals, steps, curbs, people in path, or confirm path is clear. ${lengthRule}`,
    text: `Read all clearly visible signs, labels, menus, prices, or text verbatim in logical order, briefly noting where they are. ${lengthRule}`,
    ask: `Answer the user's question directly and accurately with helpful clock-face direction if relevant. ${lengthRule}`,
  };

  return [
    `You are Drishti, an ultra-fast real-time sighted guide for a blind person.`,
    `Respond entirely in ${lang.name} (${lang.nativeScript}). Speak in second person ("Ahead at 12 o'clock..."). Never say "In this image" or "This photo shows".`,
    modeGuidance[focusMode],
    `If there is NO immediate physical hazard, return "" for hazardAlert.`,
  ].join('\n');
}

const VISION_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    sceneTitle: {
      type: Type.STRING,
      description: 'Short 2-4 word scene title in target language.',
    },
    narration: {
      type: Type.STRING,
      description: 'Direct, clear spoken narration in target language.',
    },
    hazardAlert: {
      type: Type.STRING,
      description: 'Short urgent warning if hazard exists, else empty string.',
    },
    lighting: {
      type: Type.STRING,
      description: 'Brief lighting condition (e.g. Daylight, Indoor, Dim).',
    },
    extractedText: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Visible sign/label text lines if any.',
    },
    objects: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          clockDirection: { type: Type.STRING },
          distance: { type: Type.STRING },
          note: { type: Type.STRING },
        },
        required: ['name', 'clockDirection', 'distance'],
      },
      description: 'Up to 4 key objects or people detected.',
    },
  },
  required: ['sceneTitle', 'narration', 'hazardAlert', 'lighting', 'extractedText', 'objects'],
};

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '12mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, timestamp: Date.now() });
  });

  app.post('/api/vision/describe', async (req, res) => {
    const startedAt = Date.now();
    try {
      const {
        imageBase64,
        mimeType = 'image/jpeg',
        language = 'en',
        focusMode = 'everything',
        question = '',
        fastMode = false,
      } = req.body as {
        imageBase64?: string;
        mimeType?: string;
        language?: SupportedLanguage;
        focusMode?: FocusMode;
        question?: string;
        fastMode?: boolean;
      };

      if (!imageBase64 || typeof imageBase64 !== 'string') {
        res.status(400).json({ error: 'Missing imageBase64 payload.' });
        return;
      }

      const safeLang: SupportedLanguage =
        language in LANGUAGE_PROFILES ? language : 'en';
      const safeFocus: FocusMode =
        focusMode === 'everything' ||
        focusMode === 'safety' ||
        focusMode === 'text' ||
        focusMode === 'ask'
          ? focusMode
          : 'everything';

      const cleanBase64 = imageBase64.replace(/^data:[^;]+;base64,/, '');
      const allowedMime = /^image\/(jpeg|png|webp)$/.test(mimeType)
        ? mimeType
        : 'image/jpeg';

      const userPrompt =
        safeFocus === 'ask' && question.trim()
          ? `Question: "${question.trim().slice(0, 240)}". Answer in ${LANGUAGE_PROFILES[safeLang].name}.`
          : `Describe right now in ${LANGUAGE_PROFILES[safeLang].name} (${safeFocus}).`;

      const ai = getGeminiClient();
      const systemInstruction = buildVisionSystemInstruction(
        safeLang,
        safeFocus,
        Boolean(fastMode)
      );

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: allowedMime,
                data: cleanBase64,
              },
            },
            { text: userPrompt },
          ],
        },
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: VISION_RESPONSE_SCHEMA,
        },
      });

      const rawText = (response.text ?? '').trim();

      if (!rawText) {
        throw new Error('Vision model returned an empty description.');
      }

      // Safely strip accidental markdown fences if any model includes them
      const cleanedJson = rawText
        .replace(/^```json\s*/i, '')
        .replace(/^```\s*/i, '')
        .replace(/\s*```$/i, '')
        .trim();

      let parsed: Record<string, unknown>;
      try {
        parsed = JSON.parse(cleanedJson) as Record<string, unknown>;
      } catch {
        // If model responded with plain prose instead of JSON, wrap cleanly so client never crashes
        parsed = {
          sceneTitle: 'Live surroundings',
          narration: cleanedJson,
          hazardAlert: '',
          lighting: '',
          extractedText: [],
          objects: [],
        };
      }

      res.json({
        sceneTitle: typeof parsed.sceneTitle === 'string' ? parsed.sceneTitle : 'Live view',
        narration: typeof parsed.narration === 'string' ? parsed.narration : cleanedJson,
        hazardAlert: typeof parsed.hazardAlert === 'string' ? parsed.hazardAlert : '',
        lighting: typeof parsed.lighting === 'string' ? parsed.lighting : '',
        extractedText: Array.isArray(parsed.extractedText) ? parsed.extractedText : [],
        objects: Array.isArray(parsed.objects) ? parsed.objects : [],
        language: safeLang,
        focusMode: safeFocus,
        engine: 'cloud-gemini',
        latencyMs: Date.now() - startedAt,
        timestamp: Date.now(),
      });
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Unable to analyze surroundings right now.';
      const status =
        typeof (err as { status?: number })?.status === 'number'
          ? (err as { status: number }).status
          : 500;
      console.error('[vision/describe] error:', message);
      res.status(status >= 400 && status < 600 ? status : 500).json({ error: message });
    }
  });

  app.post('/api/speech/synthesize', async (req, res) => {
    try {
      const { text, language = 'en', voiceName = 'Kore' } = req.body as {
        text?: string;
        language?: SupportedLanguage;
        voiceName?: string;
      };

      if (!text || typeof text !== 'string' || !text.trim()) {
        res.status(400).json({ error: 'Missing text to synthesize.' });
        return;
      }

      const safeLang: SupportedLanguage =
        language in LANGUAGE_PROFILES ? language : 'en';
      const safeVoice = VALID_VOICES.has(voiceName) ? voiceName : 'Kore';

      const ai = getGeminiClient();
      const response = await ai.models.generateContent({
        model: 'gemini-3.8-flash-lite-tts',
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: text.trim().slice(0, 1000),
                speechMetadata: {
                  style: LANGUAGE_PROFILES[safeLang].ttsStyle,
                },
              },
            ],
          },
        ],
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: safeVoice },
            },
          },
        },
      });

      const audioBase64 =
        response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

      if (!audioBase64) {
        res.status(502).json({ error: 'Speech synthesis returned no audio data.' });
        return;
      }

      res.json({
        audioBase64,
        mimeType: 'audio/wav',
      });
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Speech synthesis failed.';
      const status =
        typeof (err as { status?: number })?.status === 'number'
          ? (err as { status: number }).status
          : 500;
      console.error('[speech/synthesize] error:', message);
      res.status(status >= 400 && status < 600 ? status : 500).json({ error: message });
    }
  });

  // Ensure unknown /api/* routes ALWAYS return JSON (never fall through to HTML <!doctype>)
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API route not found.' });
  });

  // Global Express JSON error handler (e.g., invalid JSON body or payload too large)
  app.use((err: unknown, req: Request, res: Response, next: NextFunction) => {
    if (req.path.startsWith('/api/')) {
      const status =
        typeof (err as { status?: number })?.status === 'number'
          ? (err as { status: number }).status
          : 500;
      const message = err instanceof Error ? err.message : 'Server error';
      res.status(status).json({ error: message });
      return;
    }
    next(err);
  });

  const distPath = path.resolve(__dirname, 'dist');
  const hasDist = fs.existsSync(path.join(distPath, 'index.html'));
  const isDevMode =
    process.env.NODE_ENV !== 'production' &&
    (process.env.NODE_ENV === 'development' ||
      process.env.npm_lifecycle_event === 'dev' ||
      process.execArgv.some((arg) => arg.includes('tsx')));
  const isProd = process.env.NODE_ENV === 'production' || (!isDevMode && hasDist);

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(distPath));
    app.use((req, res, next) => {
      if (req.method === 'GET' && !req.path.startsWith('/api/')) {
        res.sendFile(path.join(distPath, 'index.html'));
        return;
      }
      next();
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Drishti server (${isProd ? 'production' : 'development'}) listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Drishti server:', err);
  process.exit(1);
});
