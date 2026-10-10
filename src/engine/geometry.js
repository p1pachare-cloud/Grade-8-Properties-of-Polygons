// pts: [{x, y}, …] in order around the polygon (simple polygon assumed)

export const signedArea = (pts) =>
  pts.reduce((s, p, i) => {
    const q = pts[(i + 1) % pts.length];
    return s + (p.x * q.y - q.x * p.y);
  }, 0) / 2;

// Interior angle at every vertex, in degrees (0–360). Handles reflex angles.
export function interiorAngles(pts) {
  const n = pts.length;
  const ccw = signedArea(pts) > 0;
  return pts.map((p, i) => {
    const a = pts[(i - 1 + n) % n];
    const b = pts[(i + 1) % n];
    const v1 = { x: a.x - p.x, y: a.y - p.y };
    const v2 = { x: b.x - p.x, y: b.y - p.y };
    const cross = v1.x * v2.y - v1.y * v2.x;
    const dot = v1.x * v2.x + v1.y * v2.y;
    const unsigned = (Math.atan2(Math.abs(cross), dot) * 180) / Math.PI; // 0–180
    // Turn direction of the path a -> p -> b tells convex from reflex
    const turn = (p.x - a.x) * (b.y - p.y) - (p.y - a.y) * (b.x - p.x);
    const isConvexTurn = ccw ? turn > 0 : turn < 0;
    return isConvexTurn ? unsigned : 360 - unsigned;
  });
}

// Exterior angle (turning angle) at each vertex: 180 - interior. Reflex vertices give negative values.
export const exteriorAngles = (pts) => interiorAngles(pts).map((a) => 180 - a);

export const isConvex = (pts, eps = 1e-6) =>
  interiorAngles(pts).every((a) => a <= 180 + eps);

export const reflexVertexIndices = (pts, eps = 1e-6) =>
  interiorAngles(pts).map((a, i) => (a > 180 + eps ? i : -1)).filter((i) => i >= 0);

// Proper segment intersection
const orient = (a, b, c) => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
const segmentsCross = (p1, p2, p3, p4) => {
  const d1 = orient(p3, p4, p1), d2 = orient(p3, p4, p2);
  const d3 = orient(p1, p2, p3), d4 = orient(p1, p2, p4);
  return d1 * d2 < 0 && d3 * d4 < 0;
};

export function isSimple(pts) {
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      if (j === i || (j + 1) % n === i || (i + 1) % n === j) continue;
      if (segmentsCross(pts[i], pts[(i + 1) % n], pts[j], pts[(j + 1) % n])) return false;
    }
  }
  return true;
}

// Regular n-gon centred at (cx, cy) with circumradius r, first vertex at the top
export const regularPolygon = (n, cx = 200, cy = 200, r = 120) =>
  Array.from({ length: n }, (_, k) => {
    const t = -Math.PI / 2 + (2 * Math.PI * k) / n;
    return {
      x: Math.round((cx + r * Math.cos(t)) * 10) / 10,
      y: Math.round((cy + r * Math.sin(t)) * 10) / 10,
    };
  });

// Jittered convex polygon
export function randomConvexPolygon(rng, n, r = 100, jitter = 0.15) {
  const base = regularPolygon(n, 200, 200, r);
  return base.map((p) => {
    const k = 1 + (rng.next() * 2 - 1) * jitter;
    return {
      x: Math.round((200 + (p.x - 200) * k) * 10) / 10,
      y: Math.round((200 + (p.y - 200) * k) * 10) / 10,
    };
  });
}

// Concave polygon: pull one vertex inward
export function randomConcavePolygon(rng, n, r = 100) {
  for (let attempt = 0; attempt < 50; attempt++) {
    const pts = randomConvexPolygon(rng, n, r, 0.08);
    const i = rng.int(0, n - 1);
    const k = 0.25 + rng.next() * 0.35; // 25–60% of original radius
    pts[i] = {
      x: Math.round((200 + (pts[i].x - 200) * k) * 10) / 10,
      y: Math.round((200 + (pts[i].y - 200) * k) * 10) / 10,
    };
    if (isSimple(pts) && reflexVertexIndices(pts).length === 1) {
      return { pts, reflex: reflexVertexIndices(pts)[0] };
    }
  }
  // Fallback guaranteed concave shape if randomized attempts timed out
  const fallback = regularPolygon(n, 200, 200, r);
  fallback[1] = { x: 200 + (fallback[1].x - 200) * 0.3, y: 200 + (fallback[1].y - 200) * 0.3 };
  return { pts: fallback, reflex: 1 };
}
