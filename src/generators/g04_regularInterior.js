import { regularInterior, interiorSum, polygonName, INTEGER_ANGLE_N } from '../engine/polygonMath.js';
import { pickCast, finalize, uniqueNumbers } from './distractors.js';

export function genRegularInterior({ rng, difficulty = 1, world = 3 }) {
  const pool = difficulty === 1 ? [3, 4, 5, 6, 8] : difficulty === 2 ? [5, 6, 8, 9, 10, 12] : [8, 9, 10, 12, 15, 18, 20];
  const n = rng.pick(pool);
  const S = interiorSum(n);
  const ans = regularInterior(n);
  const ctx = pickCast(rng);

  const text = `${ctx.name} in ${ctx.city} is creating a regular ${polygonName(n)} for a ${ctx.object}. What is the measure of each interior angle?`;

  const wrong = [
    360 / n,
    180 / n,
    S,
    180 - ans / 2,
    ans + 15,
    ans - 15,
    ans + 10,
    ans - 10,
  ].filter((x) => x > 0 && x !== ans);

  return finalize({
    type: 'regular_interior',
    world,
    difficulty,
    format: 'mcq',
    questionText: text,
    context: ctx,
    visual: { kind: 'polygon', n },
    correctAnswer: ans,
    unit: '°',
    hint1: `First find the total angle sum, then divide by the number of equal corners (${n}).`,
    hint2: `Total sum = (${n} − 2) × 180° = ${S}°. Each angle = ${S}° ÷ ${n}.`,
    explanation: `For a regular ${polygonName(n)}, each interior angle = (${n} − 2) × 180° ÷ ${n} = ${S}° ÷ ${n} = ${ans}°.`,
    explanationSteps: [
      `Angle sum = (${n} − 2) × 180° = ${S}°`,
      `Each angle = ${S}° ÷ ${n} = ${ans}°`,
    ],
    tags: ['regular_interior', 'regular'],
  }, rng, uniqueNumbers(wrong, ans, 3, rng));
}
