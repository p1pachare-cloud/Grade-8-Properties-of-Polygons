// ---- Core formulas -----------------------------------------------------
export const triangleCount        = (n) => n - 2;                 // from one vertex
export const interiorSum          = (n) => (n - 2) * 180;
export const exteriorSum          = ()  => 360;                   // any convex polygon, one exterior angle per vertex
export const regularInterior      = (n) => interiorSum(n) / n;    // may be fractional (e.g. heptagon)
export const regularExterior      = (n) => 360 / n;
export const diagonalsFromVertex  = (n) => n - 3;
export const diagonalsTotal       = (n) => (n * (n - 3)) / 2;

// ---- Inverse formulas (return null when no valid integer polygon exists) ----
export const nFromInteriorSum = (sum) =>
  Number.isInteger(sum / 180) && sum / 180 + 2 >= 3 ? sum / 180 + 2 : null;

export const nFromExterior = (ext) => {
  if (ext <= 0) return null;
  const n = 360 / ext;
  return Number.isInteger(Math.round(n * 1e6) / 1e6) && Math.round(n) >= 3 ? Math.round(n) : null;
};

export const nFromRegularInterior = (interior) => {
  if (interior <= 0 || interior >= 180) return null;
  return nFromExterior(180 - interior);
};

// n(n-3)/2 = d  ->  n^2 - 3n - 2d = 0  ->  n = (3 + sqrt(9 + 8d)) / 2
export const nFromDiagonals = (d) => {
  const disc = 9 + 8 * d;
  const root = Math.sqrt(disc);
  if (!Number.isInteger(root)) return null;
  const n = (3 + root) / 2;
  return Number.isInteger(n) && n >= 3 ? n : null;
};

// ---- Tessellation --------------------------------------------------------
// A regular n-gon tiles the plane by itself iff its interior angle divides 360,
// i.e. 360 / ((n-2)*180/n) = 2n/(n-2) is an integer. Integer test avoids float error.
export const regularTessellates = (n) => (2 * n) % (n - 2) === 0;     // true for n = 3, 4, 6

// Count of regular n-gons that meet at a point (null if they do not tile alone)
export const polygonsAtPoint = (n) => (regularTessellates(n) ? (2 * n) / (n - 2) : null);

// Do these regular polygons (by side count) exactly fill the angle around a point?
// Use rational arithmetic: interior(n) = 180*(n-2)/n. Sum compared with 360.
export const fillsPoint = (sides) => {
  const num = sides.reduce((acc, n) => acc + (n - 2) / n, 0);
  return Math.abs(num - 2) < 1e-9;
};

// ---- Names -----------------------------------------------------------------
export const POLYGON_NAMES = {
  3: 'triangle',
  4: 'quadrilateral',
  5: 'pentagon',
  6: 'hexagon',
  7: 'heptagon',
  8: 'octagon',
  9: 'nonagon',
  10: 'decagon',
  11: 'hendecagon',
  12: 'dodecagon',
};

export const polygonName = (n) => POLYGON_NAMES[n] ?? `${n}-sided polygon`;

// Regular polygons whose interior angle is a whole number of degrees
export const INTEGER_ANGLE_N = [3, 4, 5, 6, 8, 9, 10, 12, 15, 18, 20, 24, 30, 36];
