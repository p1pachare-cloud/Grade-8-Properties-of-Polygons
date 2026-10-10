import React, { useState, useEffect } from 'react';
import { ArrowRight, Sparkles, HelpCircle, Compass } from 'lucide-react';
import Mascot from '../Mascot';
import { regularPolygon } from '../../engine/geometry';
import { regularInterior, polygonName } from '../../engine/polygonMath';
import { wonderNarration } from '../../utils/narration';
import { narrate, playClick, playChime } from '../../utils/audio';

export default function WonderPhase({ onNext, audioEnabled }) {
  const [sides, setSides] = useState(8);
  const [revealed, setRevealed] = useState(false);
  const [userGuess, setUserGuess] = useState('');

  const pts = regularPolygon(sides, 160, 160, 110);
  const interiorAngle = Math.round(regularInterior(sides));

  useEffect(() => {
    narrate(wonderNarration(), audioEnabled);
  }, [audioEnabled]);

  const handleReveal = () => {
    playChime();
    setRevealed(true);
  };

  return (
    <div className="phase-container wonder-phase">
      <div className="glass-card phase-card">
        <div className="phase-header">
          <div>
            <span className="phase-tag">PHASE 1 — WONDER</span>
            <h2>The Mystery of the Stop Sign Corner</h2>
          </div>
          <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Cape Town, South Africa 🇿🇦
          </span>
        </div>

        <div className="wonder-content-grid">
          {/* Visual Interactive Octagon Display */}
          <div className="wonder-visual-panel">
            <span style={{ fontSize: '0.95rem', fontWeight: 800, color: '#ffd54f' }}>
              Mike's Workshop · The 8-Sided Stop Sign Blueprint
            </span>

            <div className="interactive-svg-stage" style={{ width: 320, height: 320 }}>
              <svg viewBox="0 0 320 320" width="100%" height="100%">
                <defs>
                  <linearGradient id="stopSignGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#ef5350" />
                    <stop offset="100%" stopColor="#c62828" />
                  </linearGradient>
                  <filter id="neonGlow">
                    <feGaussianBlur stdDeviation="4" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>

                {/* Stop Sign Post */}
                <line x1="160" y1="270" x2="160" y2="315" stroke="#78909c" strokeWidth="12" strokeLinecap="round" />

                {/* Stop sign border & background */}
                <polygon
                  points={pts.map(p => `${p.x},${p.y}`).join(' ')}
                  fill="url(#stopSignGrad)"
                  stroke="#ffffff"
                  strokeWidth="5"
                  strokeLinejoin="round"
                  filter="url(#neonGlow)"
                />

                {/* White Inner Rim */}
                <polygon
                  points={pts.map(p => `${160 + (p.x - 160) * 0.9},${160 + (p.y - 160) * 0.9}`).join(' ')}
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />

                {/* Corner angle highlight arcs */}
                {pts.map((p, idx) => (
                  <circle
                    key={idx}
                    cx={p.x}
                    cy={p.y}
                    r="8"
                    fill="#ffd54f"
                    stroke="#ffffff"
                    strokeWidth="2"
                  />
                ))}

                {/* Stop sign text or question mark */}
                <text
                  x="160"
                  y="170"
                  fill="#ffffff"
                  fontSize={sides === 8 ? "38" : "28"}
                  fontWeight="900"
                  fontFamily="var(--font-display)"
                  textAnchor="middle"
                >
                  {sides === 8 ? 'STOP' : polygonName(sides).toUpperCase()}
                </text>
              </svg>
            </div>

            {/* Side adjuster slider */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, width: '90%' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                <span style={{ color: 'var(--text-muted)' }}>Polygon sides:</span>
                <span style={{ color: '#00e5ff', fontWeight: 800 }}>{sides} sides ({polygonName(sides)})</span>
              </div>
              <input
                type="range"
                min="3"
                max="12"
                value={sides}
                onChange={(e) => {
                  playClick();
                  setSides(Number(e.target.value));
                  setRevealed(false);
                }}
                className="slider-input"
              />
            </div>
          </div>

          {/* Wonder Story Hook & Question Card */}
          <div className="wonder-text-panel">
            <div className="wonder-speech-bubble">
              <p className="wonder-lead-text">
                "Mike is designing a brand-new street sign for his town. It has <strong>eight equal sides</strong>, and every corner must be cut at exactly the same angle."
              </p>
              <p className="wonder-question-text" style={{ color: '#ffd54f', fontSize: '1.2rem', marginTop: 10 }}>
                🤔 How big is each corner angle? Can we calculate it without guessing?
              </p>
            </div>

            <div className="mystery-angle-box glass-card" style={{ padding: 18, textAlign: 'center' }}>
              <span style={{ fontSize: '0.95rem', color: 'var(--text-muted)', display: 'block' }}>
                Corner angle of this regular {polygonName(sides)}:
              </span>
              <div style={{ fontSize: '2.5rem', fontFamily: 'var(--font-display)', fontWeight: 800, color: '#00e5ff', margin: '8px 0' }}>
                {revealed ? `${interiorAngle}°` : '?°'}
              </div>
              {!revealed ? (
                <button className="btn btn-secondary" onClick={handleReveal} style={{ padding: '8px 16px', fontSize: '0.9rem' }}>
                  <HelpCircle size={16} />
                  <span>Peek at the Math Rule</span>
                </button>
              ) : (
                <p style={{ fontSize: '0.88rem', color: '#81c784', margin: 0 }}>
                  Formula: (8 − 2) × 180° ÷ 8 = 1080° ÷ 8 = <strong>135°</strong>!
                </p>
              )}
            </div>

            {/* Mascot Polly reaction */}
            <div className="wonder-mascot-row" style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <Mascot mood={revealed ? 'happy' : 'curious'} size="medium" />
              <p style={{ fontSize: '0.95rem', color: 'var(--text-secondary)', fontStyle: 'italic', margin: 0 }}>
                "Polly the Pentagon robot is ready! Let's discover the secret rules that every polygon follows across the world!"
              </p>
            </div>

            {/* Navigation Button */}
            <button className="btn btn-primary" onClick={onNext} style={{ alignSelf: 'flex-start', marginTop: 10 }}>
              <span>Enter The Story</span>
              <ArrowRight size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
