import React from 'react';

export default function FormulaPanel({ rows = [] }) {
  if (!rows || rows.length === 0) return null;

  return (
    <div className="formula-panel-card">
      {rows.map((row, idx) => (
        <div key={idx} className={`formula-row ${row.highlight ? 'highlight-row' : ''}`}>
          <span className="formula-label">{row.label}:</span>
          <span className="formula-symbolic">{row.symbolic}</span>
          <span className="formula-equals">=</span>
          <span className="formula-value">{row.value}</span>
        </div>
      ))}
    </div>
  );
}
