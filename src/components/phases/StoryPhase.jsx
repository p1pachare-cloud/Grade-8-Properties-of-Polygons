import React, { useState, useEffect } from 'react';
import { ArrowLeft, ArrowRight, MapPin, Box, Image as ImageIcon, Sparkles } from 'lucide-react';
import Mascot from '../Mascot';
import { STORY_PANELS } from '../../data/storyContent';
import { getStoryNarration } from '../../utils/narration';
import { narrate } from '../../utils/audio';

export default function StoryPhase({ onNext, audioEnabled }) {
  const [panelIndex, setPanelIndex] = useState(0);
  const [viewMode, setViewMode] = useState('image'); // 'image' | 'interactive'
  const panel = STORY_PANELS[panelIndex];

  useEffect(() => {
    narrate(getStoryNarration(panelIndex), audioEnabled);
  }, [panelIndex, audioEnabled]);

  const handleNext = () => {
    if (panelIndex < STORY_PANELS.length - 1) {
      setPanelIndex((prev) => prev + 1);
    } else {
      onNext();
    }
  };

  const handlePrev = () => {
    if (panelIndex > 0) {
      setPanelIndex((prev) => prev - 1);
    }
  };

  return (
    <div className="phase-container story-phase">
      <div className="glass-card phase-card">
        <div className="phase-header">
          <div>
            <span className="phase-tag">PHASE 2 — STORY</span>
            <h2>The Blueprint Storm</h2>
          </div>

          <div className="panel-dots">
            {STORY_PANELS.map((p, idx) => (
              <button
                key={p.id}
                className={`panel-dot ${idx === panelIndex ? 'active' : ''}`}
                onClick={() => setPanelIndex(idx)}
                title={`Panel ${idx + 1}: ${p.title}`}
              />
            ))}
          </div>
        </div>

        <div className="story-content-wrapper">
          {/* Visual Showcase Card */}
          <div className="story-visual-card">
            <div className="story-card-top-bar">
              <div className="story-location-badge">
                <MapPin size={16} />
                <span>{panel.location}</span>
              </div>

              <div className="story-view-toggle">
                <button
                  className={`story-toggle-btn ${viewMode === 'image' ? 'active' : ''}`}
                  onClick={() => setViewMode('image')}
                >
                  <ImageIcon size={14} />
                  <span>Story Art</span>
                </button>
                <button
                  className={`story-toggle-btn ${viewMode === 'interactive' ? 'active' : ''}`}
                  onClick={() => setViewMode('interactive')}
                >
                  <Box size={14} />
                  <span>Geometry Model</span>
                </button>
              </div>

              <div className="panel-counter-badge">
                <span>Panel {panelIndex + 1} of 6</span>
              </div>
            </div>

            {/* Visual Art or Geometric Model */}
            <div className="visual-graphic-container">
              {viewMode === 'image' ? (
                <img
                  src={panel.image}
                  alt={panel.title}
                  className="story-panel-img"
                  onError={() => setViewMode('interactive')}
                />
              ) : (
                <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {panel.visualType === 'worldMap' && (
                <svg width="300" height="220" viewBox="0 0 300 220">
                  <ellipse cx="150" cy="110" rx="130" ry="85" fill="none" stroke="#283593" strokeWidth="2" strokeDasharray="5,5" />
                  <ellipse cx="150" cy="110" rx="90" ry="55" fill="none" stroke="#3f51b5" strokeWidth="1.5" />
                  {/* Glowing Character Pins */}
                  {[
                    { x: 70, y: 80, label: 'Emma (Toronto)' },
                    { x: 145, y: 70, label: 'Sarah (London)' },
                    { x: 165, y: 85, label: 'Sofia (Rome)' },
                    { x: 210, y: 110, label: 'Aisha (Mumbai)' },
                    { x: 250, y: 85, label: 'Yuki (Kyoto)' },
                    { x: 155, y: 150, label: 'Mike (Cape Town)' },
                    { x: 260, y: 165, label: 'John (Sydney)' },
                  ].map((pin, i) => (
                    <g key={i}>
                      <circle cx={pin.x} cy={pin.y} r="5" fill="#00e5ff" />
                      <circle cx={pin.x} cy={pin.y} r="9" fill="none" stroke="#00e5ff" strokeWidth="1" strokeDasharray="2,2" />
                    </g>
                  ))}
                  <text x="150" y="115" fill="#ffd54f" textAnchor="middle" fontSize="15" fontWeight="bold">
                    Global Shape Architects
                  </text>
                </svg>
              )}

              {panel.visualType === 'expoBlueprints' && (
                <svg width="300" height="220" viewBox="0 0 300 220">
                  {/* Expo park polygons */}
                  <polygon points="70,50 110,30 140,70 120,110 60,100" fill="rgba(0,229,255,0.2)" stroke="#00e5ff" strokeWidth="2.5" />
                  <polygon points="180,40 230,40 255,80 230,120 180,120 155,80" fill="rgba(255,193,7,0.2)" stroke="#ffd54f" strokeWidth="2.5" />
                  <polygon points="110,130 150,120 180,150 170,190 120,200 90,170" fill="rgba(255,64,129,0.2)" stroke="#ff4081" strokeWidth="2.5" />
                  <text x="150" y="215" fill="var(--text-muted)" textAnchor="middle" fontSize="13">
                    World Shape Expo Pavilions
                  </text>
                </svg>
              )}

              {panel.visualType === 'stormSwirl' && (
                <svg width="300" height="220" viewBox="0 0 300 220">
                  <path d="M 50 110 Q 150 20 250 110 T 50 110" fill="none" stroke="#ef5350" strokeWidth="3" strokeDasharray="6,4" />
                  <path d="M 90 110 Q 150 50 210 110 T 90 110" fill="none" stroke="#ff7043" strokeWidth="2.5" />
                  {/* Flying angles & question marks */}
                  <text x="80" y="60" fill="#ffd54f" fontSize="20" fontWeight="bold">?°</text>
                  <text x="210" y="70" fill="#00e5ff" fontSize="18" fontWeight="bold">108°?</text>
                  <text x="120" y="160" fill="#ff4081" fontSize="18" fontWeight="bold">135°?</text>
                  <text x="220" y="150" fill="#ffffff" fontSize="22" fontWeight="bold">🌪️</text>
                </svg>
              )}

              {panel.visualType === 'castelDelMonte' && (
                <svg width="300" height="220" viewBox="0 0 300 220">
                  {/* Octagonal castle courtyard */}
                  <polygon points="150,30 205,55 230,110 205,165 150,190 95,165 70,110 95,55" fill="rgba(255,193,7,0.2)" stroke="#ffd54f" strokeWidth="3" />
                  {/* 8 mini corner towers */}
                  {[
                    [150, 30], [205, 55], [230, 110], [205, 165],
                    [150, 190], [95, 165], [70, 110], [95, 55]
                  ].map(([cx, cy], i) => (
                    <circle key={i} cx={cx} cy={cy} r="10" fill="#1a1a5e" stroke="#00e5ff" strokeWidth="2" />
                  ))}
                  <text x="150" y="115" fill="#ffffff" textAnchor="middle" fontSize="13" fontWeight="bold">Castel del Monte</text>
                  <text x="150" y="132" fill="#ffd54f" textAnchor="middle" fontSize="11">8 Towers · Octagon</text>
                </svg>
              )}

              {panel.visualType === 'kumikoAndDiagonals' && (
                <svg width="300" height="220" viewBox="0 0 300 220">
                  {/* Hexagon lattice on left */}
                  <g transform="translate(10, 20)">
                    <polygon points="60,20 90,37 90,73 60,90 30,73 30,37" fill="rgba(0,229,255,0.2)" stroke="#00e5ff" strokeWidth="2" />
                    <polygon points="120,20 150,37 150,73 120,90 90,73 90,37" fill="rgba(0,229,255,0.2)" stroke="#00e5ff" strokeWidth="2" />
                    <text x="90" y="110" fill="#00e5ff" textAnchor="middle" fontSize="12">Kyoto Hexagon Screen</text>
                  </g>
                  {/* Pentagon with diagonals on right */}
                  <g transform="translate(140, 20)">
                    <polygon points="80,20 120,49 105,95 55,95 40,49" fill="rgba(255,64,129,0.2)" stroke="#ff4081" strokeWidth="2" />
                    {/* Diagonals */}
                    <line x1="80" y1="20" x2="105" y2="95" stroke="#ffd54f" strokeWidth="1.5" strokeDasharray="3,3" />
                    <line x1="80" y1="20" x2="55" y2="95" stroke="#ffd54f" strokeWidth="1.5" strokeDasharray="3,3" />
                    <line x1="40" y1="49" x2="120" y2="49" stroke="#ffd54f" strokeWidth="1.5" strokeDasharray="3,3" />
                    <text x="80" y="110" fill="#ff4081" textAnchor="middle" fontSize="12">Aisha's 5 Diagonals</text>
                  </g>
                </svg>
              )}

              {panel.visualType === 'restoredBlueprints' && (
                <svg width="300" height="220" viewBox="0 0 300 220">
                  <circle cx="150" cy="105" r="75" fill="rgba(76,175,80,0.15)" stroke="#4caf50" strokeWidth="3" />
                  <polygon points="150,45 190,75 175,125 125,125 110,75" fill="none" stroke="#ffd54f" strokeWidth="3" />
                  <text x="150" y="105" fill="#81c784" textAnchor="middle" fontSize="16" fontWeight="bold">✨ Blueprints Restored!</text>
                  <text x="150" y="130" fill="#ffd54f" textAnchor="middle" fontSize="12">Angles Proved By Rules</text>
                </svg>
              )}
                </div>
              )}
            </div>
          </div>

          {/* Narrative Dialogue Card */}
          <div className="story-text-card">
            <h3 className="story-title">{panel.title}</h3>
            <div className="story-dialog-box">
              <p className="story-body-text">{panel.text}</p>
            </div>

            <div className="story-mascot-companion">
              <Mascot mood={panelIndex === 2 ? 'thinking' : panelIndex === 5 ? 'celebrating' : 'curious'} size="medium" />
              <div className="mascot-whisper-text">
                {panelIndex === 2
                  ? "Don't panic! The laws of geometry never change. We just need to rediscover them!"
                  : panelIndex === 5
                  ? "Let's head into the 6 simulation stations to rebuild every rule together!"
                  : "Polly is listening closely to the blueprint specifications."}
              </div>
            </div>

            {/* Navigation Buttons Row */}
            <div className="story-actions-row">
              <button
                className="btn btn-secondary"
                onClick={handlePrev}
                disabled={panelIndex === 0}
                style={{ visibility: panelIndex === 0 ? 'hidden' : 'visible' }}
              >
                <ArrowLeft size={16} />
                <span>Previous</span>
              </button>

              <button className="btn btn-primary" onClick={handleNext}>
                <span>{panelIndex === STORY_PANELS.length - 1 ? 'Go to Simulation Lab' : 'Next Panel'}</span>
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
