import React, { useRef, useState, useEffect } from 'react';
import { interiorAngles, exteriorAngles, reflexVertexIndices, isSimple } from '../../engine/geometry';

export default function PolygonCanvas({
  points = [],
  mode = 'interactive', // 'static' | 'interactive' | 'walk'
  draggable = false,
  showInterior = false,
  showExterior = false,
  showDiagonals = 'none', // 'none' | 'all' | 'fromVertex'
  triangulateFrom = null, // index or null
  highlightReflex = false,
  labels = false,
  customLabels = null,
  onPointsChange,
  constrainSimple = true,
  notToScale = false,
  ariaLabel = 'Polygon canvas',
  width = 400,
  height = 400,
}) {
  const svgRef = useRef(null);
  const [dragIdx, setDragIdx] = useState(null);
  const [localPts, setLocalPts] = useState(points);
  const localPtsRef = useRef(localPts);
  const dragRef = useRef(null);

  useEffect(() => {
    setLocalPts(points);
    localPtsRef.current = points;
  }, [points]);

  const n = localPts.length;
  const angles = n >= 3 ? interiorAngles(localPts) : [];
  const extAngles = n >= 3 && showExterior ? exteriorAngles(localPts) : [];
  const reflexIndices = n >= 3 && highlightReflex ? reflexVertexIndices(localPts) : [];

  const handlePointerDown = (idx, e) => {
    if (!draggable) return;
    e.preventDefault();
    e.stopPropagation();

    dragRef.current = { index: idx };
    setDragIdx(idx);

    const updatePosition = (clientX, clientY) => {
      if (!svgRef.current || !dragRef.current) return;
      const rect = svgRef.current.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      // Transform viewport client coords to SVG 400x400 viewBox coords
      const rawX = ((clientX - rect.left) / rect.width) * 400;
      const rawY = ((clientY - rect.top) / rect.height) * 400;

      // Keep vertices safely inside the 400x400 SVG canvas
      const x = Math.round(Math.max(25, Math.min(375, rawX)));
      const y = Math.round(Math.max(25, Math.min(375, rawY)));

      const currentPts = localPtsRef.current;
      const targetIdx = dragRef.current.index;
      const nextPts = currentPts.map((p, i) => (i === targetIdx ? { x, y } : p));

      if (constrainSimple && !isSimple(nextPts)) {
        return; // Reject self-intersecting / non-simple configurations
      }

      localPtsRef.current = nextPts;
      setLocalPts(nextPts);
      if (onPointsChange) {
        onPointsChange(nextPts);
      }
    };

    const handleWindowPointerMove = (moveEvt) => {
      moveEvt.preventDefault();
      updatePosition(moveEvt.clientX, moveEvt.clientY);
    };

    const handleWindowPointerUp = () => {
      dragRef.current = null;
      setDragIdx(null);
      window.removeEventListener('pointermove', handleWindowPointerMove);
      window.removeEventListener('pointerup', handleWindowPointerUp);
      window.removeEventListener('pointercancel', handleWindowPointerUp);
    };

    window.addEventListener('pointermove', handleWindowPointerMove);
    window.addEventListener('pointerup', handleWindowPointerUp);
    window.addEventListener('pointercancel', handleWindowPointerUp);
  };

  // SVG points string
  const pointsStr = localPts.map((p) => `${p.x},${p.y}`).join(' ');

  // Compute triangulation diagonals
  const triangulationLines = [];
  if (triangulateFrom !== null && triangulateFrom >= 0 && n >= 4) {
    const origin = localPts[triangulateFrom];
    for (let i = 0; i < n; i++) {
      if (i !== triangulateFrom && (i + 1) % n !== triangulateFrom && (triangulateFrom + 1) % n !== i) {
        triangulationLines.push({ p1: origin, p2: localPts[i], key: `${triangulateFrom}-${i}` });
      }
    }
  }

  // Compute all diagonals
  const allDiagonals = [];
  if (showDiagonals === 'all' && n >= 4) {
    for (let i = 0; i < n; i++) {
      for (let j = i + 2; j < n; j++) {
        if (i === 0 && j === n - 1) continue; // adjacent edge
        allDiagonals.push({ p1: localPts[i], p2: localPts[j], key: `diag-${i}-${j}` });
      }
    }
  }

  return (
    <div className="polygon-canvas-container" style={{ position: 'relative', width: '100%', maxWidth: width, margin: '0 auto', touchAction: 'none' }}>
      <svg
        ref={svgRef}
        viewBox="0 0 400 400"
        className="polygon-svg-root"
        aria-label={ariaLabel}
        role="img"
        style={{ touchAction: 'none', userSelect: 'none' }}
      >
        <defs>
          <linearGradient id="polyFillGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="rgba(0, 229, 255, 0.2)" />
            <stop offset="100%" stopColor="rgba(124, 92, 191, 0.25)" />
          </linearGradient>
          <filter id="vertexGlow">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Polygon Face Fill & Border */}
        {localPts.length >= 3 && (
          <polygon
            points={pointsStr}
            fill="url(#polyFillGrad)"
            stroke="#00e5ff"
            strokeWidth="3.5"
            strokeLinejoin="round"
            style={{ pointerEvents: 'none' }}
          />
        )}

        {/* Triangulation Lines */}
        {triangulationLines.map((line) => (
          <line
            key={line.key}
            x1={line.p1.x}
            y1={line.p1.y}
            x2={line.p2.x}
            y2={line.p2.y}
            stroke="#ffd54f"
            strokeWidth="2.5"
            strokeDasharray="5,4"
            style={{ pointerEvents: 'none' }}
          />
        ))}

        {/* All Diagonals */}
        {allDiagonals.map((line) => (
          <line
            key={line.key}
            x1={line.p1.x}
            y1={line.p1.y}
            x2={line.p2.x}
            y2={line.p2.y}
            stroke="#ff4081"
            strokeWidth="2"
            strokeDasharray="4,4"
            style={{ pointerEvents: 'none' }}
          />
        ))}

        {/* Interior Angle Arcs & Labels */}
        {showInterior &&
          localPts.map((p, i) => {
            const angleVal = Math.round(angles[i] || 0);
            const isReflex = reflexIndices.includes(i);
            return (
              <g key={`interior-${i}`} style={{ pointerEvents: 'none' }}>
                <circle
                  cx={p.x}
                  cy={p.y}
                  r="24"
                  fill="none"
                  stroke={isReflex ? '#ef5350' : '#ffd54f'}
                  strokeWidth="2"
                  strokeDasharray="3,3"
                />
                <text
                  x={p.x + (p.x < 200 ? -28 : 28)}
                  y={p.y + (p.y < 200 ? -12 : 22)}
                  fill={isReflex ? '#ef5350' : '#ffd54f'}
                  fontSize="13"
                  fontWeight="bold"
                  textAnchor="middle"
                  style={{ userSelect: 'none' }}
                >
                  {angleVal}°
                </text>
              </g>
            );
          })}

        {/* Draggable Vertices / Markers */}
        {localPts.map((p, i) => {
          const isReflex = reflexIndices.includes(i);
          const isBeingDragged = dragIdx === i;
          const vertexLabel = customLabels?.[i] ?? (labels ? String.fromCharCode(65 + i) : '');
          return (
            <g key={`v-${i}`}>
              {/* Visible Vertex Dot */}
              <circle
                cx={p.x}
                cy={p.y}
                r={draggable ? (isBeingDragged ? 12 : 9) : 5}
                fill={isReflex ? '#ef5350' : isBeingDragged ? '#00e5ff' : '#ffd54f'}
                stroke="#ffffff"
                strokeWidth={draggable ? 2.5 : 2}
                filter="url(#vertexGlow)"
                style={{ pointerEvents: 'none' }}
              />

              {/* Large Invisible Hit Area for Easy Touch & Mouse Grabbing */}
              {draggable && (
                <circle
                  cx={p.x}
                  cy={p.y}
                  r="22"
                  fill="transparent"
                  style={{ cursor: isBeingDragged ? 'grabbing' : 'grab', touchAction: 'none' }}
                  onPointerDown={(e) => handlePointerDown(i, e)}
                />
              )}

              {/* Vertex Label */}
              {vertexLabel && (
                <text
                  x={p.x + (p.x < 200 ? -16 : 16)}
                  y={p.y + (p.y < 200 ? -16 : 18)}
                  fill="#ffffff"
                  fontSize="14"
                  fontWeight="900"
                  textAnchor="middle"
                  style={{ pointerEvents: 'none', userSelect: 'none' }}
                >
                  {vertexLabel}
                </text>
              )}
            </g>
          );
        })}
      </svg>

      {/* Not Drawn to Scale Tag */}
      {notToScale && (
        <div className="not-to-scale-badge">
          <span>Not drawn to scale</span>
        </div>
      )}
    </div>
  );
}
