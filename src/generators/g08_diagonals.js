import { polygonName, diagonalsTotal, diagonalsFromVertex } from '../engine/polygonMath.js';
import { pickCast, finalize, uniqueNumbers, N_RANGE } from './distractors.js';

export function genDiagonals({ rng, difficulty = 2, world = 6 }) {
  const variant =
    difficulty === 1
      ? 'fromVertex'
      : difficulty === 2
      ? rng.pick(['fromVertex', 'total'])
      : rng.pick(['total', 'reverse']);

  const [lo, hi] = N_RANGE[difficulty];
  const n = rng.int(Math.max(5, lo), Math.min(15, hi));
  const ctx = pickCast(rng);

  if (variant === 'fromVertex') {
    const ans = diagonalsFromVertex(n);
    const text = `How many diagonals can be drawn from a single vertex of a ${polygonName(n)}?`;
    const wrong = [n, n - 2, n - 1, n - 4, 2 * ans].filter((x) => x >= 0 && x !== ans);

    return finalize(
      {
        type: 'diagonals',
        world,
        difficulty,
        format: 'mcq',
        questionText: text,
        context: ctx,
        visual: { kind: 'diagonals', n },
        correctAnswer: ans,
        unit: 'diagonals',
        hint1: 'A vertex cannot draw a diagonal to itself or to its two adjacent neighbor vertices.',
        hint2: `Subtract 3 from the total number of sides: ${n} − 3.`,
        explanation: `From one vertex, you cannot reach itself or its 2 neighbors: ${n} − 3 = ${ans} diagonals.`,
        explanationSteps: [`Formula = n − 3`, `${n} − 3 = ${ans}`],
        tags: ['diagonals'],
      },
      rng,
      uniqueNumbers(wrong, ans, 3, rng)
    );
  }

  if (variant === 'total') {
    const ans = diagonalsTotal(n);
    const text = `${ctx.name} in ${ctx.city} draws all possible diagonals in a ${polygonName(n)}. How many diagonals are there in total?`;
    const wrong = [
      n * (n - 3),
      n - 3,
      (n * (n - 1)) / 2,
      ans + n,
      ans - n,
    ].filter((x) => x > 0 && x !== ans);

    return finalize(
      {
        type: 'diagonals',
        world,
        difficulty,
        format: 'mcq',
        questionText: text,
        context: ctx,
        visual: { kind: 'diagonals', n },
        correctAnswer: ans,
        unit: 'diagonals',
        hint1: 'Each of the n vertices has (n − 3) diagonals, but each diagonal connects two vertices.',
        hint2: `Formula: Total = n(n − 3) ÷ 2. For n = ${n}: ${n} × (${n} − 3) ÷ 2.`,
        explanation: `Total = n(n − 3) ÷ 2 = ${n} × ${n - 3} ÷ 2 = ${ans} diagonals. Divide by 2 to prevent double-counting.`,
        explanationSteps: [
          `Total = n(n − 3) ÷ 2`,
          `= ${n} × ${n - 3} ÷ 2`,
          `= ${ans} diagonals`,
        ],
        tags: ['diagonals'],
      },
      rng,
      uniqueNumbers(wrong, ans, 3, rng)
    );
  }

  const d = diagonalsTotal(n);
  const text = `A polygon has exactly ${d} diagonals in total. How many sides does it have?`;
  const wrong = [n - 1, n + 1, Math.round(d / 2), n + 2, n - 2].filter((x) => x >= 3 && x !== n);

  return finalize(
    {
      type: 'diagonals',
      world,
      difficulty,
      format: 'mcq',
      questionText: text,
      context: ctx,
      visual: { kind: 'none' },
      correctAnswer: n,
      unit: 'sides',
      hint1: 'Use the formula n(n − 3) ÷ 2 = total diagonals.',
      hint2: `n(n − 3) = ${2 * d}. Find two numbers differing by 3 whose product is ${2 * d}.`,
      explanation: `n(n − 3) ÷ 2 = ${d} → n(n − 3) = ${2 * d}. Since ${n} × ${n - 3} = ${2 * d}, n = ${n}.`,
      explanationSteps: [
        `n(n − 3) ÷ 2 = ${d}`,
        `n(n − 3) = ${2 * d}`,
        `${n} × ${n - 3} = ${2 * d} → n = ${n}`,
      ],
      tags: ['diagonals', 'find_n'],
    },
    rng,
    uniqueNumbers(wrong, n, 3, rng)
  );
}
