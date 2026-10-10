import React from 'react';

export default function Mascot({ mood = 'idle', size = 'medium', className = '' }) {
  const sizePx = size === 'large' ? 120 : size === 'medium' ? 80 : 50;

  return (
    <div
      className={`mascot-robot mascot-mood-${mood} ${className}`}
      style={{ width: sizePx, height: sizePx }}
      title={`Polly (${mood})`}
    >
      <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="pollyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#00e5ff" />
            <stop offset="50%" stopColor="#3f51b5" />
            <stop offset="100%" stopColor="#7c5cbf" />
          </linearGradient>
          <linearGradient id="antennaGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffd54f" />
            <stop offset="100%" stopColor="#ff7043" />
          </linearGradient>
          <filter id="pollyGlow">
            <feGaussianBlur stdDeviation="3.5" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Compass Needle / Antenna */}
        <line x1="50" y1="14" x2="50" y2="4" stroke="#ffd54f" strokeWidth="3" strokeLinecap="round" />
        <circle cx="50" cy="4" r="3.5" fill="#ffd54f" filter="url(#pollyGlow)" />

        {/* Regular Pentagon Body: Points at (50,14), (88,42), (73,88), (27,88), (12,42) */}
        <polygon
          points="50,14 88,42 73,88 27,88 12,42"
          fill="url(#pollyGrad)"
          filter="url(#pollyGlow)"
          stroke="#ffffff"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />

        {/* Inner Protractor Arc Marking */}
        <path
          d="M 28 68 A 24 24 0 0 1 72 68"
          fill="none"
          stroke="rgba(255, 255, 255, 0.45)"
          strokeWidth="2"
          strokeDasharray="2,2"
        />

        {/* Visor Screen */}
        <ellipse cx="50" cy="50" rx="22" ry="15" fill="#0b0826" stroke="#00e5ff" strokeWidth="1.5" />

        {/* Eyes based on mood */}
        {mood === 'happy' || mood === 'celebrating' ? (
          <>
            <path d="M 39 48 Q 44 41 49 48" stroke="#00e5ff" strokeWidth="3" fill="none" strokeLinecap="round" />
            <path d="M 51 48 Q 56 41 61 48" stroke="#00e5ff" strokeWidth="3" fill="none" strokeLinecap="round" />
          </>
        ) : mood === 'thinking' || mood === 'curious' ? (
          <>
            <circle cx="43" cy="48" r="3.5" fill="#ffd54f" />
            <ellipse cx="57" cy="46" rx="4.5" ry="2.5" fill="#ffd54f" />
          </>
        ) : (
          <>
            <circle cx="42" cy="48" r="3.5" fill="#00e5ff" />
            <circle cx="58" cy="48" r="3.5" fill="#00e5ff" />
          </>
        )}

        {/* Smile / Mouth based on mood */}
        {mood === 'celebrating' || mood === 'happy' ? (
          <path d="M 43 56 Q 50 63 57 56" stroke="#ff4081" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        ) : mood === 'thinking' ? (
          <line x1="45" y1="56" x2="55" y2="55" stroke="#ffd54f" strokeWidth="2" strokeLinecap="round" />
        ) : (
          <path d="M 44 56 Q 50 60 56 56" stroke="#ffffff" strokeWidth="2" fill="none" strokeLinecap="round" />
        )}

        {/* Little Geometric Ear Buds */}
        <circle cx="16" cy="44" r="3" fill="#ff4081" />
        <circle cx="84" cy="44" r="3" fill="#ff4081" />
      </svg>
    </div>
  );
}
