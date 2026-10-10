import { makeRng, deriveSeed, newSessionSeed } from './rng.js';
import { WORLDS } from '../data/worlds.js';
import { passesValidation } from './validate.js';

import { genNaming } from './g01_naming.js';
import { genAngleSum } from './g02_angleSum.js';
import { genMissingAngle } from './g03_missingAngle.js';
import { genRegularInterior } from './g04_regularInterior.js';
import { genRegularExterior } from './g05_regularExterior.js';
import { genNFromExterior } from './g06_nFromExterior.js';
import { genNFromInterior } from './g07_nFromInteriorOrSum.js';
import { genDiagonals } from './g08_diagonals.js';
import { genAlgebraicAngles } from './g09_algebraicAngles.js';
import { genConvexConcave } from './g10_convexConcave.js';
import { genTrueFalseReason } from './g11_trueFalseReason.js';
import { genWordTiling } from './g12_wordAndTiling.js';

export const GENERATORS = {
  naming: genNaming,
  angle_sum: genAngleSum,
  missing_angle: genMissingAngle,
  regular_interior: genRegularInterior,
  regular_exterior: genRegularExterior,
  n_from_exterior: genNFromExterior,
  n_from_interior: genNFromInterior,
  diagonals: genDiagonals,
  algebraic_angles: genAlgebraicAngles,
  convex_concave: genConvexConcave,
  true_false_reason: genTrueFalseReason,
  word_tiling: genWordTiling,
};

function expandMix(mix = { E: 5, M: 4, H: 1 }) {
  const res = [];
  for (let i = 0; i < (mix.E || 0); i++) res.push(1);
  for (let i = 0; i < (mix.M || 0); i++) res.push(2);
  for (let i = 0; i < (mix.H || 0); i++) res.push(3);
  return res;
}

function fillTypes(typePool, count, rng) {
  const types = [...typePool];
  while (types.length < count) {
    types.push(rng.pick(typePool));
  }
  return rng.shuffle(types.slice(0, count));
}

function makeSignature(candidate) {
  const ctxKey = candidate.context ? `${candidate.context.name}_${candidate.context.object}` : '';
  return `${candidate.type}|${candidate.correctAnswer}|${ctxKey}|${candidate.questionText?.slice(0, 35)}`;
}

export function buildSession(sessionSeed = newSessionSeed(), recentSignatures = new Set()) {
  const used = new Set();
  const all = [];

  WORLDS.forEach((world, wIdx) => {
    const wr = makeRng(deriveSeed(sessionSeed, wIdx, 99));
    const diffs = wr.shuffle(expandMix(world.mix));
    const types = fillTypes(world.typePool, 10, wr);

    for (let slot = 0; slot < 10; slot++) {
      let q = null;
      for (let attempt = 0; attempt < 60 && !q; attempt++) {
        const seed = deriveSeed(sessionSeed, wIdx, slot * 100 + attempt);
        const rng = makeRng(seed);
        // If an attempt takes more than 10 tries, cycle through available pool types
        const typeKey = attempt < 10 ? types[slot] : wr.pick(world.typePool);
        const genFn = GENERATORS[typeKey] || genNaming;
        const candidate = genFn({ rng, difficulty: diffs[slot] || 1, world: wIdx });
        if (!candidate) continue;

        candidate.signature = makeSignature(candidate);
        const blocked =
          used.has(candidate.signature) ||
          (attempt < 20 && recentSignatures.has(candidate.signature));
        if (blocked) continue;

        if (!passesValidation(candidate)) continue;
        q = { ...candidate, seed, slot, world: wIdx, id: `${candidate.type}-${seed}` };
      }

      if (!q) {
        // Fallback generator ensuring unique signature
        const fallbackSeed = deriveSeed(sessionSeed, wIdx, slot * 100 + 99);
        const candidate = genNaming({ rng: makeRng(fallbackSeed), difficulty: 1, world: wIdx });
        candidate.signature = `${makeSignature(candidate)}|fallback_${slot}`;
        q = { ...candidate, seed: fallbackSeed, slot, world: wIdx, id: `naming-${fallbackSeed}` };
      }

      used.add(q.signature);
      all.push(q);
    }
  });

  return all; // 100 questions (10 per world)
}
