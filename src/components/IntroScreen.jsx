import React from 'react';

const PHASE_CARDS = [
  {
    id: 'wonder',
    emoji: '🤔',
    title: 'Wonder',
    subtitle: 'The Stop Sign Corner Mystery!',
  },
  {
    id: 'story',
    emoji: '📖',
    title: 'Story',
    subtitle: 'The Blueprint Storm',
  },
  {
    id: 'simulate',
    emoji: '🧪',
    title: 'Simulate',
    subtitle: '6 Station Polygon Lab',
  },
  {
    id: 'practice',
    emoji: '🎮',
    title: 'Practice',
    subtitle: '100 Random Challenges',
  },
  {
    id: 'reflect',
    emoji: '📓',
    title: 'Reflect',
    subtitle: 'Badges & Design Journal',
  },
];

export default function IntroScreen({ onStart, onSelectPhase }) {
  return (
    <div className="intro-screen-layout">
      {/* Top Grade Pill */}
      <div className="grade-badge-pill">
        <span>✨ Grade 8 Math • Global Geometry</span>
      </div>

      {/* Main Title & Subtitle */}
      <h1 className="hero-main-title">PolyQuest — Properties of Polygons</h1>
      <h2 className="hero-subtitle">Angles, Sides, Diagonals &amp; Tessellations!</h2>

      {/* Intro Description Box */}
      <div className="hero-description-box">
        <p>
          Stop guessing angles by looks and start proving by rules! Join the Global Shape Architects to discover interior &amp; exterior angle sums, vertex diagonals, and geometric tessellations across the globe. 📐🌍
        </p>
      </div>

      {/* 5 Phase Cards Row */}
      <div className="phase-cards-row">
        {PHASE_CARDS.map((card) => (
          <div
            key={card.id}
            className="home-phase-card"
            onClick={() => (onSelectPhase ? onSelectPhase(card.id) : onStart())}
          >
            <div className="phase-card-emoji">{card.emoji}</div>
            <h3 className="phase-card-title">{card.title}</h3>
            <span className="phase-card-subtitle">{card.subtitle}</span>
          </div>
        ))}
      </div>

      {/* Main CTA Button */}
      <button className="btn-begin-journey" onClick={onStart}>
        <span className="rocket-icon">🚀</span>
        <span>Begin Your Journey!</span>
      </button>

      {/* Bottom Feature Tags */}
      <div className="bottom-feature-tags">
        <div className="feature-tag-pill">
          <span>🎯 100 Random Questions</span>
        </div>
        <div className="feature-tag-pill">
          <span>📐 6 Simulation Stations</span>
        </div>
        <div className="feature-tag-pill">
          <span>🏆 9 Badges &amp; XP Streak</span>
        </div>
      </div>
    </div>
  );
}
