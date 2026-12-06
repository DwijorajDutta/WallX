import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ALLOWED_STYLES = new Set([
  'Architectural',
  'Landscape',
  'Sculptural',
  'Botanical',
  'Geometric',
  'Minimalist',
  'Cosmic',
  'Kinetic',
  'Chromatic',
  'Organic',
]);

function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

const aiClient = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '1mb' }));

  app.post('/api/wallx-ai/generate', async (req, res) => {
    try {
      const { prompt, artistName, wallpaperName, style } = req.body ?? {};

      if (
        typeof prompt !== 'string' ||
        typeof artistName !== 'string' ||
        typeof wallpaperName !== 'string' ||
        typeof style !== 'string'
      ) {
        res.status(400).json({ error: 'All fields (prompt, artistName, wallpaperName, style) are required.' });
        return;
      }

      const promptWords = countWords(prompt);
      const artistWords = countWords(artistName);
      const nameWords = countWords(wallpaperName);

      if (promptWords < 1 || promptWords >= 1000) {
        res.status(400).json({ error: 'Prompt must be between 1 and 999 words.' });
        return;
      }
      if (artistWords < 1 || artistWords >= 64) {
        res.status(400).json({ error: 'Artist name must be between 1 and 63 words.' });
        return;
      }
      if (nameWords < 1 || nameWords >= 100) {
        res.status(400).json({ error: 'Wallpaper name must be between 1 and 99 words.' });
        return;
      }
      if (!ALLOWED_STYLES.has(style)) {
        res.status(400).json({ error: 'Please select a valid existing WallX style.' });
        return;
      }

      if (!process.env.GEMINI_API_KEY) {
        res.status(500).json({
          error: 'GEMINI_API_KEY is not configured. Add it in Settings > Secrets to use WallX.ai.',
        });
        return;
      }

      const response = await aiClient.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Create a fine-art wallpaper visual composition blueprint for:
Title: "${wallpaperName.trim()}"
Artist: "${artistName.trim()}"
Style: "${style}"
Visual Prompt: "${prompt.trim()}"

Design 8 to 16 rich, painterly, layered geometric/organic elements in normalized 0..1 coordinates so that the rendered 4K artwork faithfully depicts the subject, mood, lighting, and style described in the prompt.`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction:
            'You are the lead visual director for WallX.ai, an artistic wallpaper gallery. Output strictly valid JSON matching the schema. Use rich, harmonious hex colors (#RRGGBB), layered depth (background gradients, atmospheric glow, optional celestial body, foreground/midground shapes from back to front), and crisp aesthetic restraint.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              bgTop: { type: Type.STRING, description: 'Hex color #RRGGBB for sky/top background' },
              bgMid: { type: Type.STRING, description: 'Hex color #RRGGBB for middle background' },
              bgBottom: { type: Type.STRING, description: 'Hex color #RRGGBB for bottom background' },
              gradientAngleDeg: { type: Type.NUMBER, description: '0 to 360' },
              glowX: { type: Type.NUMBER, description: 'Normalized 0..1' },
              glowY: { type: Type.NUMBER, description: 'Normalized 0..1' },
              glowRadius: { type: Type.NUMBER, description: 'Normalized 0.2..1.2' },
              glowColor: { type: Type.STRING, description: 'Hex color #RRGGBB' },
              glowOpacity: { type: Type.NUMBER, description: '0.05..0.85' },
              starCount: { type: Type.INTEGER, description: '0 to 160 pinpoint stars' },
              mistBands: { type: Type.INTEGER, description: '0 to 5 atmospheric mist layers' },
              grainIntensity: { type: Type.INTEGER, description: '4 to 18' },
              celestial: {
                type: Type.OBJECT,
                properties: {
                  type: {
                    type: Type.STRING,
                    description: 'One of: none, sun, moon, crescent, eclipse, planet_ringed, nebula',
                  },
                  x: { type: Type.NUMBER },
                  y: { type: Type.NUMBER },
                  radius: { type: Type.NUMBER },
                  color: { type: Type.STRING },
                  glowColor: { type: Type.STRING },
                },
                required: ['type', 'x', 'y', 'radius', 'color', 'glowColor'],
              },
              shapes: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    type: {
                      type: Type.STRING,
                      description:
                        'One of: mountain_ridge, wave_ribbon, arch, pillar, sphere, ring, polygon, beam, tree_silhouette, torii_gate, organic_blob, contour_ring, horizon_line',
                    },
                    x: { type: Type.NUMBER },
                    y: { type: Type.NUMBER },
                    width: { type: Type.NUMBER },
                    height: { type: Type.NUMBER },
                    rotationDeg: { type: Type.NUMBER },
                    color: { type: Type.STRING },
                    secondaryColor: { type: Type.STRING },
                    opacity: { type: Type.NUMBER },
                    strokeOnly: { type: Type.BOOLEAN },
                    strokeWidth: { type: Type.NUMBER },
                    blurPx: { type: Type.NUMBER },
                    points: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          x: { type: Type.NUMBER },
                          y: { type: Type.NUMBER },
                        },
                        required: ['x', 'y'],
                      },
                    },
                  },
                  required: ['type', 'x', 'y', 'width', 'height', 'rotationDeg', 'color', 'opacity'],
                },
              },
              palette: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Exactly 3 representative hex colors (#RRGGBB)',
              },
              curatorialNote: {
                type: Type.STRING,
                description: 'One concise curatorial sentence describing the finished artwork.',
              },
            },
            required: [
              'bgTop',
              'bgMid',
              'bgBottom',
              'gradientAngleDeg',
              'glowX',
              'glowY',
              'glowRadius',
              'glowColor',
              'glowOpacity',
              'starCount',
              'mistBands',
              'grainIntensity',
              'celestial',
              'shapes',
              'palette',
              'curatorialNote',
            ],
          },
        },
      });

      const rawText = response.text?.trim();
      if (!rawText) {
        res.status(502).json({ error: 'Gemini did not return an artwork blueprint. Please try again.' });
        return;
      }

      const scene = JSON.parse(rawText);
      res.json({ scene });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to generate AI wallpaper.';
      res.status(500).json({ error: message });
    }
  });

  if (process.env.NODE_ENV === 'production') {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`WallX server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start WallX server:', err);
  process.exit(1);
});
