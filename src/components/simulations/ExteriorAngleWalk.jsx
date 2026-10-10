import React, { useState, useEffect } from 'react';
import { Play, RotateCw, CheckCircle2, Shuffle, Disc } from 'lucide-react';
import RuleCard from '../shared/RuleCard';
import { RULE_CARDS } from '../../data/ruleCards';
import { regularPolygon } from '../../engine/geometry';
import { exteriorAngles, interiorAngles } from '../../engine/geometry';
import { polygonName } from '../../engine/polygonMath';
import { playClick, playChime, playBuzz } from '../../utils/audio';

export default function ExteriorAngleWalk({ onComplete, onInteract }) {
  const [n, setN] = useState(5);
  const [isIrregular, setIsIrregular] = useState(false);
  const [step, setStep] = useState('explore'); // 'explore' | 'rule' | 'checkpoint'

  // Walking state
  const [walkingVertex, setWalkingVertex] = useState(0);
  const [accumulatedTurn, setAccumulatedTurn] = useState(0);
  const [isWalking, setIsWalking] = useState(false);
  const [gathered, setGathered] = useState(false);

  // Gates: complete walk on at least 3 shapes
  const [walksCount, setWalksCount] = useState(0);

  // Checkpoint State
  const [cpRound, setCpRound] = useState(0);
  const [cpAns, setCpAns] = useState('');
  const [cpFeedback, setCpFeedback] = useState(null);

  // Build polygon points
  const basePts = regularPolygon(n, 200, 200, 120);
  const pts = isIrregular
    ? basePts.map((p, idx) => ({
        x: idx === 1 ? p.x + 35 : idx === 3 ? p.x - 25 : p.x,
        y: idx === 2 ? p.y + 25 : p.y,
      }))
    : basePts;

  const extList = exteriorAngles(pts);

  useEffect(() => {
    let timer;
    if (isWalking) {
      timer = setInterval(() => {
        setWalkingVertex((curr) => {
          const next = (curr + 1) % n;
          const turn = Math.round(extList[curr]);
          setAccumulatedTurn((t) => Math.min(360, t + turn));

          if (next === 0) {
            setIsWalking(false);
            setAccumulatedTurn(360);
            setWalksCount((w) => w + 1);
            playChime();
            if (onInteract) onInteract('walks');
          }
          return next;
        });
      }, 700);
    }
    return () => clearInterval(timer);
  }, [isWalking, n, extList]);

  const handleStartWalk = () => {
    playClick();
    setWalkingVertex(0);
    setAccumulatedTurn(0);
    setGathered(false);
    setIsWalking(true);
  };

  const handleGatherWedges = () => {
    playChime();
    setGathered(true);
  };

  const checkpointQuestions = [
    { q: "What is each exterior angle of a regular 5-sided pentagon?", ans: "72", hint: "360 ÷ 5" },
    { q: "If four exterior angles of a pentagon are 70°, 80°, 65°, and 75°, what is the fifth exterior angle?", ans: "70", hint: "360 − (70+80+65+75)" },
    { q: "At any vertex of a polygon, interior angle + exterior angle = ? degrees", ans: "180", hint: "They lie on a straight line" }
  ];

  const handleCheckCheckpoint = () => {
    const curr = checkpointQuestions[cpRound];
    if (cpAns.trim().toLowerCase() === curr.ans.toLowerCase()) {
      playChime();
      setCpFeedback({ correct: true, text: `Correct! ${curr.ans}°` });
    } else {
      playBuzz();
      setCpFeedback({ correct: false, text: `Answer is: ${curr.ans}° (${curr.hint})` });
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

  const currentAvatarPos = pts[walkingVertex] || pts[0];
  const gateMet = walksCount >= 3;

  return (
    <div className="station-workspace-card">
      <div className="station-beat-nav">
        <button
          className={`beat-tab-btn ${step === 'explore' ? 'active' : ''}`}
          onClick={() => setStep('explore')}
        >
          1. Perimeter Walk
        </button>
        <button
          className={`beat-tab-btn ${step === 'rule' ? 'active' : ''}`}
          onClick={() => setStep('rule')}
        >
          2. Exterior 360° Rule
        </button>
        <button
          className={`beat-tab-btn ${step === 'checkpoint' ? 'active' : ''}`}
          onClick={() => setStep('checkpoint')}
          disabled={!gateMet}
          title={gateMet ? 'Take checkpoint' : `Complete ${Math.max(0, 3 - walksCount)} more walks`}
        >
          3. Check-in {gateMet ? '🔓' : '🔒'}
        </button>
      </div>

      {step === 'explore' && (
        <div className="station-content-layout">
          <div className="simulation-canvas-column">
            <div className="interactive-svg-stage" style={{ width: 380, height: 380 }}>
              <svg viewBox="0 0 400 400" width="100%" height="100%">
                <defs>
                  <linearGradient id="walkPolyFill" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="rgba(255, 112, 67, 0.2)" />
                    <stop offset="100%" stopColor="rgba(255, 64, 129, 0.25)" />
                  </linearGradient>
                </defs>

                {!gathered ? (
                  <>
                    {/* Polygon Edges */}
                    <polygon
                      points={pts.map((p) => `${p.x},${p.y}`).join(' ')}
                      fill="url(#walkPolyFill)"
                      stroke="#ff7043"
                      strokeWidth="3.5"
                      strokeLinejoin="round"
                    />

                    {/* Exterior Angle Arcs / Extended dashed lines */}
                    {pts.map((p, idx) => {
                      const nextP = pts[(idx + 1) % n];
                      const dx = nextP.x - p.x;
                      const dy = nextP.y - p.y;
                      const len = Math.hypot(dx, dy) || 1;
                      const extX = nextP.x + (dx / len) * 35;
                      const extY = nextP.y + (dy / len) * 35;
                      return (
                        <g key={idx}>
                          <line
                            x1={nextP.x}
                            y1={nextP.y}
                            x2={extX}
                            y2={extY}
                            stroke="#ffd54f"
                            strokeWidth="2"
                            strokeDasharray="4,4"
                          />
                          <circle cx={p.x} cy={p.y} r="5" fill="#ffffff" />
                        </g>
                      );
                    })}

                    {/* Walking Avatar */}
                    <g transform={`translate(${currentAvatarPos.x}, ${currentAvatarPos.y})`}>
                      <circle cx="0" cy="0" r="14" fill="#00e5ff" stroke="#ffffff" strokeWidth="2.5" />
                      <text x="0" y="5" textAnchor="middle" fontSize="13">🚶</text>
                    </g>
                  </>
                ) : (
                  /* Gathered wedges in a full circle */
                  <g transform="translate(200, 200)">
                    <circle cx="0" cy="0" r="110" fill="rgba(255, 193, 7, 0.2)" stroke="#ffd54f" strokeWidth="3" />
                    <text x="0" y="-10" textAnchor="middle" fill="#ffffff" fontSize="22" fontWeight="bold">
                      360° FULL CIRCLE!
                    </text>
                    <text x="0" y="20" textAnchor="middle" fill="#00e5ff" fontSize="14">
                      All exterior angles gathered together
                    </text>
                  </g>
                )}
              </svg>
            </div>

            {/* Controls */}
            <div className="sim-controls-panel">
              <div style={{ display: 'flex', gap: 10 }}>
                <button className="btn btn-primary" onClick={handleStartWalk} disabled={isWalking} style={{ flex: 1 }}>
                  <Play size={16} />
                  <span>{isWalking ? 'Walking Perimeter...' : 'Start Walk!'}</span>
                </button>
                <button className="btn btn-secondary" onClick={handleGatherWedges} style={{ flex: 1 }}>
                  <Disc size={16} />
                  <span>Gather Wedges</span>
                </button>
              </div>

              <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
                <button
                  className="btn btn-secondary"
                  style={{ flex: 1, padding: '6px 12px', fontSize: '0.85rem' }}
                  onClick={() => setIsIrregular(!isIrregular)}
                >
                  <Shuffle size={14} />
                  <span>{isIrregular ? 'Switch to Regular' : 'Make Irregular'}</span>
                </button>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Sides:</span>
                  {[3, 4, 5, 6, 8].map((val) => (
                    <button
                      key={val}
                      className={`chip-btn ${n === val ? 'active' : ''}`}
                      onClick={() => {
                        setN(val);
                        setAccumulatedTurn(0);
                        setGathered(false);
                      }}
                    >
                      {val}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="simulation-sidebar-column">
            {/* 360 Degree Turn Dial Gauge */}
            <div className="glass-card" style={{ padding: 18, textAlign: 'center' }}>
              <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Accumulated Turning Angle:</span>
              <div style={{ fontSize: '2.8rem', fontFamily: 'var(--font-display)', fontWeight: 800, color: '#ff7043', margin: '8px 0' }}>
                {accumulatedTurn}°
              </div>
              <div style={{ width: '100%', background: 'rgba(255,255,255,0.1)', height: 12, borderRadius: 999, overflow: 'hidden' }}>
                <div
                  style={{
                    width: `${(accumulatedTurn / 360) * 100}%`,
                    height: '100%',
                    background: 'linear-gradient(90deg, #ff7043, #ffd54f)',
                    transition: 'width 0.3s ease',
                  }}
                />
              </div>
              <span style={{ fontSize: '0.82rem', color: accumulatedTurn === 360 ? '#81c784' : 'var(--text-muted)', marginTop: 6, display: 'block' }}>
                {accumulatedTurn === 360 ? '✨ Full 360° circle completed!' : 'Walk continues...'}
              </span>
            </div>

            {/* Gate progress tracker */}
            <div className="gate-progress-card glass-card" style={{ padding: 12 }}>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Interaction Gate:</span>
              <div style={{ fontSize: '0.88rem', marginTop: 4 }}>
                <span>Completed walks: <strong>{walksCount}/3</strong> {walksCount >= 3 ? '✅' : '⏳'}</span>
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
          <RuleCard card={RULE_CARDS.exterior} />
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
            <span style={{ color: '#ffd54f', fontWeight: 800 }}>Station 2 Check-in</span>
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
