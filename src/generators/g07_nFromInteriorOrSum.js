import { interiorSum, polygonName } from '../engine/polygonMath.js';
import { pickCast, finalize, uniqueNumbers, N_RANGE } from './distractors.js';

export function genNFromInterior({ rng, difficulty = 2, world = 7 }) {
  const [lo, hi] = N_RANGE[difficulty];
  const n = rng.int(Math.max(5, lo), Math.min(18, hi));
  const S = interiorSum(n);
  const ctx = pickCast(rng);

  const text = `The sum of the interior angles of a polygon is ${S}°. How many sides does this polygon have?`;

  const wrong = [
    S / 180,
    S / 180 - 2,
    n + 1,
    n - 1,
    n + 2,
  ].filter((x) => x >= 3 && x !== n);

  return finalize(
    {
      type: 'n_from_interior',
      world,
      difficulty,
      format: 'mcq',
      questionText: text,
      context: ctx,
      visual: { kind: 'none' },
      correctAnswer: n,
      unit: 'sides',
      hint1: `Remember the formula: Sum = (n − 2) × 180°.`,
      hint2: `Divide ${S}° by 180° to find (n − 2), then add 2!`,
      explanation: `(n − 2) × 180° = ${S}° → n − 2 = ${S / 180} → n = ${S / 180} + 2 = ${n}.`,
      explanationSteps: [
        `(n − 2) × 180° = ${S}°`,
        `n − 2 = ${S}° ÷ 180° = ${S / 180}`,
        `n = ${S / 180} + 2 = ${n}`,
      ],
      tags: ['find_n', 'angle_sum'],
    },
    rng,
    uniqueNumbers(wrong, n, 3, rng)
  );
}
