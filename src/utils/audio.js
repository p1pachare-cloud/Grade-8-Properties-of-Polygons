import { audioMap } from './audioMap';

// Cancel any active browser speech synthesis immediately
if (typeof window !== 'undefined' && window.speechSynthesis) {
  try {
    window.speechSynthesis.cancel();
  } catch (e) {}
}

let currentAudio = null;
let currentQueue = null;
let elevenLabsAuthFailed = false;
const memoryCache = new Map();

export const STYLE_SETTINGS = {
  celebration:   { stability: 0.12, similarity_boost: 0.45, style: 0.75, use_speaker_boost: true },
  encouragement: { stability: 0.16, similarity_boost: 0.50, style: 0.65, use_speaker_boost: true },
  question:      { stability: 0.20, similarity_boost: 0.55, style: 0.55, use_speaker_boost: true },
  emphasis:      { stability: 0.16, similarity_boost: 0.50, style: 0.60, use_speaker_boost: true },
  thinking:      { stability: 0.24, similarity_boost: 0.60, style: 0.35, use_speaker_boost: true },
  statement:     { stability: 0.20, similarity_boost: 0.55, style: 0.50, use_speaker_boost: true },
  instruction:   { stability: 0.20, similarity_boost: 0.55, style: 0.50, use_speaker_boost: true },
};

export const say = (text) => ({ text, style: 'statement' });
export const ask = (text) => ({ text, style: 'question' });
export const cheer = (text) => ({ text, style: 'encouragement' });
export const emphasize = (text) => ({ text, style: 'emphasis' });
export const think = (text) => ({ text, style: 'thinking' });
export const celebrate = (text) => ({ text, style: 'celebration' });
export const instruct = (text) => ({ text, style: 'instruction' });

export function stopNarration() {
  currentQueue = null;
  if (typeof window !== 'undefined' && window.speechSynthesis) {
    try {
      window.speechSynthesis.cancel();
    } catch (e) {}
  }
  if (currentAudio) {
    try {
      currentAudio.pause();
      currentAudio.currentTime = 0;
    } catch (e) {}
    currentAudio = null;
  }
}

export function unlockAudio() {
  getAudioContext();
}

export async function getAudioUrl(text, style = 'statement') {
  if (!text || typeof text !== 'string') return null;

  // 1. Static pre-generated audio map check
  if (audioMap && audioMap[text]) {
    return audioMap[text];
  }

  const key = `${style}::${text}`;
  if (memoryCache.has(key)) {
    return memoryCache.get(key);
  }

  // 2. Dynamic generation: try server proxy first (/api/elevenlabs)
  if (!elevenLabsAuthFailed) {
    try {
      const res = await fetch('/api/elevenlabs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, style }),
      });
      if (res.ok) {
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        memoryCache.set(key, url);
        return url;
      }
      if (res.status === 401 || res.status === 403 || res.status === 503) {
        elevenLabsAuthFailed = true;
      }
    } catch (e) {
      // Continue to client-side API fallback
    }
  }

  // 3. Fallback: direct ElevenLabs API call in browser if key is present
  const apiKey = (typeof import.meta !== 'undefined' && import.meta.env?.VITE_ELEVENLABS_API_KEY) || '';
  if (apiKey && !elevenLabsAuthFailed) {
    try {
      const res = await fetch('https://api.elevenlabs.io/v1/text-to-speech/Xb7hH8MSUJpSbSDYk0k2', {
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
      if (res.ok) {
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        memoryCache.set(key, url);
        return url;
      }
      if (res.status === 401 || res.status === 403) {
        elevenLabsAuthFailed = true;
      }
    } catch (e) {
      // Audio never blocks execution
    }
  }

  return null;
}

function playAudioClip(url, token) {
  return new Promise((resolve) => {
    if (currentQueue !== token) {
      resolve();
      return;
    }
    const audio = new Audio(url);
    currentAudio = audio;
    audio.onended = () => {
      if (currentAudio === audio) currentAudio = null;
      resolve();
    };
    audio.onerror = () => {
      if (currentAudio === audio) currentAudio = null;
      resolve();
    };
    audio.play().catch(() => resolve());
  });
}

export async function narrate(segments, enabled = true) {
  if (!enabled || !segments || !Array.isArray(segments) || segments.length === 0) {
    stopNarration();
    return;
  }
  stopNarration();
  const token = Symbol('queue');
  currentQueue = token;

  for (let i = 0; i < segments.length; i++) {
    if (currentQueue !== token) return;
    const item = segments[i];
    if (!item || !item.text) continue;
    const url = await getAudioUrl(item.text, item.style);
    if (currentQueue !== token) return;

    // Eager prefetch next segment
    if (i + 1 < segments.length && segments[i + 1]?.text) {
      getAudioUrl(segments[i + 1].text, segments[i + 1].style);
    }

    if (url) {
      await playAudioClip(url, token);
    }
  }
}

// Synthesized UI sound effects (chime for correct, buzz for incorrect, click)
let audioCtx = null;
function getAudioContext() {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) audioCtx = new AudioContextClass();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playChime() {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.08);

      gain.gain.setValueAtTime(0.001, now + idx * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.2, now + idx * 0.08 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.4);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.08);
      osc.stop(now + idx * 0.08 + 0.45);
    });
  } catch (e) {}
}

export function playBuzz() {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(150, now);
    osc.frequency.linearRampToValueAtTime(120, now + 0.25);

    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.3);
  } catch (e) {}
}

export function playClick() {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(900, now);

    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.06);
  } catch (e) {}
}
