import { randomConvexPolygon, randomConcavePolygon } from '../engine/geometry.js';
import { finalize, pickCast } from './distractors.js';

export function genConvexConcave({ rng, difficulty = 2, world = 9 }) {
  const n = rng.int(5, difficulty === 3 ? 8 : 6);
  const concave = rng.chance(0.5);
  let pts, reflex = -1;

  try {
    if (concave) {
      const res = randomConcavePolygon(rng, n);
      pts = res.pts;
      reflex = res.reflex;
    } else {
      pts = randomConvexPolygon(rng, n);
    }
  } catch {
    return null;
  }

  const ctx = pickCast(rng);
  const askVertex = concave && difficulty >= 2;
  const labels = 'ABCDEFGH'.slice(0, n).split('');

  if (askVertex) {
    return finalize(
      {
        type: 'convex_concave',
        world,
        difficulty,
        format: 'mcq',
        questionText: `${ctx.name} in ${ctx.city} sketched a concave ${ctx.object}. Which vertex has a reflex interior angle (> 180°)?`,
        context: ctx,
        visual: { kind: 'convexity', pts, reflexIndex: reflex, labels },
        correctAnswer: labels[reflex],
        options: labels.slice(0, 4),
        hint1: 'A reflex angle is greater than 180° and points "inwards" toward the interior.',
        hint2: `Look at the vertex that caves into the shape.`,
        explanation: `Vertex ${labels[reflex]} has an interior angle greater than 180°, making it a reflex vertex.`,
        explanationSteps: [
          `A reflex angle is strictly greater than 180°.`,
          `Vertex ${labels[reflex]} caves inward into the polygon.`,
        ],
        tags: ['convex_concave'],
      },
      rng,
      []
    );
  }

  return finalize(
    {
      type: 'convex_concave',
      world,
      difficulty,
      format: 'mcq',
      questionText: `${ctx.name} in ${ctx.city} is inspecting a blueprint for a ${ctx.object}. Is this polygon convex or concave?`,
      context: ctx,
      visual: { kind: 'convexity', pts },
      correctAnswer: concave ? 'Concave' : 'Convex',
      options: ['Convex', 'Concave', 'Regular', 'Open curve'],
      hint1: 'A convex polygon has all interior angles less than 180° and bulges outwards everywhere.',
      hint2: 'A concave polygon has at least one corner "caving in" (a reflex angle > 180°).',
      explanation: concave
        ? `One interior angle caves inward and exceeds 180°, so the polygon is concave.`
        : `Every interior angle is less than 180° and all diagonals stay inside, so it is convex.`,
      explanationSteps: [
        concave
          ? 'At least one interior angle is > 180° (reflex).'
          : 'All interior angles are < 180°.',
      ],
      tags: ['convex_concave'],
    },
    rng,
    []
  );
}
