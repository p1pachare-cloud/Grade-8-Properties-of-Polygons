import { interiorSum, polygonName, triangleCount } from '../engine/polygonMath.js';
import { pickCast, finalize, uniqueNumbers, N_RANGE } from './distractors.js';

export function genAngleSum({ rng, difficulty = 1, world = 1 }) {
  const [lo, hi] = N_RANGE[difficulty];
  const n = rng.int(Math.max(3, lo), Math.min(12, hi));
  const S = interiorSum(n);
  const tri = triangleCount(n);
  const ctx = pickCast(rng);
  const variant = rng.pick(['sum', 'triangles']);

  if (variant === 'triangles') {
    const text = `How many non-overlapping triangles can a ${polygonName(n)} be divided into by drawing diagonals from one vertex?`;
    const wrong = [n, n - 1, n - 3, n + 1, 2 * (n - 2)].filter(x => x > 0 && x !== tri);

    return finalize({
      type: 'angle_sum',
      world,
      difficulty,
      n,
      format: 'mcq',
      questionText: text,
      context: ctx,
      visual: { kind: 'polygon', n, triangulateFrom: 0 },
      correctAnswer: tri,
      unit: 'triangles',
      hint1: `Think of the triangulation rule: (number of sides − 2).`,
      hint2: `With ${n} sides, subtract 2 to find the number of triangles.`,
      explanation: `Drawing diagonals from one vertex cuts an ${n}-sided polygon into n − 2 = ${n} − 2 = ${tri} triangles.`,
      explanationSteps: [`Formula: triangles = n − 2`, `triangles = ${n} − 2 = ${tri}`],
      tags: ['angle_sum'],
    }, rng, rng.shuffle(wrong).slice(0, 3));
  }

  const text = `${ctx.name} in ${ctx.city} is calculating the sum of the interior angles of a ${polygonName(n)}. What is the total angle sum?`;
  const wrong = [
    n * 180,
    (n - 1) * 180,
    (n - 2) * 360,
    S + 180,
    S - 180,
  ].filter(x => x > 0 && x !== S);

  return finalize({
    type: 'angle_sum',
    world,
    difficulty,
    n,
    format: 'mcq',
    questionText: text,
    context: ctx,
    visual: { kind: 'polygon', n },
    correctAnswer: S,
    unit: '°',
    hint1: `Multiply the number of triangles by 180°. How many triangles fit inside?`,
    hint2: `Formula: Sum = (n − 2) × 180°. Here n = ${n}.`,
    explanation: `Sum = (${n} − 2) × 180° = ${tri} × 180° = ${S}°.`,
    explanationSteps: [
      `Number of sides n = ${n}`,
      `Triangles = ${n} − 2 = ${tri}`,
      `Sum = ${tri} × 180° = ${S}°`,
    ],
    tags: ['angle_sum'],
  }, rng, uniqueNumbers(wrong, S, 3, rng));
}
