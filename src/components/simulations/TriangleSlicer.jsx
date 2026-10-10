import React, { useState, useEffect } from 'react';
import { Sparkles, CheckCircle2, RotateCcw, Scissors, Eye, HelpCircle } from 'lucide-react';
import PolygonCanvas from '../shared/PolygonCanvas';
import FormulaPanel from '../shared/FormulaPanel';
import RuleCard from '../shared/RuleCard';
import { RULE_CARDS } from '../../data/ruleCards';
import { regularPolygon } from '../../engine/geometry';
import { interiorSum, polygonName, triangleCount } from '../../engine/polygonMath';
import { playClick, playChime, playBuzz } from '../../utils/audio';

export default function TriangleSlicer({ onComplete, onInteract }) {
  const [n, setN] = useState(5);
  const [pts, setPts] = useState(() => regularPolygon(5, 200, 200, 130));
  const [sliced, setSliced] = useState(false);
  const [showMeasure, setShowMeasure] = useState(false);
  const [guess, setGuess] = useState('');
  const [guessFeedback, setGuessFeedback] = useState(null);

  // Gates: slices on distinct n (min 4), drags (min 1)
  const [slicedNSet, setSlicedNSet] = useState(new Set());
  const [dragCount, setDragCount] = useState(0);

  // Checkpoint 3 mini-questions
  const [step, setStep] = useState('explore'); // 'explore' | 'rule' | 'checkpoint'
  const [cpRound, setCpRound] = useState(0);
  const [cpAns, setCpAns] = useState('');
  const [cpFeedback, setCpFeedback] = useState(null);

  const triCount = triangleCount(n);
  const sumAngle = interiorSum(n);

  const handleNChange = (newN) => {
    playClick();
    setN(newN);
    setPts(regularPolygon(newN, 200, 200, 130));
    setSliced(false);
  };

  const handleSlice = () => {
    playChime();
    setSliced(true);
    const nextSet = new Set(slicedNSet);
    nextSet.add(n);
    setSlicedNSet(nextSet);
    if (onInteract) onInteract('slices');
  };

  const handlePointsChange = (newPts) => {
    setPts(newPts);
    setDragCount((prev) => prev + 1);
    if (onInteract) onInteract('drags');
  };

  const handleGuessSubmit = () => {
    if (Number(guess) === sumAngle) {
      playChime();
      setGuessFeedback({ correct: true, text: `Spot on! Total is ${sumAngle}°` });
    } else {
      playBuzz();
      setGuessFeedback({ correct: false, text: `Formula: (${n} − 2) × 180° = ${sumAngle}°` });
    }
  };

  const checkpointQuestions = [
    { q: "How many triangles fit inside an 8-sided octagon from one corner?", ans: "6", hint: "8 − 2" },
    { q: "What is the sum of the interior angles of a 6-sided hexagon?", ans: "720", hint: "(6 − 2) × 180" },
    { q: "If you drag a vertex of a polygon without changing its side count, does the total angle sum change? (yes/no)", ans: "no", hint: "The sum stays (n − 2) × 180°" }
  ];

  const handleCheckCheckpoint = () => {
    const curr = checkpointQuestions[cpRound];
    const isCorrect = cpAns.trim().toLowerCase() === curr.ans.toLowerCase();
    if (isCorrect) {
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

  const gateMet = slicedNSet.size >= 4 && dragCount >= 1;

  return (
    <div className="station-workspace-card">
      {/* Beat Navigation */}
      <div className="station-beat-nav">
        <button
          className={`beat-tab-btn ${step === 'explore' ? 'active' : ''}`}
          onClick={() => setStep('explore')}
        >
          1. Slicer Lab
        </button>
        <button
          className={`beat-tab-btn ${step === 'rule' ? 'active' : ''}`}
          onClick={() => setStep('rule')}
        >
          2. Triangulation Rule
        </button>
        <button
          className={`beat-tab-btn ${step === 'checkpoint' ? 'active' : ''}`}
          onClick={() => setStep('checkpoint')}
          disabled={!gateMet}
          title={gateMet ? 'Take 3-round checkpoint' : `Slice ${Math.max(0, 4 - slicedNSet.size)} more shapes & drag a vertex`}
        >
          3. Check-in {gateMet ? '🔓' : '🔒'}
        </button>
      </div>

      {step === 'explore' && (
        <div className="station-content-layout">
          <div className="simulation-canvas-column">
            <PolygonCanvas
              points={pts}
              draggable={true}
              showInterior={showMeasure}
              triangulateFrom={sliced ? 0 : null}
              onPointsChange={handlePointsChange}
              labels={true}
            />

            {/* Slider and Slice Controls */}
            <div className="sim-controls-panel">
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                <span>Side count: <strong>{n} ({polygonName(n)})</strong></span>
                <span style={{ color: '#00e5ff' }}>Triangles: {triCount}</span>
              </div>
              <input
                type="range"
                min="3"
                max="10"
                value={n}
                onChange={(e) => handleNChange(Number(e.target.value))}
                className="slider-input"
              />

              <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
                <button className="btn btn-primary" onClick={handleSlice} style={{ flex: 1 }}>
                  <Scissors size={16} />
                  <span>Slice It! ({triCount} △s)</span>
                </button>
                <button
                  className={`btn ${showMeasure ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => setShowMeasure(!showMeasure)}
                  style={{ flex: 1 }}
                >
                  <Eye size={16} />
                  <span>{showMeasure ? 'Hide Measures' : 'Measure Angles'}</span>
                </button>
              </div>
            </div>
          </div>

          <div className="simulation-sidebar-column">
            <FormulaPanel
              rows={[
                { label: 'Number of Sides', symbolic: 'n', value: n },
                { label: 'Divided Triangles', symbolic: 'n − 2', value: triCount, highlight: true },
                { label: 'Total Angle Sum', symbolic: '(n − 2) × 180°', value: `${sumAngle}°`, highlight: true },
              ]}
            />

            {/* Prediction Guess Challenge */}
            <div className="prediction-box glass-card" style={{ padding: 14 }}>
              <span style={{ fontSize: '0.9rem', color: '#ffd54f', fontWeight: 800 }}>
                💡 Predict the total angle sum for this {polygonName(n)}:
              </span>
              <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                <input
                  type="number"
                  placeholder="e.g. 540"
                  value={guess}
                  onChange={(e) => setGuess(e.target.value)}
                  className="interactive-text-input"
                  style={{ flex: 1, padding: 8 }}
                />
                <button className="btn btn-secondary" onClick={handleGuessSubmit} style={{ padding: '8px 14px' }}>
                  Test Guess
                </button>
              </div>
              {guessFeedback && (
                <p style={{ fontSize: '0.85rem', color: guessFeedback.correct ? '#81c784' : '#ef9a9a', marginTop: 6, margin: 0 }}>
                  {guessFeedback.text}
                </p>
              )}
            </div>

            {/* Gate progress tracker */}
            <div className="gate-progress-card glass-card" style={{ padding: 12 }}>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Interaction Gate:</span>
              <div style={{ fontSize: '0.88rem', marginTop: 4 }}>
                <span>Sliced distinct n: <strong>{slicedNSet.size}/4</strong> {slicedNSet.size >= 4 ? '✅' : '⏳'}</span>
                <br />
                <span>Vertices dragged: <strong>{dragCount}/1</strong> {dragCount >= 1 ? '✅' : '⏳'}</span>
              </div>
              {gateMet && (
                <div style={{ color: '#81c784', fontSize: '0.85rem', marginTop: 6, fontWeight: 700 }}>
                  🎉 Gate unlocked! Proceed to Rule Card &amp; Checkpoint.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {step === 'rule' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <RuleCard card={RULE_CARDS.slicer} />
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
            <span style={{ color: '#ffd54f', fontWeight: 800 }}>Station 1 Check-in</span>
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
