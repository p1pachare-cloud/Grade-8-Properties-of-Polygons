import React from 'react';
import { Lightbulb, AlertCircle } from 'lucide-react';

export default function HintOverlay({ hint1, hint2, explanation, attemptCount }) {
  if (attemptCount <= 0) return null;

  return (
    <div className="hint-overlay-container">
      {attemptCount >= 1 && hint1 && (
        <div className="hint-card hint-level-1 glass-card">
          <div className="hint-header">
            <Lightbulb size={16} color="#ffd54f" />
            <span>Hint 1</span>
          </div>
          <p className="hint-text">{hint1}</p>
        </div>
      )}

      {attemptCount >= 2 && hint2 && (
        <div className="hint-card hint-level-2 glass-card">
          <div className="hint-header">
            <Lightbulb size={16} color="#00e5ff" />
            <span>Hint 2 — Worked Step</span>
          </div>
          <p className="hint-text">{hint2}</p>
        </div>
      )}

      {attemptCount >= 3 && explanation && (
        <div className="hint-card hint-level-3 glass-card">
          <div className="hint-header">
            <AlertCircle size={16} color="#ff4081" />
            <span>Full Solution &amp; Explanation</span>
          </div>
          <p className="hint-text">{explanation}</p>
        </div>
      )}
    </div>
  );
}
