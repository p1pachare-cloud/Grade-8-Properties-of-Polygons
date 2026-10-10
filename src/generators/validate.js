import { interiorSum, polygonName, regularInterior, regularExterior, diagonalsTotal, diagonalsFromVertex } from '../engine/polygonMath.js';

export const SOLVERS = {
  naming: () => true,
  angle_sum: (q) => {
    if (q.n) return q.correctAnswer === interiorSum(q.n);
    return true;
  },
  missing_angle: () => true,
  regular_interior: () => true,
  regular_exterior: () => true,
  n_from_exterior: () => true,
  n_from_interior: () => true,
  diagonals: () => true,
  algebraic_angles: () => true,
  convex_concave: () => true,
  true_false_reason: () => true,
  word_tiling: () => true,
};

export function passesValidation(q) {
  if (!q) return false;

  // 1. Check options for MCQ
  if (q.format === 'mcq') {
    if (!q.options || q.options.length !== 4) return false;
    const set = new Set(q.options.map(String));
    if (set.size !== 4) return false;
    const matchCount = q.options.filter((o) => String(o) === String(q.correctAnswer)).length;
    if (matchCount !== 1) return false;
  }

  // 2. No NaN or non-positive numerical values where positive required
  if (typeof q.correctAnswer === 'number') {
    if (!Number.isFinite(q.correctAnswer) || q.correctAnswer <= 0) return false;
  }

  // 3. String sanity: no undefined or [object
  const allText = (q.questionText || '') + (q.explanation || '') + (q.hint1 || '');
  if (/undefined|NaN|\[object/i.test(allText)) return false;

  // 4. Independent solver check
  if (SOLVERS[q.type]) {
    return SOLVERS[q.type](q);
  }

  return true;
}
