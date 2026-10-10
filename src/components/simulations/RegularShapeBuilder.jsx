import React, { useState } from 'react';
import { Sliders, CheckCircle2, Shield, AlertCircle, HelpCircle } from 'lucide-react';
import PolygonCanvas from '../shared/PolygonCanvas';
import FormulaPanel from '../shared/FormulaPanel';
import RuleCard from '../shared/RuleCard';
import { RULE_CARDS } from '../../data/ruleCards';
import { regularPolygon } from '../../engine/geometry';
import { regularInterior, regularExterior, interiorSum, polygonName } from '../../engine/polygonMath';
import { playClick, playChime, playBuzz } from '../../utils/audio';

export default function RegularShapeBuilder({ onComplete, onInteract }) {
  const [n, setN] = useState(8);
  const [isIrregular, setIsIrregular] = useState(false);
  const [step, setStep] = useState('explore'); // 'explore' | 'rule' | 'checkpoint'

  // Stop sign mini-challenge
  const [stopSignInput, setStopSignInput] = useState('');
  const [stopSignSolved, setStopSignSolved] = useState(false);
  const [stopSignFeedback, setStopSignFeedback] = useState('');

  // Gates: distinct n >= 5, irregular toggled, stop sign solved
  const [visitedN, setVisitedN] = useState(new Set([8]));
  const [irregularToggled, setIrregularToggled] = useState(false);

  // Checkpoint State
  const [cpRound, setCpRound] = useState(0);
  const [cpAns, setCpAns] = useState('');
  const [cpFeedback, setCpFeedback] = useState(null);

  const basePts = regularPolygon(n, 200, 200, 125);
  const pts = isIrregular
    ? basePts.map((p, idx) => ({
        x: idx % 2 === 0 ? p.x * 1.08 - 16 : p.x * 0.92 + 16,
        y: idx % 3 === 0 ? p.y * 1.1 - 20 : p.y,
      }))
    : basePts;

  const intSum = interiorSum(n);
  const eachInt = regularInterior(n);
  const eachExt = regularExterior(n);

  const handleNChange = (newN) => {
    playClick();
    setN(newN);
    const nextSet = new Set(visitedN);
    nextSet.add(newN);
    setVisitedN(nextSet);
    if (onInteract) onInteract('distinctN');
  };

  const handleToggleIrregular = () => {
    playClick();
    setIsIrregular(!isIrregular);
    setIrregularToggled(true);
    if (onInteract) onInteract('irregularToggle');
  };

  const handleTestStopSign = () => {
    if (Number(stopSignInput) === 135) {
      playChime();
      setStopSignSolved(true);
      setStopSignFeedback('🎯 Bingo! Stop sign corner is exactly 135°!');
      if (onInteract) onInteract('stopSign');
    } else {
      playBuzz();
      setStopSignFeedback('Hint: (8 − 2) × 180° ÷ 8 = 1080° ÷ 8');
    }
  };

  const checkpointQuestions = [
    { q: "What is each interior angle of a regular 6-sided hexagon in degrees?", ans: "120", hint: "720 ÷ 6" },
    { q: "What is each exterior angle of a regular 10-sided decagon in degrees?", ans: "36", hint: "360 ÷ 10" },
    { q: "Each exterior angle of a regular polygon is 40°. How many sides does it have?", ans: "9", hint: "360 ÷ 40" }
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

  const gateMet = visitedN.size >= 5 && irregularToggled && stopSignSolved;

  return (
    <div className="station-workspace-card">
      <div className="station-beat-nav">
        <button
          className={`beat-tab-btn ${step === 'explore' ? 'active' : ''}`}
          onClick={() => setStep('explore')}
        >
          1. Regular Builder
        </button>
        <button
          className={`beat-tab-btn ${step === 'rule' ? 'active' : ''}`}
          onClick={() => setStep('rule')}
        >
          2. Regular Angles Rule
        </button>
        <button
          className={`beat-tab-btn ${step === 'checkpoint' ? 'active' : ''}`}
          onClick={() => setStep('checkpoint')}
          disabled={!gateMet}
          title={gateMet ? 'Take checkpoint' : 'Visit 5 shapes, toggle irregular & solve Stop Sign'}
        >
          3. Check-in {gateMet ? '🔓' : '🔒'}
        </button>
      </div>

      {step === 'explore' && (
        <div className="station-content-layout">
          <div className="simulation-canvas-column">
            <PolygonCanvas
              points={pts}
              draggable={false}
              showInterior={!isIrregular}
              labels={true}
            />

            {/* Controls */}
            <div className="sim-controls-panel">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>Sides: <strong>{n} ({polygonName(n)})</strong></span>
                <button
                  className="btn btn-secondary"
                  style={{ padding: '6px 12px', fontSize: '0.85rem' }}
                  onClick={handleToggleIrregular}
                >
                  {isIrregular ? 'Make Regular' : 'Make Irregular'}
                </button>
              </div>

              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
                {[3, 4, 5, 6, 8, 10, 12].map((val) => (
                  <button
                    key={val}
                    className={`chip-btn ${n === val ? 'active' : ''}`}
                    onClick={() => handleNChange(val)}
                  >
                    {val}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="simulation-sidebar-column">
            {/* Live Readouts */}
            {!isIrregular ? (
              <FormulaPanel
                rows={[
                  { label: 'Total Interior Sum', symbolic: '(n − 2) × 180°', value: `${intSum}°` },
                  { label: 'Each Interior Angle', symbolic: 'Sum ÷ n', value: `${Math.round(eachInt * 100) / 100}°`, highlight: true },
                  { label: 'Each Exterior Angle', symbolic: '360° ÷ n', value: `${Math.round(eachExt * 100) / 100}°`, highlight: true },
                  { label: 'Interior + Exterior', symbolic: 'Int + Ext', value: '180° ✔' },
                ]}
              />
            ) : (
              <div className="glass-card" style={{ padding: 14, color: '#ef9a9a' }}>
                <AlertCircle size={20} color="#ef5350" />
                <p style={{ margin: '6px 0 0', fontSize: '0.9rem' }}>
                  <strong>Irregular Mode Active:</strong> Sides and angles are not all equal, so the "Each Angle = Sum ÷ n" formula does NOT apply!
                </p>
              </div>
            )}

            {/* Stop sign hook challenge */}
            <div className="prediction-box glass-card" style={{ padding: 14 }}>
              <span style={{ fontSize: '0.9rem', color: '#ffd54f', fontWeight: 800 }}>
                🛑 Solve Mike's Stop Sign (8 sides):
              </span>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', margin: '4px 0 8px' }}>
                What is the measure of each corner angle of the stop sign?
              </p>
              <div style={{ display: 'flex', gap: 8 }}>
                <input
                  type="number"
                  placeholder="Degrees (°)"
                  value={stopSignInput}
                  onChange={(e) => setStopSignInput(e.target.value)}
                  className="interactive-text-input"
                  style={{ flex: 1, padding: 8 }}
                />
                <button className="btn btn-primary" onClick={handleTestStopSign} style={{ padding: '8px 14px' }}>
                  Submit
                </button>
              </div>
              {stopSignFeedback && (
                <p style={{ fontSize: '0.85rem', color: stopSignSolved ? '#81c784' : '#ef9a9a', marginTop: 6, margin: 0 }}>
                  {stopSignFeedback}
                </p>
              )}
            </div>

            {/* Gate progress tracker */}
            <div className="gate-progress-card glass-card" style={{ padding: 12 }}>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Interaction Gate:</span>
              <div style={{ fontSize: '0.88rem', marginTop: 4 }}>
                <span>Tested n shapes: <strong>{visitedN.size}/5</strong> {visitedN.size >= 5 ? '✅' : '⏳'}</span>
                <br />
                <span>Toggled irregular mode: {irregularToggled ? '✅' : '⏳'}</span>
                <br />
                <span>Solved Stop Sign: {stopSignSolved ? '✅' : '⏳'}</span>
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
          <RuleCard card={RULE_CARDS.regular} />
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
            <span style={{ color: '#ffd54f', fontWeight: 800 }}>Station 4 Check-in</span>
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
