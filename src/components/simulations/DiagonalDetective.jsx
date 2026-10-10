import React, { useState } from 'react';
import { Search, Sparkles, CheckCircle2, RotateCcw, AlertTriangle } from 'lucide-react';
import RuleCard from '../shared/RuleCard';
import { RULE_CARDS } from '../../data/ruleCards';
import { regularPolygon } from '../../engine/geometry';
import { diagonalsTotal, diagonalsFromVertex, polygonName } from '../../engine/polygonMath';
import { playClick, playChime, playBuzz } from '../../utils/audio';

export default function DiagonalDetective({ onComplete, onInteract }) {
  const [n, setN] = useState(5);
  const [selectedV, setSelectedV] = useState(null);
  const [drawnDiagonals, setDrawnDiagonals] = useState([]);
  const [warningMsg, setWarningMsg] = useState('');
  const [step, setStep] = useState('explore'); // 'explore' | 'rule' | 'checkpoint'

  // Table rows completed for n = 3..8
  const [tableRows, setTableRows] = useState([3, 4, 5]);

  // Gate flags
  const [pentagonDone, setPentagonDone] = useState(false);
  const [hexagonDone, setHexagonDone] = useState(false);

  // Checkpoint State
  const [cpRound, setCpRound] = useState(0);
  const [cpAns, setCpAns] = useState('');
  const [cpFeedback, setCpFeedback] = useState(null);

  const pts = regularPolygon(n, 200, 200, 120);
  const totalDiags = diagonalsTotal(n);
  const fromOneV = diagonalsFromVertex(n);

  const handleVertexTap = (idx) => {
    playClick();
    if (selectedV === null) {
      setSelectedV(idx);
      setWarningMsg('');
    } else if (selectedV === idx) {
      setSelectedV(null);
    } else {
      // Check if adjacent (side, not diagonal)
      const diff = Math.abs(selectedV - idx);
      const isAdjacent = diff === 1 || diff === n - 1;

      if (isAdjacent) {
        playBuzz();
        setWarningMsg('⚠️ That is an outer edge side, not an interior diagonal!');
        setSelectedV(null);
      } else {
        // Valid diagonal
        const key = selectedV < idx ? `${selectedV}-${idx}` : `${idx}-${selectedV}`;
        if (!drawnDiagonals.includes(key)) {
          playChime();
          const next = [...drawnDiagonals, key];
          setDrawnDiagonals(next);
          if (next.length === totalDiags) {
            if (n === 5) setPentagonDone(true);
            if (n === 6) setHexagonDone(true);
            if (!tableRows.includes(n)) setTableRows([...tableRows, n]);
            if (onInteract) onInteract('diagonalsFound');
          }
        }
        setSelectedV(null);
        setWarningMsg('');
      }
    }
  };

  const handleAutoReveal = () => {
    playChime();
    const all = [];
    for (let i = 0; i < n; i++) {
      for (let j = i + 2; j < n; j++) {
        if (i === 0 && j === n - 1) continue;
        all.push(`${i}-${j}`);
      }
    }
    setDrawnDiagonals(all);
    if (n === 5) setPentagonDone(true);
    if (n === 6) setHexagonDone(true);
    if (!tableRows.includes(n)) setTableRows([...tableRows, n]);
  };

  const handleShapeChange = (newN) => {
    playClick();
    setN(newN);
    setSelectedV(null);
    setDrawnDiagonals([]);
    setWarningMsg('');
  };

  const checkpointQuestions = [
    { q: "How many diagonals can be drawn from one vertex of a 9-sided nonagon?", ans: "6", hint: "9 − 3" },
    { q: "How many diagonals in total does a 10-sided decagon have?", ans: "35", hint: "10 × 7 ÷ 2" },
    { q: "A polygon has 20 diagonals in total. How many sides does it have?", ans: "8", hint: "8 × 5 ÷ 2 = 20" }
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

  const gateMet = pentagonDone && hexagonDone;

  return (
    <div className="station-workspace-card">
      <div className="station-beat-nav">
        <button
          className={`beat-tab-btn ${step === 'explore' ? 'active' : ''}`}
          onClick={() => setStep('explore')}
        >
          1. Detective Board
        </button>
        <button
          className={`beat-tab-btn ${step === 'rule' ? 'active' : ''}`}
          onClick={() => setStep('rule')}
        >
          2. Diagonal Formula
        </button>
        <button
          className={`beat-tab-btn ${step === 'checkpoint' ? 'active' : ''}`}
          onClick={() => setStep('checkpoint')}
          disabled={!gateMet}
          title={gateMet ? 'Take checkpoint' : 'Solve diagonals on pentagon & hexagon'}
        >
          3. Check-in {gateMet ? '🔓' : '🔒'}
        </button>
      </div>

      {step === 'explore' && (
        <div className="station-content-layout">
          <div className="simulation-canvas-column">
            <div className="interactive-svg-stage" style={{ width: 380, height: 380 }}>
              <svg viewBox="0 0 400 400" width="100%" height="100%">
                {/* Polygon Sides */}
                <polygon
                  points={pts.map((p) => `${p.x},${p.y}`).join(' ')}
                  fill="rgba(124, 92, 191, 0.15)"
                  stroke="#7c5cbf"
                  strokeWidth="3"
                  strokeLinejoin="round"
                />

                {/* Drawn Diagonals */}
                {drawnDiagonals.map((key) => {
                  const [i, j] = key.split('-').map(Number);
                  return (
                    <line
                      key={key}
                      x1={pts[i].x}
                      y1={pts[i].y}
                      x2={pts[j].x}
                      y2={pts[j].y}
                      stroke="#00e5ff"
                      strokeWidth="2.5"
                    />
                  );
                })}

                {/* Vertices */}
                {pts.map((p, idx) => (
                  <g key={idx} onClick={() => handleVertexTap(idx)} style={{ cursor: 'pointer' }}>
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r={selectedV === idx ? 12 : 9}
                      fill={selectedV === idx ? '#ff4081' : '#ffd54f'}
                      stroke="#ffffff"
                      strokeWidth="2.5"
                    />
                    <text
                      x={p.x + (p.x < 200 ? -16 : 16)}
                      y={p.y + (p.y < 200 ? -14 : 16)}
                      fill="#ffffff"
                      fontSize="14"
                      fontWeight="bold"
                      textAnchor="middle"
                    >
                      {String.fromCharCode(65 + idx)}
                    </text>
                  </g>
                ))}
              </svg>
            </div>

            {warningMsg && (
              <div style={{ color: '#ef5350', fontSize: '0.85rem', textAlign: 'center', marginTop: 4, fontWeight: 700 }}>
                {warningMsg}
              </div>
            )}

            {/* Controls */}
            <div className="sim-controls-panel">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.9rem' }}>
                  Diagonals found: <strong>{drawnDiagonals.length}/{totalDiags}</strong>
                </span>
                <button className="btn btn-secondary" onClick={handleAutoReveal} style={{ padding: '6px 12px', fontSize: '0.85rem' }}>
                  Auto-Reveal All
                </button>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8 }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Polygon:</span>
                {[4, 5, 6, 7, 8].map((val) => (
                  <button
                    key={val}
                    className={`chip-btn ${n === val ? 'active' : ''}`}
                    onClick={() => handleShapeChange(val)}
                  >
                    {val} ({polygonName(val).slice(0, 4)}.)
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="simulation-sidebar-column">
            {/* Discovery Table */}
            <div className="glass-card" style={{ padding: 14 }}>
              <h4 style={{ color: '#ffd54f', fontSize: '0.95rem', marginBottom: 8 }}>
                📊 Diagonal Formula Table
              </h4>
              <table style={{ width: '100%', fontSize: '0.85rem', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.2)' }}>
                    <th style={{ padding: '4px' }}>n</th>
                    <th style={{ padding: '4px' }}>Per Corner (n−3)</th>
                    <th style={{ padding: '4px' }}>Total n(n−3)÷2</th>
                  </tr>
                </thead>
                <tbody>
                  {[3, 4, 5, 6, 7, 8].map((rowN) => (
                    <tr key={rowN} style={{ opacity: tableRows.includes(rowN) ? 1 : 0.4 }}>
                      <td style={{ padding: '4px' }}>{rowN} ({polygonName(rowN).slice(0, 5)})</td>
                      <td style={{ padding: '4px' }}>{rowN - 3}</td>
                      <td style={{ padding: '4px', color: '#00e5ff', fontWeight: 'bold' }}>
                        {diagonalsTotal(rowN)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Gate progress tracker */}
            <div className="gate-progress-card glass-card" style={{ padding: 12 }}>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Interaction Gate:</span>
              <div style={{ fontSize: '0.88rem', marginTop: 4 }}>
                <span>Pentagon diagonals found: {pentagonDone ? '✅' : '⏳'}</span>
                <br />
                <span>Hexagon diagonals found: {hexagonDone ? '✅' : '⏳'}</span>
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
          <RuleCard card={RULE_CARDS.diagonals} />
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
            <span style={{ color: '#ffd54f', fontWeight: 800 }}>Station 3 Check-in</span>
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
