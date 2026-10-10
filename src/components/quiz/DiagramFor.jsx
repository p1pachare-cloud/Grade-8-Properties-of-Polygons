import React from 'react';
import PolygonCanvas from '../shared/PolygonCanvas';
import { regularPolygon } from '../../engine/geometry';

export default function DiagramFor({ visual }) {
  if (!visual || visual.kind === 'none') return null;

  if (visual.kind === 'polygon') {
    const pts = visual.pts || regularPolygon(visual.n || 5, 200, 200, 115);
    return (
      <PolygonCanvas
        points={pts}
        draggable={false}
        showInterior={Boolean(visual.labels)}
        customLabels={visual.labels}
        triangulateFrom={visual.triangulateFrom ?? null}
        notToScale={visual.notToScale}
        width={340}
        height={340}
      />
    );
  }

  if (visual.kind === 'diagonals') {
    const pts = regularPolygon(visual.n || 6, 200, 200, 115);
    return (
      <PolygonCanvas
        points={pts}
        draggable={false}
        showDiagonals="all"
        labels={true}
        width={340}
        height={340}
      />
    );
  }

  if (visual.kind === 'convexity') {
    return (
      <PolygonCanvas
        points={visual.pts}
        draggable={false}
        highlightReflex={true}
        labels={true}
        width={340}
        height={340}
      />
    );
  }

  return null;
}
