import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { ArrowRight, CheckCircle, Sparkles } from 'lucide-react';
import { STATIONS } from '../../data/stationContent';
import TriangleSlicer from '../simulations/TriangleSlicer';
import ExteriorAngleWalk from '../simulations/ExteriorAngleWalk';
import DiagonalDetective from '../simulations/DiagonalDetective';
import RegularShapeBuilder from '../simulations/RegularShapeBuilder';
import ConvexConcaveSorter from '../simulations/ConvexConcaveSorter';
import TilingTable from '../simulations/TilingTable';
import Mascot from '../Mascot';
import { stationLearnNarration } from '../../utils/narration';
import { narrate } from '../../utils/audio';

export default function SimulatePhase({
  onNext,
  audioEnabled,
  completedStations = [false, false, false, false, false, false],
  setCompletedStations,
  onSimulationsComplete,
}) {
  const [stationIdx, setStationIdx] = useState(0);

  const handleStationComplete = (index) => {
    const updated = [...completedStations];
    updated[index] = true;
    if (setCompletedStations) setCompletedStations(updated);

    if (index < 5) {
      setStationIdx(index + 1);
      narrate(stationLearnNarration(index + 1), audioEnabled);
    } else {
      try {
        confetti({
          particleCount: 80,
          spread: 80,
          origin: { y: 0.5 },
        });
      } catch (e) {}
      if (onSimulationsComplete) onSimulationsComplete();
    }
  };

  const allDone = completedStations.every(Boolean);

  return (
    <div className="phase-container simulate-phase-curious">
      <div className="glass-card simulate-main-card">
        {/* Phase Header */}
        <div className="simulate-phase-top-bar">
          <div className="simulate-title-group">
            <span className="phase-tag">PHASE 3 — SIMULATE</span>
            <h2 className="simulate-main-title">The Polygon Engineering Laboratory</h2>
            <p className="simulate-tagline">
              Master the 6 core geometric discoveries that build our world! Explore stations to earn badges, or jump straight to Practice anytime.
            </p>
          </div>

          {/* 6 Stations Hub Tabs */}
          <div className="simulate-stations-hub">
            {STATIONS.map((st, i) => {
              const isActive = i === stationIdx;
              const isDone = completedStations[i];
              return (
                <div
                  key={st.id}
                  className={`station-hub-card ${isActive ? 'is-active-station' : ''} ${isDone ? 'is-station-done' : ''}`}
                  onClick={() => {
                    setStationIdx(i);
                    narrate(stationLearnNarration(i), audioEnabled);
                  }}
                >
                  <div className="station-card-icon-row">
                    <span className="station-icon-badge">{st.icon}</span>
                    <span className="station-tag-label">{st.tag}</span>
                    {isDone && <CheckCircle size={16} className="done-check-icon" />}
                  </div>
                  <h4 className="station-hub-name">{st.name}</h4>
                  <p className="station-hub-desc">{st.desc}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Active Station Stage */}
        <div className="simulation-active-stage">
          {stationIdx === 0 && (
            <TriangleSlicer
              audioEnabled={audioEnabled}
              onComplete={() => handleStationComplete(0)}
            />
          )}

          {stationIdx === 1 && (
            <ExteriorAngleWalk
              audioEnabled={audioEnabled}
              onComplete={() => handleStationComplete(1)}
            />
          )}

          {stationIdx === 2 && (
            <DiagonalDetective
              audioEnabled={audioEnabled}
              onComplete={() => handleStationComplete(2)}
            />
          )}

          {stationIdx === 3 && (
            <RegularShapeBuilder
              audioEnabled={audioEnabled}
              onComplete={() => handleStationComplete(3)}
            />
          )}

          {stationIdx === 4 && (
            <ConvexConcaveSorter
              audioEnabled={audioEnabled}
              onComplete={() => handleStationComplete(4)}
            />
          )}

          {stationIdx === 5 && (
            <TilingTable
              audioEnabled={audioEnabled}
              onComplete={() => handleStationComplete(5)}
            />
          )}
        </div>

        {/* Bottom Practice Navigation Bar */}
        <div className="simulation-bottom-bar glass-card" style={{ marginTop: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <Mascot mood={allDone ? "celebrating" : "encouraging"} size="small" />
            <div>
              <h4 style={{ color: '#ffd54f', margin: 0 }}>
                {allDone ? 'All 6 Stations Completed! 🎓' : `Station ${stationIdx + 1} of 6: ${STATIONS[stationIdx]?.name}`}
              </h4>
              <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                {allDone
                  ? 'You hold the Angle Architect badge! Practice Phase is ready.'
                  : `${completedStations.filter(Boolean).length}/6 Stations completed. Explore or jump straight to Practice anytime!`}
              </p>
            </div>
          </div>

          <button className="btn btn-primary" onClick={onNext} style={{ minWidth: 200 }}>
            <span>{allDone ? 'Enter Practice Phase' : 'Go to Practice Phase'}</span>
            <ArrowRight size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
