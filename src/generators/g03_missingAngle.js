import { interiorSum, polygonName } from '../engine/polygonMath.js';
import { pickCast, finalize, uniqueNumbers, N_RANGE } from './distractors.js';

export function genMissingAngle({ rng, difficulty = 1, world = 2 }) {
  const [lo, hi] = N_RANGE[difficulty];
  const n = rng.int(Math.max(4, lo), Math.min(hi, 10));
  const S = interiorSum(n);

  for (let tries = 0; tries < 80; tries++) {
    const avg = Math.floor(S / n / 5) * 5;
    const given = [];
    let runningSum = 0;

    for (let i = 0; i < n - 1; i++) {
      const offset = rng.step(-30, 30, 5);
      const angle = Math.max(50, Math.min(160, avg + offset));
      given.push(angle);
      runningSum += angle;
    }

    const missing = S - runningSum;
    if (missing < 40 || missing > 170 || missing % 5 !== 0) continue;

    const ctx = pickCast(rng);
    const text =
      `${ctx.name} in ${ctx.city} is designing a ${polygonName(n)}. ` +
      `${n - 1} of its interior angles measure ${given.map((g) => g + '°').join(', ')}. ` +
      `What is the measure of the missing angle?`;

    const wrong = [
      (n - 1) * 180 - runningSum,
      n * 180 - runningSum,
      360 - missing,
      missing + 10,
      missing - 10,
      missing + 15,
      missing - 15,
    ].filter((x) => x > 0 && x < 360 && x !== missing);

    return finalize({
      type: 'missing_angle',
      world,
      difficulty,
      format: 'mcq',
      questionText: text,
      context: ctx,
      visual: {
        kind: 'polygon',
        n,
        labels: Object.fromEntries(given.map((g, i) => [i, `${g}°`])),
        notToScale: true,
      },
      correctAnswer: missing,
      unit: '°',
      hint1: `How many degrees do the angles in a ${polygonName(n)} add up to? Multiply (${n} − 2) by 180°.`,
      hint2: `Total sum is (${n} − 2) × 180° = ${S}°. Add all the ${n - 1} given angles, then subtract from ${S}°.`,
      explanation: `(${n} − 2) × 180° = ${S}°. The given ${n - 1} angles add up to ${runningSum}°, so the missing angle is ${S}° − ${runningSum}° = ${missing}°.`,
      explanationSteps: [
        `Angle sum of ${polygonName(n)} = (${n} − 2) × 180° = ${S}°`,
        `Sum of given angles = ${runningSum}°`,
        `Missing angle = ${S}° − ${runningSum}° = ${missing}°`,
      ],
      tags: ['missing_angle', 'angle_sum'],
    }, rng, uniqueNumbers(wrong, missing, 3, rng));
  }

  const fallbackMissing = 120;
  return finalize({
    type: 'missing_angle',
    world,
    difficulty,
    format: 'mcq',
    questionText: `Four angles of a pentagon are 100°, 110°, 120°, and 90°. Find the fifth angle.`,
    visual: { kind: 'polygon', n: 5, notToScale: true },
    correctAnswer: fallbackMissing,
    unit: '°',
    hint1: `A pentagon's angles add up to 540°.`,
    hint2: `Subtract the sum of the four given angles (420°) from 540°.`,
    explanation: `540° − 420° = 120°.`,
    explanationSteps: [`Angle sum = 540°`, `Given sum = 420°`, `Missing angle = 120°`],
    tags: ['missing_angle'],
  }, rng, [110, 130, 140]);
}
