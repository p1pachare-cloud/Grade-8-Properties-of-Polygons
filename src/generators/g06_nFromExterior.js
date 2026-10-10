import { pickCast, finalize, uniqueNumbers } from './distractors.js';

export function genNFromExterior({ rng, difficulty = 1, world = 5 }) {
  const pool =
    difficulty === 1
      ? [3, 4, 5, 6, 8, 9, 10, 12]
      : difficulty === 2
      ? [10, 12, 15, 18, 20, 24]
      : [15, 18, 20, 24, 30, 36];
  const n = rng.pick(pool);
  const ext = 360 / n;
  const ctx = pickCast(rng);
  const asInterior = rng.chance(difficulty === 1 ? 0 : 0.4);

  const given = asInterior ? 180 - ext : ext;
  const text = asInterior
    ? `Each interior angle of ${ctx.name}'s regular ${ctx.object} is ${given}°. How many sides does it have?`
    : `Each exterior angle of ${ctx.name}'s regular ${ctx.object} is ${given}°. How many sides does it have?`;

  const wrong = [
    Math.round(180 / ext),
    n + 1,
    n - 1,
    n * 2,
    Math.round(360 / (asInterior ? given : 180 - given)),
  ].filter((x) => x >= 3 && x !== n);

  return finalize(
    {
      type: 'n_from_exterior',
      world,
      difficulty,
      format: 'mcq',
      questionText: text,
      context: ctx,
      visual: { kind: 'none' },
      correctAnswer: n,
      unit: 'sides',
      hint1: asInterior
        ? 'First find the exterior angle: interior + exterior = 180°.'
        : 'The exterior angles of any polygon always add up to 360°.',
      hint2: `All exterior angles are equal in a regular polygon, so n = 360° ÷ ${ext}°.`,
      explanation: asInterior
        ? `Exterior angle = 180° − ${given}° = ${ext}°. Then n = 360° ÷ ${ext}° = ${n} sides.`
        : `n = 360° ÷ ${ext}° = ${n} sides.`,
      explanationSteps: asInterior
        ? [`Exterior = 180° − ${given}° = ${ext}°`, `n = 360° ÷ ${ext}° = ${n}`]
        : [`n = 360° ÷ ${ext}° = ${n}`],
      tags: ['exterior', 'find_n'],
    },
    rng,
    uniqueNumbers(wrong, n, 3, rng)
  );
}
