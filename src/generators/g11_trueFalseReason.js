import { finalize, pickCast } from './distractors.js';

const STATEMENTS = [
  {
    statement: "Every polygon with all sides equal in length is regular.",
    answer: "False — A rhombus has equal sides but its angles can be unequal.",
    distractors: [
      "True — Equal sides always guarantee equal angles.",
      "True — Only triangles can be irregular.",
      "False — Polygons can never have equal sides."
    ],
    hint: "Think about a rhombus (a tilted square): are its angles equal?",
    explanation: "A regular polygon must be BOTH equilateral (equal sides) and equiangular (equal angles). A rhombus has 4 equal sides but unequal angles, so it is not regular."
  },
  {
    statement: "The sum of the exterior angles of any convex polygon is always 360°, regardless of how many sides it has.",
    answer: "True — One full walk around the perimeter always rotates through 360°.",
    distractors: [
      "False — The exterior sum increases by 180° for every extra side.",
      "False — Only regular polygons have an exterior sum of 360°.",
      "True — Because all polygons have exactly 4 exterior angles."
    ],
    hint: "Walking around any closed loop turns you through one full circle.",
    explanation: "For any convex polygon with any number of sides (triangle, decagon, or 100-gon), the exterior angles always sum to exactly 360°."
  },
  {
    statement: "Every polygon with all angles equal is automatically regular.",
    answer: "False — A rectangle has four 90° angles, but adjacent sides can differ.",
    distractors: [
      "True — Equal angles always make all sides equal.",
      "True — Only hexagons can have equal angles.",
      "False — Polygons can never have all angles equal."
    ],
    hint: "Think about a typical door or phone screen: is a rectangle regular?",
    explanation: "A rectangle is equiangular (all four angles are 90°), but its length does not equal its width. Therefore, it is irregular."
  },
  {
    statement: "The interior angle-sum formula (n − 2) × 180° also applies to concave polygons.",
    answer: "True — Any simple n-sided polygon can still be triangulated into (n − 2) triangles.",
    distractors: [
      "False — Concave polygons have an angle sum of only 360°.",
      "False — Concave polygons do not have interior angles.",
      "True — But only if the polygon has an even number of sides."
    ],
    hint: "Triangulation into (n − 2) triangles works for any simple non-self-intersecting shape.",
    explanation: "Any simple n-gon, whether convex or concave, can be partitioned into (n − 2) non-overlapping triangles. Its interior angle sum is always (n − 2) × 180°."
  },
  {
    statement: "A triangle has zero diagonals.",
    answer: "True — Every vertex is adjacent to all other vertices (3 − 3 = 0).",
    distractors: [
      "False — Every polygon has at least one diagonal.",
      "False — A triangle has 3 diagonals connecting opposite sides.",
      "True — Because a triangle only has two vertices."
    ],
    hint: "A diagonal connects two NON-adjacent vertices. Does a triangle have any non-adjacent vertices?",
    explanation: "In a triangle with 3 vertices, from any vertex the other two vertices are adjacent neighbors. Using n(n − 3) ÷ 2 gives 3(0) ÷ 2 = 0 diagonals."
  },
  {
    statement: "A regular hexagon's interior angle is 120°.",
    answer: "True — (6 − 2) × 180° ÷ 6 = 720° ÷ 6 = 120°.",
    distractors: [
      "False — Each angle of a hexagon is 108°.",
      "False — Hexagons can only have 90° angles.",
      "True — Because all hexagons have 4 equal sides."
    ],
    hint: "Calculate (6 − 2) × 180° ÷ 6.",
    explanation: "A regular hexagon has 6 equal angles summing to 720°. Each angle is 720° ÷ 6 = 120°."
  },
  {
    statement: "The sum of the interior angles of a pentagon is 540°.",
    answer: "True — (5 − 2) × 180° = 3 × 180° = 540°.",
    distractors: [
      "False — A pentagon's angles add up to 360°.",
      "False — A pentagon's angles add up to 720°.",
      "True — But only for regular pentagons."
    ],
    hint: "Triangles inside a pentagon = 5 − 2 = 3.",
    explanation: "Any 5-sided polygon splits into 3 triangles: 3 × 180° = 540°."
  }
];

export function genTrueFalseReason({ rng, difficulty = 1, world = 0 }) {
  const item = rng.pick(STATEMENTS);
  const ctx = pickCast(rng);
  const text = `${ctx.name} in ${ctx.city} is reviewing this statement about a ${ctx.object}: "${item.statement}" Which conclusion and reason is correct?`;

  return finalize(
    {
      type: 'true_false_reason',
      world,
      difficulty,
      format: 'mcq',
      questionText: text,
      context: ctx,
      visual: { kind: 'none' },
      correctAnswer: item.answer,
      hint1: item.hint,
      hint2: `Check both the True/False judgment AND the geometric justification.`,
      explanation: item.explanation,
      explanationSteps: [item.explanation],
      tags: ['true_false_reason'],
    },
    rng,
    rng.shuffle(item.distractors)
  );
}
