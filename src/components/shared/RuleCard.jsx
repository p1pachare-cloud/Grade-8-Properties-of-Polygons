import React from 'react';
import { BookOpen, Sparkles } from 'lucide-react';

export default function RuleCard({ card }) {
  if (!card) return null;

  return (
    <div className="rule-card-container glass-card">
      <div className="rule-card-header">
        <BookOpen size={18} color="#ffd54f" />
        <h4 className="rule-card-title">{card.title}</h4>
      </div>

      <div className="rule-card-symbolic">
        <span>{card.symbolic}</span>
      </div>

      <p className="rule-card-explanation">{card.explanation}</p>
    </div>
  );
}
