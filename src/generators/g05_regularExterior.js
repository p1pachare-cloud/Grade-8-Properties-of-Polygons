import { regularExterior, regularInterior, polygonName } from '../engine/polygonMath.js';
import { pickCast, finalize, uniqueNumbers } from './distractors.js';

export function genRegularExterior({ rng, difficulty = 1, world = 5 }) {
  const pool = difficulty === 1 ? [3, 4, 5, 6, 8] : difficulty === 2 ? [6, 8, 9, 10, 12, 15] : [10, 12, 15, 18, 20, 24];
  const n = rng.pick(pool);
  const ext = regularExterior(n);
  const interior = regularInterior(n);
  const ctx = pickCast(rng);

  const text = `What is the size of each exterior angle of a regular ${polygonName(n)}?`;

  const wrong = [
    interior,
    180 / n,
    360 / (n - 2),
    ext * 2,
    ext + 10,
    ext - 10,
    ext + 15,
  ].filter((x) => x > 0 && x !== ext);

  return finalize({
    type: 'regular_exterior',
    world,
    difficulty,
    format: 'mcq',
    questionText: text,
    context: ctx,
    visual: { kind: 'polygon', n },
    correctAnswer: ext,
    unit: '°',
    hint1: `The sum of exterior angles for any polygon is 360°.`,
    hint2: `Since the polygon is regular, divide 360° equally among the ${n} vertices.`,
    explanation: `Exterior angle sum = 360°. Each exterior angle = 360° ÷ ${n} = ${ext}°.`,
    explanationSteps: [
      `Sum of all exterior angles = 360°`,
      `Each exterior angle = 360° ÷ ${n} = ${ext}°`,
    ],
    tags: ['regular_exterior', 'exterior'],
  }, rng, uniqueNumbers(wrong, ext, 3, rng));
}
