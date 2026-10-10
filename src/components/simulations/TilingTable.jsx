import React, { useState } from 'react';
import { Grid, Sparkles, CheckCircle2, RotateCcw, AlertTriangle, Plus } from 'lucide-react';
import RuleCard from '../shared/RuleCard';
import { RULE_CARDS } from '../../data/ruleCards';
import { regularInterior, polygonName, fillsPoint } from '../../engine/polygonMath';
import { playClick, playChime, playBuzz } from '../../utils/audio';

const SHAPE_PIECES = [
  { n: 3, name: 'Triangle', angle: 60, color: '#00e5ff' },
  { n: 4, name: 'Square', angle: 90, color: '#ffd54f' },
  { n: 5, name: 'Pentagon', angle: 108, color: '#ff4081' },
  { n: 6, name: 'Hexagon', angle: 120, color: '#4caf50' },
  { n: 8, name: 'Octagon', angle: 135, color: '#ff7043' },
];

export default function TilingTable({ onComplete, onInteract }) {
  const [selectedPieces, setSelectedPieces] = useState([6, 6]); // starts with 2 hexagons (240°)
  const [step, setStep] = useState('explore'); // 'explore' | 'rule' | 'checkpoint'

  // Gates: single tilings >= 2, combo tilings >= 1
  const [singleTilingsDone, setSingleTilingsDone] = useState(0);
  const [comboTilingsDone, setComboTilingsDone] = useState(0);

  // Checkpoint State
  const [cpRound, setCpRound] = useState(0);
  const [cpAns, setCpAns] = useState('');
  const [cpFeedback, setCpFeedback] = useState(null);

  const angleSum = selectedPieces.reduce((sum, nVal) => sum + regularInterior(nVal), 0);
  const isExactFit = Math.abs(angleSum - 360) < 1e-6;
  const isGap = angleSum < 360;
  const isOverlap = angleSum > 360;

  const handleAddPiece = (nVal) => {
    playClick();
    const next = [...selectedPieces, nVal];
    setSelectedPieces(next);

    const nextSum = next.reduce((sum, v) => sum + regularInterior(v), 0);
    if (Math.abs(nextSum - 360) < 1e-6) {
      playChime();
      const allSame = next.every(v => v === next[0]);
      if (allSame) {
        setSingleTilingsDone(prev => prev + 1);
        if (onInteract) onInteract('singleTilings');
      } else {
        setComboTilingsDone(prev => prev + 1);
        if (onInteract) onInteract('comboTilings');
      }
    }
  };

  const handleClearPieces = () => {
    playClick();
    setSelectedPieces([]);
  };

  const handlePreset = (pieces) => {
    playClick();
    setSelectedPieces(pieces);
    playChime();
    const allSame = pieces.every(v => v === pieces[0]);
    if (allSame) {
      setSingleTilingsDone(prev => prev + 1);
    } else {
      setComboTilingsDone(prev => prev + 1);
    }
  };

  const checkpointQuestions = [
    { q: "Can regular 5-sided pentagons tile a floor alone with no gaps? (yes/no)", ans: "no", hint: "108° does not divide 360°" },
    { q: "How many regular hexagons meet at each vertex in a beehive honeycomb tiling?", ans: "3", hint: "360 ÷ 120" },
    { q: "Two octagons (135° each) meet at a point. What shape fills the remaining 90° corner?", ans: "square", hint: "360 − 270 = 90° (a 4-sided shape)" }
  ];

  const handleCheckCheckpoint = () => {
    const curr = checkpointQuestions[cpRound];
    if (cpAns.trim().toLowerCase() === curr.ans.toLowerCase()) {
      playChime();
      setCpFeedback({ correct: true, text: `Correct! ${curr.ans}` });
    } else {
      playBuzz();
      setCpFeedback({ correct: false, text: `Answer is: ${curr.ans} (${curr.hint})` });
    }

    setTimeout(() => {
      setCpFeedback(null);
      setCpAns('');
      if (cpRound < 2) {
        setCpRound((r) => r + 1);
      } else {
        playChime();
        onComplete();
      }
    }, 1500);
  };

  const gateMet = singleTilingsDone >= 2 && comboTilingsDone >= 1;

  return (
    <div className="station-workspace-card">
      <div className="station-beat-nav">
        <button
          className={`beat-tab-btn ${step === 'explore' ? 'active' : ''}`}
          onClick={() => setStep('explore')}
        >
          1. Tessellation Table
        </button>
        <button
          className={`beat-tab-btn ${step === 'rule' ? 'active' : ''}`}
          onClick={() => setStep('rule')}
        >
          2. 360° Vertex Rule
        </button>
        <button
          className={`beat-tab-btn ${step === 'checkpoint' ? 'active' : ''}`}
          onClick={() => setStep('checkpoint')}
          disabled={!gateMet}
          title={gateMet ? 'Take checkpoint' : 'Create 2 single-shape tilings & 1 combination tiling'}
        >
          3. Check-in {gateMet ? '🔓' : '🔒'}
        </button>
      </div>

      {step === 'explore' && (
        <div className="station-content-layout">
          <div className="simulation-canvas-column">
            {/* Visual vertex stage */}
            <div className="interactive-svg-stage" style={{ width: 360, height: 360 }}>
              <svg viewBox="0 0 360 360" width="100%" height="100%">
                <circle cx="180" cy="180" r="140" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="2" strokeDasharray="4,4" />

                {/* Wedges rendered around center point (180, 180) */}
                {(() => {
                  let startAngle = 0;
                  return selectedPieces.map((nVal, idx) => {
                    const ang = regularInterior(nVal);
                    const endAngle = startAngle + ang;
                    const r = 130;
                    const x1 = 180 + r * Math.cos((startAngle * Math.PI) / 180);
                    const y1 = 180 + r * Math.sin((startAngle * Math.PI) / 180);
                    const x2 = 180 + r * Math.cos((endAngle * Math.PI) / 180);
                    const y2 = 180 + r * Math.sin((endAngle * Math.PI) / 180);
                    const largeArc = ang > 180 ? 1 : 0;
                    const pathData = `M 180 180 L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`;

                    const pieceMeta = SHAPE_PIECES.find(p => p.n === nVal) || { color: '#00e5ff' };
                    startAngle = endAngle;

                    return (
                      <path
                        key={idx}
                        d={pathData}
                        fill={pieceMeta.color}
                        fillOpacity="0.35"
                        stroke={pieceMeta.color}
                        strokeWidth="2.5"
                      />
                    );
                  });
                })()}

                {/* Central Vertex Dot */}
                <circle cx="180" cy="180" r="7" fill="#ffffff" stroke="#ffd54f" strokeWidth="2" />
                <text x="180" y="185" fill="#ffd54f" fontSize="13" fontWeight="bold" textAnchor="middle">•</text>
              </svg>
            </div>

            {/* Shape Insertion Tray */}
            <div className="sim-controls-panel">
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Tap to add corner to vertex:</span>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 6 }}>
                {SHAPE_PIECES.map((piece) => (
                  <button
                    key={piece.n}
                    className="chip-btn"
                    onClick={() => handleAddPiece(piece.n)}
                    style={{ fontSize: '0.82rem' }}
                  >
                    + {piece.name} ({piece.angle}°)
                  </button>
                ))}
                <button
                  className="chip-btn"
                  onClick={handleClearPieces}
                  style={{ background: 'rgba(239, 83, 80, 0.25)', color: '#ef9a9a' }}
                >
                  Clear All
                </button>
              </div>

              {/* Quick Preset Buttons */}
              <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>
                <button
                  className="btn btn-secondary"
                  style={{ padding: '6px 10px', fontSize: '0.8rem', flex: 1 }}
                  onClick={() => handlePreset([6, 6, 6])}
                >
                  3 Hexagons (360°)
                </button>
                <button
                  className="btn btn-secondary"
                  style={{ padding: '6px 10px', fontSize: '0.8rem', flex: 1 }}
                  onClick={() => handlePreset([4, 4, 4, 4])}
                >
                  4 Squares (360°)
                </button>
                <button
                  className="btn btn-secondary"
                  style={{ padding: '6px 10px', fontSize: '0.8rem', flex: 1 }}
                  onClick={() => handlePreset([8, 8, 4])}
                >
                  2 Oct + 1 Sq (360°)
                </button>
              </div>
            </div>
          </div>

          <div className="simulation-sidebar-column">
            {/* Live Angle Total readout */}
            <div className="glass-card" style={{ padding: 18, textAlign: 'center' }}>
              <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Angles Around Vertex:</span>
              <div
                style={{
                  fontSize: '2.8rem',
                  fontFamily: 'var(--font-display)',
                  fontWeight: 800,
                  color: isExactFit ? '#81c784' : isOverlap ? '#ef5350' : '#ffd54f',
                  margin: '8px 0',
                }}
              >
                {Math.round(angleSum)}° / 360°
              </div>

              <div style={{ fontSize: '0.95rem', fontWeight: 800 }}>
                {isExactFit ? (
                  <span style={{ color: '#81c784' }}>🎉 PERFECT TESSELLATION! Fills 360° exactly!</span>
                ) : isGap ? (
                  <span style={{ color: '#ffd54f' }}>⚠️ GAP: Needs {Math.round(360 - angleSum)}° more to tile</span>
                ) : (
                  <span style={{ color: '#ef5350' }}>❌ OVERLAP: Exceeds 360° by {Math.round(angleSum - 360)}°</span>
                )}
              </div>
            </div>

            {/* Gate progress tracker */}
            <div className="gate-progress-card glass-card" style={{ padding: 12 }}>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Interaction Gate:</span>
              <div style={{ fontSize: '0.88rem', marginTop: 4 }}>
                <span>Single-shape tilings: <strong>{singleTilingsDone}/2</strong> {singleTilingsDone >= 2 ? '✅' : '⏳'}</span>
                <br />
                <span>Combination tilings: <strong>{comboTilingsDone}/1</strong> {comboTilingsDone >= 1 ? '✅' : '⏳'}</span>
              </div>
              {gateMet && (
                <div style={{ color: '#81c784', fontSize: '0.85rem', marginTop: 6, fontWeight: 700 }}>
                  🎉 Gate unlocked! Proceed to Rule Card &amp; Check-in.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {step === 'rule' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <RuleCard card={RULE_CARDS.tiling} />
          <button
            className="btn btn-primary"
            onClick={() => setStep('checkpoint')}
            disabled={!gateMet}
            style={{ alignSelf: 'flex-end' }}
          >
            <span>Proceed to Station Check-in</span>
          </button>
        </div>
      )}

      {step === 'checkpoint' && (
        <div className="checkpoint-container glass-card" style={{ padding: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
            <span style={{ color: '#ffd54f', fontWeight: 800 }}>Station 6 Check-in</span>
            <span>Round {cpRound + 1} of 3</span>
          </div>

          <p style={{ fontSize: '1.15rem', color: '#ffffff', marginBottom: 14 }}>
            {checkpointQuestions[cpRound].q}
          </p>

          <div style={{ display: 'flex', gap: 10 }}>
            <input
              type="text"
              placeholder="Type your answer"
              value={cpAns}
              onChange={(e) => setCpAns(e.target.value)}
              className="interactive-text-input"
              style={{ flex: 1, padding: 10, fontSize: '1.1rem' }}
              onKeyDown={(e) => e.key === 'Enter' && handleCheckCheckpoint()}
            />
            <button className="btn btn-primary" onClick={handleCheckCheckpoint} disabled={!cpAns.trim()}>
              Check Answer
            </button>
          </div>

          {cpFeedback && (
            <p style={{ color: cpFeedback.correct ? '#81c784' : '#ef9a9a', marginTop: 12, fontWeight: 700 }}>
              {cpFeedback.text}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
