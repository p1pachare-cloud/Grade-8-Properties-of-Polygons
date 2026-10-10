import { polygonName, POLYGON_NAMES } from '../engine/polygonMath.js';
import { pickCast, finalize, N_RANGE } from './distractors.js';

export function genNaming({ rng, difficulty = 1, world = 0 }) {
  const [lo, hi] = N_RANGE[difficulty];
  const n = rng.int(Math.max(3, lo), Math.min(12, hi));
  const ctx = pickCast(rng);
  const variant = rng.pick(['sidesToName', 'nameToSides', 'verticesCount']);

  if (variant === 'sidesToName') {
    const ans = polygonName(n);
    const text = `${ctx.name} in ${ctx.city} is building a ${ctx.object} that has exactly ${n} straight sides. What is the mathematical name for this polygon?`;
    const wrong = Object.values(POLYGON_NAMES).filter(name => name !== ans);

    return finalize({
      type: 'naming',
      world,
      difficulty,
      format: 'mcq',
      questionText: text,
      context: ctx,
      visual: { kind: 'polygon', n },
      correctAnswer: ans,
      hint1: `Count the number of sides: it has ${n} sides.`,
      hint2: `Prefixes: penta=5, hexa=6, hepta=7, octa=8, nona=9, deca=10.`,
      explanation: `A polygon with ${n} sides is called a ${ans}.`,
      explanationSteps: [`The polygon has ${n} sides.`, `By definition, an ${n}-sided polygon is a ${ans}.`],
      tags: ['naming'],
    }, rng, rng.shuffle(wrong).slice(0, 3));
  }

  if (variant === 'nameToSides') {
    const pName = polygonName(n);
    const text = `How many sides does a ${pName} have?`;
    const wrong = [n - 1, n + 1, n + 2, n - 2, n + 3].filter(x => x >= 3);

    return finalize({
      type: 'naming',
      world,
      difficulty,
      format: 'mcq',
      questionText: text,
      context: ctx,
      visual: { kind: 'polygon', n },
      correctAnswer: n,
      unit: 'sides',
      hint1: `Think of the Greek or Latin number prefix in "${pName}".`,
      hint2: `A triangle has 3, a quadrilateral has 4, a pentagon has 5...`,
      explanation: `A ${pName} has exactly ${n} sides.`,
      explanationSteps: [`Name: ${pName}`, `Number of sides = ${n}`],
      tags: ['naming'],
    }, rng, rng.shuffle(wrong).slice(0, 3));
  }

  const pName = polygonName(n);
  const text = `How many vertices (corners) does a ${pName} have?`;
  const wrong = [n - 1, n + 1, n + 2, n - 2].filter(x => x >= 3);

  return finalize({
    type: 'naming',
    world,
    difficulty,
    format: 'mcq',
    questionText: text,
    context: ctx,
    visual: { kind: 'polygon', n },
    correctAnswer: n,
    unit: 'vertices',
    hint1: `In any polygon, the number of vertices always equals the number of sides.`,
    hint2: `A ${pName} has ${n} sides.`,
    explanation: `A ${pName} has ${n} sides, and therefore has exactly ${n} vertices.`,
    explanationSteps: [`Vertices count always equals side count.`, `A ${pName} has ${n} vertices.`],
    tags: ['naming'],
  }, rng, rng.shuffle(wrong).slice(0, 3));
}
