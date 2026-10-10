import { speakify } from '../engine/speakify.js';
import { CAST, CONTEXT_OBJECTS } from '../data/namesAndPlaces.js';

export const N_RANGE = { 1: [3, 8], 2: [5, 12], 3: [6, 20] };

export function pickCast(rng) {
  const c = rng.pick(CAST);
  const object = rng.pick(CONTEXT_OBJECTS);
  return { ...c, object };
}

export function finalize(base, rng, distractors = []) {
  let options = base.options;
  if (!options) {
    const rawOptions = [base.correctAnswer, ...distractors];
    const seen = new Set();
    const uniqueList = [];
    for (const opt of rawOptions) {
      const key = String(opt);
      if (!seen.has(key)) {
        seen.add(key);
        uniqueList.push(opt);
      }
    }
    options = rng.shuffle(uniqueList).slice(0, 4);
    if (!options.some((o) => String(o) === String(base.correctAnswer))) {
      options[0] = base.correctAnswer;
      options = rng.shuffle(options);
    }
  }

  return {
    ...base,
    options,
    spokenText: speakify(base.questionText),
  };
}

export function uniqueNumbers(candidates, correct, count, rng) {
  const seen = new Set([String(correct)]);
  const out = [];

  for (const c of rng.shuffle(candidates)) {
    if (Number.isFinite(c) && c > 0 && !seen.has(String(c))) {
      seen.add(String(c));
      out.push(c);
      if (out.length === count) return out;
    }
  }

  let step = 1;
  while (out.length < count) {
    for (const c of [correct + step, correct - step]) {
      if (c > 0 && !seen.has(String(c)) && out.length < count) {
        seen.add(String(c));
        out.push(c);
      }
    }
    step++;
    if (step > 100) break;
  }

  return out;
}
