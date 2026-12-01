import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { STYLE_SETTINGS } from './api/elevenlabs.js';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const apiKey = (
    env.ELEVENLABS_API_KEY ||
    env.VITE_ELEVENLABS_API_KEY ||
    process.env.ELEVENLABS_API_KEY ||
    process.env.VITE_ELEVENLABS_API_KEY ||
    ''
  ).trim();

  return {
    plugins: [
      react(),
      {
        name: 'elevenlabs-dev-middleware',
        configureServer(server) {
          server.middlewares.use('/api/elevenlabs', async (req, res) => {
            if (req.method !== 'POST') {
              res.statusCode = 405;
              res.end();
              return;
            }
            let body = '';
            req.on('data', (chunk) => {
              body += chunk;
            });
            req.on('end', async () => {
              try {
                const { text, style = 'statement' } = JSON.parse(body || '{}');
                if (!text || typeof text !== 'string') {
                  res.statusCode = 400;
                  res.end(JSON.stringify({ error: 'Text required' }));
                  return;
                }
                if (!apiKey) {
                  res.statusCode = 503;
                  res.setHeader('Content-Type', 'application/json');
                  res.end(JSON.stringify({ error: 'ELEVENLABS_API_KEY not configured' }));
                  return;
                }
                const r = await fetch(
                  'https://api.elevenlabs.io/v1/text-to-speech/Xb7hH8MSUJpSbSDYk0k2',
                  {
                    method: 'POST',
                    headers: {
                      'xi-api-key': apiKey,
                      'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                      text,
                      model_id: 'eleven_multilingual_v2',
                      voice_settings: STYLE_SETTINGS[style] || STYLE_SETTINGS.statement,
                    }),
                  }
                );
                if (!r.ok) {
                  res.statusCode = r.status;
                  res.end();
                  return;
                }
                const buf = Buffer.from(await r.arrayBuffer());
                res.setHeader('Content-Type', 'audio/mpeg');
                res.end(buf);
              } catch (err) {
                res.statusCode = 500;
                res.setHeader('Content-Type', 'application/json');
                res.end(JSON.stringify({ error: err.message }));
              }
            });
          });
        },
      },
    ],
    server: {
      port: 3000,
      open: true,
    },
  };
});
