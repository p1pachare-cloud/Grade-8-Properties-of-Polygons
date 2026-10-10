import { interiorSum, polygonName } from '../engine/polygonMath.js';
import { finalize, uniqueNumbers } from './distractors.js';

export function genAlgebraicAngles({ rng, difficulty = 2, world = 8 }) {
  const n = difficulty === 2 ? rng.int(4, 5) : rng.int(5, 6);
  const S = interiorSum(n);

  for (let tries = 0; tries < 200; tries++) {
    const x = rng.int(10, 45);
    const coeffs = Array.from({ length: n }, () => rng.int(1, 3));
    const sumCoeff = coeffs.reduce((a, b) => a + b, 0);
    const remaining = S - sumCoeff * x;
    if (remaining < -40 * n || remaining > 90 * n) continue;

    const consts = coeffs.map(() => 0);
    let left = remaining;
    for (let i = 0; i < n - 1; i++) {
      const c = rng.step(-20, 60, 10);
      consts[i] = c;
      left -= c;
    }
    consts[n - 1] = left;
    if (left % 10 !== 0) continue;

    const angles = coeffs.map((a, i) => a * x + consts[i]);
    if (angles.some((v) => v < 30 || v > 170)) continue;

    const expr = (a, c) => `${a === 1 ? '' : a}x${c === 0 ? '' : c > 0 ? ` + ${c}` : ` − ${-c}`}`;
    const exprs = coeffs.map((a, i) => expr(a, consts[i]));
    const text = `The interior angles of a ${polygonName(n)} are ${exprs.join(', ')} (all in degrees). Find the value of x.`;

    const wrongX = [x + 5, x - 5, x + 10, x - 10, x + 2].filter((v) => v > 0 && v !== x);

    return finalize(
      {
        type: 'algebraic_angles',
        world,
        difficulty,
        format: difficulty === 3 ? 'numeric' : 'mcq',
        questionText: text,
        visual: { kind: 'polygon', n, notToScale: true },
        correctAnswer: x,
        unit: '',
        hint1: `Sum of interior angles of a ${polygonName(n)} is (${n} − 2) × 180° = ${S}°. Add all expressions together.`,
        hint2: `Combine like terms: ${sumCoeff}x + (${remaining}) = ${S}.`,
        explanation: `${sumCoeff}x + (${remaining}) = ${S} → ${sumCoeff}x = ${S - remaining} → x = ${x}.`,
        explanationSteps: [
          `Sum of angles = ${S}°`,
          `${sumCoeff}x + (${remaining}) = ${S}`,
          `${sumCoeff}x = ${S - remaining}`,
          `x = ${x}`,
        ],
        tags: ['algebra', 'angle_sum'],
      },
      rng,
      uniqueNumbers(wrongX, x, 3, rng)
    );
  }

  return finalize(
    {
      type: 'algebraic_angles',
      world,
      difficulty,
      format: 'mcq',
      questionText: `The angles of a quadrilateral are x, 2x, 3x, and 4x (in degrees). Find the value of x.`,
      visual: { kind: 'polygon', n: 4, notToScale: true },
      correctAnswer: 36,
      unit: '',
      hint1: `The angles of a quadrilateral add up to 360°.`,
      hint2: `x + 2x + 3x + 4x = 10x. Solve 10x = 360.`,
      explanation: `10x = 360 → x = 36.`,
      explanationSteps: [`10x = 360°`, `x = 36`],
      tags: ['algebra'],
    },
    rng,
    [30, 40, 45]
  );
}
