import React, { useState } from 'react';
import { Layers, CheckCircle2, RotateCcw, AlertTriangle, ArrowDown } from 'lucide-react';
import RuleCard from '../shared/RuleCard';
import { RULE_CARDS } from '../../data/ruleCards';
import { isConvex, interiorAngles } from '../../engine/geometry';
import { playClick, playChime, playBuzz } from '../../utils/audio';

const SHAPES_TO_SORT = [
  { id: 1, name: 'Regular Pentagon', pts: [[20,10],[40,25],[32,45],[8,45],[0,25]], convex: true },
  { id: 2, name: 'Dart / Arrowhead', pts: [[20,5],[40,45],[20,30],[0,45]], convex: false },
  { id: 3, name: 'Regular Hexagon', pts: [[10,5],[30,5],[40,25],[30,45],[10,45],[0,25]], convex: true },
  { id: 4, name: 'Star Chevron', pts: [[20,0],[40,40],[25,28],[15,28],[0,40]], convex: false },
  { id: 5, name: 'Square', pts: [[5,5],[35,5],[35,35],[5,35]], convex: true },
  { id: 6, name: 'Boomerang', pts: [[20,5],[40,40],[22,25],[5,35]], convex: false },
  { id: 7, name: 'Equilateral Triangle', pts: [[20,5],[38,38],[2,38]], convex: true },
  { id: 8, name: 'Indented Octagon', pts: [[10,5],[30,5],[40,20],[25,25],[40,35],[30,45],[10,45],[0,25]], convex: false }
];

export default function ConvexConcaveSorter({ onComplete, onInteract }) {
  const [selectedShape, setSelectedShape] = useState(SHAPES_TO_SORT[0]);
  const [sortedResults, setSortedResults] = useState({});
  const [step, setStep] = useState('explore'); // 'explore' | 'rule' | 'checkpoint'

  // Vertex Pusher Interactive State
  const [pusherOffsetY, setPusherOffsetY] = useState(0); // 0 (convex) to 110 (concave reflex)
  const [pusherUsed, setPusherUsed] = useState(false);

  // Checkpoint State
  const [cpRound, setCpRound] = useState(0);
  const [cpAns, setCpAns] = useState('');
  const [cpFeedback, setCpFeedback] = useState(null);

  const pusherPts = [
    { x: 100, y: 70 },
    { x: 300, y: 70 },
    { x: 200, y: 70 + pusherOffsetY }, // draggable vertex B
    { x: 280, y: 280 },
    { x: 120, y: 280 },
  ];
  const pusherInteriorAngles = interiorAngles(pusherPts);
  const reflexAngle = Math.round(pusherInteriorAngles[2] || 0);
  const isPusherConcave = reflexAngle > 180;

  const handleSortIntoBin = (binType) => {
    const isCorrect = (binType === 'convex' && selectedShape.convex) || (binType === 'concave' && !selectedShape.convex);
    if (isCorrect) {
      playChime();
      const updated = { ...sortedResults, [selectedShape.id]: true };
      setSortedResults(updated);
      if (onInteract) onInteract('sorted');

      // pick next unsorted
      const nextUnsorted = SHAPES_TO_SORT.find(s => !updated[s.id]);
      if (nextUnsorted) setSelectedShape(nextUnsorted);
    } else {
      playBuzz();
    }
  };

  const handlePusherSlide = (val) => {
    setPusherOffsetY(val);
    if (val >= 70) {
      setPusherUsed(true);
      if (onInteract) onInteract('pusherUsed');
    }
  };

  const handlePusherPointerDown = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const svgEl = e.currentTarget.closest('svg');
    if (!svgEl) return;

    const onMove = (moveEvt) => {
      const rect = svgEl.getBoundingClientRect();
      if (!rect.height) return;
      const rawY = ((moveEvt.clientY - rect.top) / rect.height) * 320;
      const offset = Math.max(0, Math.min(120, Math.round(rawY - 70)));
      handlePusherSlide(offset);
    };

    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  };

  const checkpointQuestions = [
    { q: "Is a shape with interior angles 85°, 110°, 75°, 90°, and 180°+20° (200°) convex or concave?", ans: "concave", hint: "It has a reflex angle > 180°" },
    { q: "In a convex polygon, can a diagonal ever pass outside the shape? (yes/no)", ans: "no", hint: "All diagonals stay strictly inside" },
    { q: "Does the angle-sum formula (n − 2) × 180° still hold true for simple concave polygons? (yes/no)", ans: "yes", hint: "It works for all simple polygons!" }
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

  const sortedCount = Object.keys(sortedResults).length;
  const gateMet = sortedCount >= 6 && pusherUsed;

  return (
    <div className="station-workspace-card">
      <div className="station-beat-nav">
        <button
          className={`beat-tab-btn ${step === 'explore' ? 'active' : ''}`}
          onClick={() => setStep('explore')}
        >
          1. Classification Lab
        </button>
        <button
          className={`beat-tab-btn ${step === 'rule' ? 'active' : ''}`}
          onClick={() => setStep('rule')}
        >
          2. Convex/Concave Rule
        </button>
        <button
          className={`beat-tab-btn ${step === 'checkpoint' ? 'active' : ''}`}
          onClick={() => setStep('checkpoint')}
          disabled={!gateMet}
          title={gateMet ? 'Take checkpoint' : `Sort ${Math.max(0, 6 - sortedCount)} more shapes & use vertex pusher`}
        >
          3. Check-in {gateMet ? '🔓' : '🔒'}
        </button>
      </div>

      {step === 'explore' && (
        <div className="station-content-layout">
          {/* Sorter Area */}
          <div className="simulation-canvas-column">
            {/* Active Card to Sort */}
            <div className="glass-card" style={{ padding: 16, textAlign: 'center', marginBottom: 12 }}>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Classify this shape:</span>
              <h3 style={{ color: '#00e5ff', margin: '4px 0 10px' }}>{selectedShape.name}</h3>

              <div style={{ width: 140, height: 140, margin: '0 auto' }}>
                <svg viewBox="0 0 50 50" width="100%" height="100%">
                  <polygon
                    points={selectedShape.pts.map(p => `${p[0]},${p[1]}`).join(' ')}
                    fill="rgba(0, 229, 255, 0.25)"
                    stroke="#00e5ff"
                    strokeWidth="2.5"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>

              {/* Sort Action Bins */}
              <div style={{ display: 'flex', gap: 12, marginTop: 12 }}>
                <button
                  className="btn btn-secondary"
                  style={{ flex: 1, borderColor: '#4caf50', color: '#81c784' }}
                  onClick={() => handleSortIntoBin('convex')}
                >
                  🛡️ CONVEX
                </button>
                <button
                  className="btn btn-secondary"
                  style={{ flex: 1, borderColor: '#ef5350', color: '#ef9a9a' }}
                  onClick={() => handleSortIntoBin('concave')}
                >
                  ⚡ CONCAVE
                </button>
              </div>
            </div>

            {/* Shape Palette Tray */}
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center' }}>
              {SHAPES_TO_SORT.map((shape) => {
                const isSorted = sortedResults[shape.id];
                return (
                  <button
                    key={shape.id}
                    className={`chip-btn ${selectedShape.id === shape.id ? 'active' : ''}`}
                    onClick={() => setSelectedShape(shape)}
                    style={{ fontSize: '0.78rem' }}
                  >
                    {shape.name.slice(0, 8)} {isSorted ? '✓' : ''}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Interactive Vertex Pusher (Reflex Angle Discovery) */}
          <div className="simulation-sidebar-column">
            <div className="glass-card" style={{ padding: 14 }}>
              <h4 style={{ color: '#ffd54f', fontSize: '0.95rem', margin: '0 0 6px' }}>
                ⚡ Vertex Pusher (Reflex Angle Lab)
              </h4>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', margin: '0 0 8px' }}>
                Slide the top edge vertex inward. Watch the angle pass 180° into a reflex angle:
              </p>

              <div style={{ width: '100%', height: 180, touchAction: 'none' }}>
                <svg viewBox="0 0 400 320" width="100%" height="100%" style={{ touchAction: 'none', userSelect: 'none' }}>
                  <polygon
                    points={pusherPts.map(p => `${p.x},${p.y}`).join(' ')}
                    fill={isPusherConcave ? 'rgba(239, 83, 80, 0.25)' : 'rgba(76, 175, 80, 0.25)'}
                    stroke={isPusherConcave ? '#ef5350' : '#4caf50'}
                    strokeWidth="3.5"
                    strokeLinejoin="round"
                    style={{ pointerEvents: 'none' }}
                  />
                  {/* Draggable indicator vertex B with visible dot and large hit target */}
                  <circle
                    cx={pusherPts[2].x}
                    cy={pusherPts[2].y}
                    r="10"
                    fill={isPusherConcave ? '#ef5350' : '#ffd54f'}
                    stroke="#ffffff"
                    strokeWidth="2.5"
                    style={{ pointerEvents: 'none' }}
                  />
                  <circle
                    cx={pusherPts[2].x}
                    cy={pusherPts[2].y}
                    r="24"
                    fill="transparent"
                    style={{ cursor: 'grab', touchAction: 'none' }}
                    onPointerDown={handlePusherPointerDown}
                  />
                  <text
                    x={pusherPts[2].x}
                    y={pusherPts[2].y - 14}
                    fill={isPusherConcave ? '#ef5350' : '#ffd54f'}
                    fontSize="13"
                    fontWeight="bold"
                    textAnchor="middle"
                    style={{ pointerEvents: 'none', userSelect: 'none' }}
                  >
                    {reflexAngle}°
                  </text>
                </svg>
              </div>

              <input
                type="range"
                min="0"
                max="120"
                value={pusherOffsetY}
                onChange={(e) => handlePusherSlide(Number(e.target.value))}
                className="slider-input"
              />

              <div style={{ textAlign: 'center', marginTop: 8, fontSize: '0.88rem', fontWeight: 800, color: isPusherConcave ? '#ef5350' : '#81c784' }}>
                {isPusherConcave ? `CONCAVE! Reflex Angle = ${reflexAngle}° (> 180°)` : `CONVEX (Angle = ${reflexAngle}° < 180°)`}
              </div>
            </div>

            {/* Gate progress tracker */}
            <div className="gate-progress-card glass-card" style={{ padding: 12 }}>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Interaction Gate:</span>
              <div style={{ fontSize: '0.88rem', marginTop: 4 }}>
                <span>Shapes classified: <strong>{sortedCount}/6</strong> {sortedCount >= 6 ? '✅' : '⏳'}</span>
                <br />
                <span>Pushed into reflex: {pusherUsed ? '✅' : '⏳'}</span>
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
          <RuleCard card={RULE_CARDS.convex} />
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
            <span style={{ color: '#ffd54f', fontWeight: 800 }}>Station 5 Check-in</span>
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
