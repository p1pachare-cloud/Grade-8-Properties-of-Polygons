import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { spawnSync } from 'child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env.local if present
const envLocalPath = path.resolve(__dirname, '../.env.local');
if (fs.existsSync(envLocalPath)) {
  if (process.loadEnvFile) {
    try {
      process.loadEnvFile(envLocalPath);
    } catch (e) {}
  }
  // Manual parse fallback
  try {
    const content = fs.readFileSync(envLocalPath, 'utf8');
    for (const line of content.split(/\r?\n/)) {
      const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
      if (match) {
        const key = match[1];
        let val = match[2] || '';
        if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
          val = val.slice(1, -1);
        }
        if (!process.env[key]) {
          process.env[key] = val.trim();
        }
      }
    }
  } catch (e) {}
}

const STYLE_SETTINGS = {
  celebration:   { stability: 0.12, similarity_boost: 0.45, style: 0.75, use_speaker_boost: true },
  encouragement: { stability: 0.16, similarity_boost: 0.50, style: 0.65, use_speaker_boost: true },
  question:      { stability: 0.20, similarity_boost: 0.55, style: 0.55, use_speaker_boost: true },
  emphasis:      { stability: 0.16, similarity_boost: 0.50, style: 0.60, use_speaker_boost: true },
  thinking:      { stability: 0.24, similarity_boost: 0.60, style: 0.35, use_speaker_boost: true },
  statement:     { stability: 0.20, similarity_boost: 0.55, style: 0.50, use_speaker_boost: true },
  instruction:   { stability: 0.20, similarity_boost: 0.55, style: 0.50, use_speaker_boost: true },
};

const phrases = [
  // Wonder
  { text: "Mike is designing a brand new stop sign for his town.", style: 'thinking' },
  { text: "It has eight equal sides, and every corner must be cut at exactly the same angle. How big is each corner?", style: 'question' },
  { text: "Let's discover the secret rules that every polygon follows!", style: 'encouragement' },

  // Story
  { text: "John, Mike, Sarah, Emma, Liam, Sofia, Noah, Aisha, Carlos, and Yuki are the Global Shape Architects, a club of friends who meet online from ten different countries.", style: 'statement' },
  { text: "They are planning the World Shape Expo, a park where every building, garden, and gate is shaped like a polygon.", style: 'statement' },
  { text: "Suddenly, a blueprint storm swirls through the studio, and every plan loses its angles and numbers!", style: 'emphasis' },
  { text: "Sofia in Rome remembers an eight-sided castle. If they learn how the angles inside a polygon add up, they can rebuild its plan.", style: 'statement' },
  { text: "Yuki in Kyoto spots hexagon patterns in a wooden screen, and Aisha in Mumbai sketches a pentagon and draws every diagonal she can find.", style: 'statement' },
  { text: "Every corner, every side, and every diagonal follows a rule. Find the rules, and the blueprints come back to life!", style: 'emphasis' },

  // Learn cards & Stations
  { text: "Pick one corner and draw lines to every other corner. Watch the polygon split into triangles! Each triangle holds 180°.", style: 'instruction' },
  { text: "Walk around the shape and turn at every corner. How much do you turn in total? One full circle: 360°!", style: 'question' },
  { text: "A diagonal joins two corners that are not next to each other. Can you find them all without double-counting?", style: 'instruction' },
  { text: "A regular polygon has equal sides and equal angles. So every angle is the same size: total angle sum divided by n!", style: 'instruction' },
  { text: "If a polygon caves inwards, we call it concave. If it bulges outwards everywhere, it is convex.", style: 'instruction' },
  { text: "Shapes fit together without gaps when the angles around a point add up to three hundred sixty degrees.", style: 'instruction' },

  // Feedback
  { text: "Amazing! You found the rule! You are a true shape architect!", style: 'celebration' },
  { text: "Not quite! Let's look at the shape again.", style: 'encouragement' },
  { text: "Watch the angles closely. Can you count the triangles with me?", style: 'thinking' },
  { text: "That is a side, not a diagonal!", style: 'encouragement' },

  // Badges
  { text: "Badge unlocked! You are a Blueprint Rescuer!", style: 'celebration' },
  { text: "Badge unlocked! Angle Architect! You completed all six stations!", style: 'celebration' },
  { text: "Badge unlocked! Polygon Champion! You scored over eighty percent!", style: 'celebration' },

  // Reflect
  { text: "What an adventure! Can you tell me one rule about polygons that surprised you?", style: 'thinking' },
  { text: "Now it is your turn. Can you design a polygon with the angles you choose?", style: 'question' },
  { text: "Lesson complete! You are a Global Shape Architect!", style: 'celebration' },
];

function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 45);
}

function generateNeuralTTS(text, filePath) {
  try {
    const res = spawnSync('edge-tts', [
      '--voice', 'en-US-JennyNeural',
      '--text', text,
      '--write-media', filePath,
    ]);
    return res.status === 0 && fs.existsSync(filePath) && fs.statSync(filePath).size > 100;
  } catch (e) {
    return false;
  }
}

async function run() {
  const apiKey = (process.env.VITE_ELEVENLABS_API_KEY || process.env.ELEVENLABS_API_KEY || '').trim();
  const audioDir = path.resolve(__dirname, '../public/assets/audio');
  if (!fs.existsSync(audioDir)) {
    fs.mkdirSync(audioDir, { recursive: true });
  }

  // Remove stale or 0-byte audio files
  if (fs.existsSync(audioDir)) {
    const existing = fs.readdirSync(audioDir);
    for (const f of existing) {
      if (f.endsWith('.mp3')) {
        const full = path.join(audioDir, f);
        if (fs.statSync(full).size === 0) {
          try { fs.unlinkSync(full); } catch (e) {}
        }
      }
    }
  }

  const audioMap = {};

  for (let i = 0; i < phrases.length; i++) {
    const { text, style } = phrases[i];
    const filename = `audio_${slugify(text)}_${i}.mp3`;
    const filePath = path.join(audioDir, filename);
    const publicPath = `/assets/audio/${filename}`;

    // Skip if already generated and valid
    if (fs.existsSync(filePath) && fs.statSync(filePath).size > 1000) {
      audioMap[text] = publicPath;
      console.log(`[skip] Already exists: ${filename} (${fs.statSync(filePath).size} bytes)`);
      continue;
    }

    console.log(`[generating ${i + 1}/${phrases.length}] ${text.slice(0, 30)}...`);

    let generated = false;

    // 1. Try ElevenLabs API if key is present
    if (apiKey) {
      try {
        const resp = await fetch('https://api.elevenlabs.io/v1/text-to-speech/Xb7hH8MSUJpSbSDYk0k2', {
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
        });

        if (resp.ok) {
          const buffer = Buffer.from(await resp.arrayBuffer());
          fs.writeFileSync(filePath, buffer);
          audioMap[text] = publicPath;
          console.log(`Saved via ElevenLabs: ${filename} (${buffer.length} bytes)`);
          generated = true;
          await new Promise((r) => setTimeout(r, 400));
        } else {
          console.warn(`ElevenLabs returned ${resp.status}. Using studio neural generator...`);
        }
      } catch (e) {
        console.warn(`ElevenLabs error: ${e.message}. Using studio neural generator...`);
      }
    }

    // 2. If ElevenLabs didn't generate, use the system's studio neural engine
    if (!generated) {
      const ok = generateNeuralTTS(text, filePath);
      if (ok) {
        audioMap[text] = publicPath;
        console.log(`Saved studio MP3: ${filename} (${fs.statSync(filePath).size} bytes)`);
        generated = true;
      } else {
        console.error(`Failed to generate audio for: "${text.slice(0, 30)}"`);
      }
    }
  }

  const mapFileContent = `// Auto-generated by scripts/generate_audio.js\nexport const audioMap = ${JSON.stringify(audioMap, null, 2)};\n`;
  fs.writeFileSync(path.resolve(__dirname, '../src/utils/audioMap.js'), mapFileContent);
  console.log(`\n🎉 All ${Object.keys(audioMap).length} offline audio MP3 files generated and mapped successfully!`);
}

run();
