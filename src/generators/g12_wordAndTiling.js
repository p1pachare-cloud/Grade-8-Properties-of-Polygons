import { regularTessellates, regularInterior, polygonName, diagonalsTotal } from '../engine/polygonMath.js';
import { pickCast, finalize } from './distractors.js';

export function genWordTiling({ rng, difficulty = 2, world = 4 }) {
  const ctx = pickCast(rng);
  const variant = rng.pick(['canTileAlone', 'meetingAtPoint', 'twoShapeCombo', 'multiStep']);

  if (variant === 'canTileAlone') {
    const pool = [3, 4, 5, 6, 8, 10, 12];
    const n = rng.pick(pool);
    const canTile = regularTessellates(n);
    const angle = regularInterior(n);
    const pName = polygonName(n);

    const text = `${ctx.name} in ${ctx.city} wants to tile a floor using only identical regular ${pName}s. Can regular ${pName}s tile the plane on their own without gaps or overlaps?`;

    const correctAns = canTile
      ? `Yes — each interior angle is ${angle}°, which divides 360° evenly (360° ÷ ${angle}° = ${360 / angle}).`
      : `No — each interior angle is ${angle}°, which does not divide 360° evenly.`;

    const distractors = canTile
      ? [
          `No — only squares can tile a flat surface alone.`,
          `No — because ${angle}° is greater than 90°.`,
          `Yes — all regular polygons tile alone as long as sides are equal.`
        ]
      : [
          `Yes — any regular polygon can tile alone if placed in alternating rows.`,
          `Yes — because ${angle}° is an integer.`,
          `No — but only if the tiles are made of stone.`
        ];

    return finalize(
      {
        type: 'word_tiling',
        world,
        difficulty,
        format: 'mcq',
        questionText: text,
        context: ctx,
        visual: { kind: 'none' },
        correctAnswer: correctAns,
        hint1: `Calculate the interior angle of a regular ${pName}. Does it divide 360° evenly?`,
        hint2: `At every vertex where tiles meet, the sum of corner angles must equal exactly 360°.`,
        explanation: canTile
          ? `Each interior angle of a regular ${pName} is ${angle}°. Since 360° ÷ ${angle}° = ${360 / angle} (a whole number), they fit together perfectly.`
          : `Each interior angle of a regular ${pName} is ${angle}°. Since 360° ÷ ${angle}° is not an integer, they leave gaps or overlap.`,
        explanationSteps: [
          `Interior angle of regular ${pName} = ${angle}°`,
          `360° ÷ ${angle}° ${canTile ? `is ${360 / angle} (integer)` : 'is not an integer'}`,
        ],
        tags: ['tessellation'],
      },
      rng,
      distractors
    );
  }

  if (variant === 'meetingAtPoint') {
    const n = rng.pick([3, 4, 6]);
    const pName = polygonName(n);
    const angle = regularInterior(n);
    const count = 360 / angle;

    const text = `When identical regular ${pName}s tessellate a flat surface, exactly how many shapes meet at each shared corner vertex?`;
    const wrong = [count + 1, count - 1, count + 2, count * 2].filter((x) => x > 0 && x !== count);

    return finalize(
      {
        type: 'word_tiling',
        world,
        difficulty,
        format: 'mcq',
        questionText: text,
        context: ctx,
        visual: { kind: 'none' },
        correctAnswer: count,
        unit: 'shapes',
        hint1: `The angles meeting at a point must sum to 360°.`,
        hint2: `Each corner of a regular ${pName} is ${angle}°. Divide 360° by ${angle}°.`,
        explanation: `Each corner is ${angle}°. To make 360°, exactly 360° ÷ ${angle}° = ${count} ${pName}s must meet at each vertex.`,
        explanationSteps: [`Interior angle = ${angle}°`, `Count = 360° ÷ ${angle}° = ${count}`],
        tags: ['tessellation'],
      },
      rng,
      wrong.slice(0, 3)
    );
  }

  if (variant === 'twoShapeCombo') {
    const text = `Which combination of regular polygons will fit together around a point to form an exact 360° vertex with no gaps?`;
    const correctAns = `Two regular octagons (135° each) + one square (90°)`;
    const wrong = [
      `Three regular pentagons (108° each)`,
      `Two regular hexagons (120° each) + one square (90°)`,
      `Two regular pentagons (108° each) + two squares (90° each)`
    ];

    return finalize(
      {
        type: 'word_tiling',
        world,
        difficulty,
        format: 'mcq',
        questionText: text,
        context: ctx,
        visual: { kind: 'none' },
        correctAnswer: correctAns,
        hint1: `Sum up the corner angles in each option: they must add to exactly 360°.`,
        hint2: `Octagon = 135°, Square = 90°, Pentagon = 108°, Hexagon = 120°.`,
        explanation: `135° + 135° + 90° = 360°. This forms the famous semi-regular octagonal tiling!`,
        explanationSteps: [
          `Two octagons = 2 × 135° = 270°`,
          `One square = 90°`,
          `Total = 270° + 90° = 360°`,
        ],
        tags: ['tessellation'],
      },
      rng,
      wrong
    );
  }

  const pool = [5, 6, 8, 10];
  const n = rng.pick(pool);
  const intAngle = regularInterior(n);
  const diags = diagonalsTotal(n);

  const text = `A regular polygon has each interior angle measuring ${intAngle}°. How many diagonals can be drawn in total in this polygon?`;
  const wrong = [diags + 5, diags - 3, diags * 2, n * (n - 3)].filter((x) => x > 0 && x !== diags);

  return finalize(
    {
      type: 'word_tiling',
      world,
      difficulty,
      format: 'mcq',
      questionText: text,
      context: ctx,
      visual: { kind: 'none' },
      correctAnswer: diags,
      unit: 'diagonals',
      hint1: `First find n: exterior angle = 180° − ${intAngle}° = ${180 - intAngle}°. Then n = 360° ÷ ${180 - intAngle}°.`,
      hint2: `Once you have n = ${n}, use the total diagonals formula n(n − 3) ÷ 2.`,
      explanation: `Exterior = 180° − ${intAngle}° = ${180 - intAngle}°. Sides n = 360° ÷ ${180 - intAngle}° = ${n}. Total diagonals = ${n}(${n} − 3) ÷ 2 = ${diags}.`,
      explanationSteps: [
        `Exterior angle = 180° − ${intAngle}° = ${180 - intAngle}°`,
        `Number of sides n = 360° ÷ ${180 - intAngle}° = ${n}`,
        `Total diagonals = ${n} × ${n - 3} ÷ 2 = ${diags}`,
      ],
      tags: ['multi_step', 'diagonals'],
    },
    rng,
    wrong.slice(0, 3)
  );
}
