# Technical Requirements Document (TRD)

## Properties of Polygons — Angles, Sides & Diagonals | Grade 8 Math

### Intellia SG | Global Grade 8 Mathematics Curriculum

---

## 1. Technical Overview

This document specifies the architecture, component design, state management, geometry and math engines, the **random question-generation engine**, simulation logic, gamification, audio pipeline, and quality standards for **"PolyQuest — Properties of Polygons"**, an interactive lesson module for Grade 8.

The module is a **React 18 + Vite** single-page application. Its repository layout, tooling, phase structure and audio pipeline mirror the reference repository **<https://github.com/p1pachare-cloud/Grade5-Time-Intervals>** (folders `public/assets`, `scripts`, `src`, plus `index.html`, `package.json`, `postcss.config.js`, `tailwind.config.js`, `vite.config.js`). Visual design follows the reference product **<https://g8-quadrilateral.vercel.app/>** (see the UI parity checklist in the PRD, Section 11.1).

Target page (assumed, to be confirmed with Intellia):

```
https://intelliasg.com/courses/grade-8-math/lessons/properties-of-polygons/
```

Audio uses **ElevenLabs exclusively** (no browser speech-synthesis fallback), implementing `audio_generation_pipeline.md`, with one production hardening: dynamic requests go through a **server proxy** so the API key is never shipped to the browser (Section 9.6).

**What is different from the Grade 5 reference module:**

| Area | Grade 5 reference | This module |
|---|---|---|
| Practice questions | Fixed bank of 100 objects, shuffled | **Parametric generators** with a seeded RNG; every question is newly generated |
| Core visual | `ClockFace` / `TimelineBar` | `PolygonCanvas` (draggable-vertex SVG) |
| Math engine | Minute arithmetic (`timeMath.js`) | `polygonMath.js` + `geometry.js` |
| Audio | Mostly static | Static tier + cached dynamic tier for generated questions |
| Unlock gate | PRD: 6/10, code: 5/10 (inconsistent) | One constant, `WORLD_UNLOCK_THRESHOLD = 6` |

---

## 2. Technology Stack

| Layer | Technology | Rationale |
|---|---|---|
| UI framework | React 18 (JSX) | Matches reference repo |
| Build tool | Vite | Matches reference repo (`vite.config.js`) |
| Styling | Tailwind CSS + PostCSS + a small global CSS file | Matches reference repo (`tailwind.config.js`, `postcss.config.js`) |
| State | `useReducer` + `useState` + Context | Sufficient for a single-module lesson |
| Icons | `lucide-react` | Lightweight |
| Animation | CSS keyframes/transitions; `requestAnimationFrame` for the exterior-angle walk | No heavy animation library needed |
| Geometry rendering | Inline SVG in React | Crisp, scalable, accessible |
| Pointer input | Pointer Events (`pointerdown/move/up`) | One code path for mouse, touch and pen |
| Randomness | Seeded PRNG (`mulberry32`) + `crypto.getRandomValues` for the session seed | Reproducible bug reports, no `Math.random` in generators |
| Persistence | `localStorage` (try/catch wrapped) | No backend in v1.0 |
| Audio | ElevenLabs via static `.mp3` + serverless proxy; HTML5 `Audio` for playback | Per pipeline document |
| Serverless | Vercel Functions (`api/elevenlabs.js`) | Matches the Vercel hosting of the references |
| Testing | Vitest + React Testing Library + fast-check (property tests) + Playwright (e2e) | Generators need property-based testing |
| Linting | ESLint + Prettier | Standard |

---

## 3. Project Structure (mirrors the Grade 5 repo)

```
grade8-properties-of-polygons/
├── public/
│   └── assets/
│       ├── audio/                          # Pre-generated .mp3 (static tier)
│       │   ├── audio_mike_is_designing_a_brand_new_stop_sign_0.mp3
│       │   └── ... (one per static phrase)
│       └── images/
│           ├── polly/                      # mascot-idle|curious|happy|thinking|celebrating|encouraging .svg
│           ├── story/                      # story-1.webp … story-6.webp
│           ├── worlds/                     # world-1.webp … world-10.webp (landmark backdrops)
│           ├── characters/                 # john.svg, mike.svg, sarah.svg, …
│           └── world-map-bg.svg
├── src/
│   ├── main.jsx
│   ├── App.jsx                             # Root; reducer + context provider
│   ├── App.css                             # Global styles / tokens
│   ├── components/
│   │   ├── IntroScreen.jsx
│   │   ├── ProgressMap.jsx                 # 6-phase dot tracker (top bar)
│   │   ├── phases/
│   │   │   ├── WonderPhase.jsx
│   │   │   ├── StoryPhase.jsx
│   │   │   ├── SimulatePhase.jsx           # Station router + interaction gates
│   │   │   ├── PlayPhase.jsx               # IntelliPlay quiz engine
│   │   │   └── ReflectPhase.jsx
│   │   ├── simulations/
│   │   │   ├── StationShell.jsx            # LEARN → EXPLORE → CHECK-IN frame
│   │   │   ├── TriangleSlicer.jsx          # Station 1
│   │   │   ├── ExteriorAngleWalk.jsx       # Station 2
│   │   │   ├── DiagonalDetective.jsx       # Station 3
│   │   │   ├── RegularShapeBuilder.jsx     # Station 4
│   │   │   ├── ConvexConcaveSorter.jsx     # Station 5
│   │   │   └── TilingTable.jsx             # Station 6
│   │   ├── quiz/
│   │   │   ├── QuestionRenderer.jsx        # Dispatch by question.format
│   │   │   ├── McqQuestion.jsx
│   │   │   ├── NumericQuestion.jsx         # Number pad
│   │   │   ├── TrueFalseReasonQuestion.jsx
│   │   │   ├── TapVertexQuestion.jsx       # Reflex-angle picker
│   │   │   ├── HintOverlay.jsx
│   │   │   └── ExplanationPlayer.jsx       # Animated step-by-step reveal
│   │   ├── gamification/
│   │   │   ├── XPTracker.jsx
│   │   │   ├── StarRating.jsx
│   │   │   ├── BadgePanel.jsx
│   │   │   ├── StreakCounter.jsx
│   │   │   └── WorldMap.jsx
│   │   └── shared/
│   │       ├── PolygonCanvas.jsx           # Core SVG polygon component
│   │       ├── AngleArc.jsx
│   │       ├── FormulaPanel.jsx            # Live symbolic + numeric formulas
│   │       ├── Mascot.jsx                  # Polly
│   │       ├── NumberPad.jsx
│   │       ├── FeedbackOverlay.jsx
│   │       └── Captions.jsx                # On-screen narration text
│   ├── data/
│   │   ├── storyContent.js                 # Wonder + Story text, panels
│   │   ├── stationContent.js               # Learn cards, gates, instructions
│   │   ├── worlds.js                       # 10 world configs (theme, type pool, difficulty mix)
│   │   ├── namesAndPlaces.js               # Cast, cities, contexts
│   │   └── polygonNames.js                 # n → name
│   ├── generators/                         # Random question engine (Section 7)
│   │   ├── index.js                        # Registry + buildSession()
│   │   ├── rng.js
│   │   ├── distractors.js
│   │   ├── validate.js
│   │   ├── g01_naming.js
│   │   ├── g02_angleSum.js
│   │   ├── g03_missingAngle.js
│   │   ├── g04_regularInterior.js
│   │   ├── g05_regularExterior.js
│   │   ├── g06_nFromExterior.js
│   │   ├── g07_nFromInteriorOrSum.js
│   │   ├── g08_diagonals.js
│   │   ├── g09_algebraicAngles.js
│   │   ├── g10_convexConcave.js
│   │   ├── g11_trueFalseReason.js
│   │   └── g12_wordAndTiling.js
│   ├── hooks/
│   │   ├── useAudio.js
│   │   ├── useGameState.js
│   │   ├── useLocalStorage.js
│   │   ├── useDraggableVertices.js
│   │   └── usePrefersReducedMotion.js
│   └── utils/
│       ├── audioMap.js                     # AUTO-GENERATED
│       ├── audio.js                        # Engine: say/ask/cheer/…/narrate/stopNarration
│       ├── narration.js                    # Phase scripts (static) + dynamic helpers
│       ├── speakify.js                     # Numbers/symbols → spoken words
│       ├── polygonMath.js                  # Formulas (Section 5)
│       ├── geometry.js                     # Vertex-level geometry (Section 6)
│       ├── scoring.js
│       ├── badgeEngine.js
│       └── intelliaBridge.js               # postMessage to parent page (Section 14)
├── scripts/
│   ├── generate_audio.js
│   ├── clean_audio.js
│   └── check_audio_parity.js               # Diffs narration.js vs generate_audio.js
├── api/
│   └── elevenlabs.js                       # Serverless proxy + cache
├── tests/
│   ├── polygonMath.test.js
│   ├── geometry.test.js
│   ├── generators.property.test.js
│   ├── speakify.test.js
│   └── e2e/                                # Playwright
├── index.html
├── package.json
├── postcss.config.js
├── tailwind.config.js
├── vite.config.js
└── .gitignore                              # includes .env.local
```

---

## 4. Application State Architecture

### 4.1 Global State (`App.jsx` — `useReducer`)

```js
export const WORLD_COUNT = 10;
export const QUESTIONS_PER_WORLD = 10;
export const WORLD_UNLOCK_THRESHOLD = 6;      // single source of truth (1-star minimum)

const initialState = {
  // Navigation
  phase: 'intro',                 // 'intro'|'wonder'|'story'|'simulate'|'play'|'reflect'|'results'
  storyPanel: 0,                   // 0–5
  currentStation: 0,               // 0–5
  stationStep: 'learn',            // 'learn' | 'explore' | 'checkin'
  stationsComplete: Array(6).fill(false),
  stationGateProgress: {},         // { [stationId]: { interactions: number, met: boolean } }
  stationChecksPerfect: Array(6).fill(true),   // for "Sharp Eye"

  // Play
  sessionSeed: null,               // uint32, created at session start
  questionSet: [],                 // 100 generated Question objects (grouped by world)
  currentQuestion: 0,              // 0–99
  currentWorld: 0,                 // 0–9
  worldScores: Array(WORLD_COUNT).fill(null),
  hintsUsed: 0,
  attemptCount: 0,                 // max 3 per question
  answered: {},                    // { [questionId]: { correct, attempts } }
  diagonalCorrect: 0,
  convexConcaveCorrect: 0,

  // Gamification
  xp: 0,
  totalStars: 0,
  streak: 0,
  maxStreak: 0,
  badges: [],

  // Session / settings
  phaseComplete: { wonder: false, story: false, simulate: false, play: false, reflect: false },
  audioEnabled: true,
  autoReadQuestions: true,
  reducedMotion: false,
  sessionId: crypto.randomUUID(),
};
```

### 4.2 Action Types

```js
export const ACTIONS = {
  SET_PHASE: 'SET_PHASE',
  NEXT_STORY_PANEL: 'NEXT_STORY_PANEL',
  SET_STATION: 'SET_STATION',
  SET_STATION_STEP: 'SET_STATION_STEP',
  RECORD_GATE_INTERACTION: 'RECORD_GATE_INTERACTION',
  COMPLETE_STATION: 'COMPLETE_STATION',
  START_PLAY_SESSION: 'START_PLAY_SESSION',     // builds 100 questions from a new seed
  ANSWER_CORRECT: 'ANSWER_CORRECT',
  ANSWER_INCORRECT: 'ANSWER_INCORRECT',
  USE_HINT: 'USE_HINT',
  NEXT_QUESTION: 'NEXT_QUESTION',
  COMPLETE_WORLD: 'COMPLETE_WORLD',
  UNLOCK_BADGE: 'UNLOCK_BADGE',
  COMPLETE_PHASE: 'COMPLETE_PHASE',
  TOGGLE_AUDIO: 'TOGGLE_AUDIO',
  TOGGLE_AUTOREAD: 'TOGGLE_AUTOREAD',
  RESTORE_SESSION: 'RESTORE_SESSION',
  RESET_SESSION: 'RESET_SESSION',
};
```

### 4.3 Key Reducer Logic

```js
case ACTIONS.START_PLAY_SESSION: {
  const seed = action.payload?.seed ?? newSessionSeed();
  const questionSet = buildSession(seed, loadRecentSignatures());   // Section 7.6
  return { ...state, sessionSeed: seed, questionSet, currentQuestion: 0, currentWorld: 0,
           worldScores: Array(WORLD_COUNT).fill(null), answered: {} };
}

case ACTIONS.ANSWER_CORRECT: {
  const q = state.questionSet[state.currentQuestion];
  const xpEarned = calcXP(state.attemptCount + 1, state.hintsUsed, state.streak);
  const newStreak = state.streak + 1;
  const world = q.world;
  const scores = [...state.worldScores];
  scores[world] = (scores[world] ?? 0) + 1;

  return {
    ...state,
    xp: state.xp + xpEarned,
    streak: newStreak,
    maxStreak: Math.max(state.maxStreak, newStreak),
    worldScores: scores,
    totalStars: calcTotalStars(scores),
    diagonalCorrect: state.diagonalCorrect + (q.type === 'diagonals' ? 1 : 0),
    convexConcaveCorrect: state.convexConcaveCorrect + (q.type === 'convex_concave' ? 1 : 0),
    answered: { ...state.answered, [q.id]: { correct: true, attempts: state.attemptCount + 1 } },
    hintsUsed: 0,
    attemptCount: 0,
  };
}

case ACTIONS.ANSWER_INCORRECT:
  return { ...state, streak: 0, attemptCount: state.attemptCount + 1 };
// On the 3rd wrong attempt the UI reveals the explanation; the question counts as
// "answered, not correct" and the learner continues. No negative scoring.
```

> A world score of `null` means "not started". When a world finishes with `score = 0`, store `0` (not `null`) so the unlock logic can distinguish the two.

---

## 5. Polygon Math Engine (`utils/polygonMath.js`)

Pure functions only (no DOM, no randomness). Everything the generators and simulations rely on lives here, and it is the **single source of truth** for formulas.

```js
// ---- Core formulas -----------------------------------------------------
export const triangleCount        = (n) => n - 2;                 // from one vertex
export const interiorSum          = (n) => (n - 2) * 180;
export const exteriorSum          = ()  => 360;                   // any convex polygon, one exterior angle per vertex
export const regularInterior      = (n) => interiorSum(n) / n;    // may be fractional (e.g. heptagon)
export const regularExterior      = (n) => 360 / n;
export const diagonalsFromVertex  = (n) => n - 3;
export const diagonalsTotal       = (n) => (n * (n - 3)) / 2;

// ---- Inverse formulas (return null when no valid integer polygon exists) ----
export const nFromInteriorSum = (sum) =>
  Number.isInteger(sum / 180) && sum / 180 + 2 >= 3 ? sum / 180 + 2 : null;

export const nFromExterior = (ext) => {
  const n = 360 / ext;
  return Number.isInteger(n) && n >= 3 ? n : null;
};

export const nFromRegularInterior = (interior) => {
  if (interior <= 0 || interior >= 180) return null;
  return nFromExterior(180 - interior);
};

// n(n-3)/2 = d  ->  n^2 - 3n - 2d = 0  ->  n = (3 + sqrt(9 + 8d)) / 2
export const nFromDiagonals = (d) => {
  const disc = 9 + 8 * d;
  const root = Math.sqrt(disc);
  if (!Number.isInteger(root)) return null;
  const n = (3 + root) / 2;
  return Number.isInteger(n) && n >= 3 ? n : null;
};

// ---- Tessellation --------------------------------------------------------
// A regular n-gon tiles the plane by itself iff its interior angle divides 360,
// i.e. 360 / ((n-2)*180/n) = 2n/(n-2) is an integer. Integer test avoids float error.
export const regularTessellates = (n) => (2 * n) % (n - 2) === 0;     // true for n = 3, 4, 6

// Count of regular n-gons that meet at a point (null if they do not tile alone)
export const polygonsAtPoint = (n) => (regularTessellates(n) ? (2 * n) / (n - 2) : null);

// Do these regular polygons (by side count) exactly fill the angle around a point?
// Use rational arithmetic: interior(n) = 180*(n-2)/n. Sum compared with 360 via common denominator.
export const fillsPoint = (sides) => {
  // sum of 180*(n-2)/n  ==  360  <=>  sum of (n-2)/n  ==  2
  const num = sides.reduce((acc, n) => acc + (n - 2) / n, 0);
  return Math.abs(num - 2) < 1e-9;
};

// ---- Names -----------------------------------------------------------------
export const POLYGON_NAMES = {
  3: 'triangle', 4: 'quadrilateral', 5: 'pentagon', 6: 'hexagon', 7: 'heptagon',
  8: 'octagon', 9: 'nonagon', 10: 'decagon', 11: 'hendecagon', 12: 'dodecagon',
};
export const polygonName = (n) => POLYGON_NAMES[n] ?? `${n}-sided polygon`;

// Regular polygons whose interior angle is a whole number of degrees
// (n must divide 360).
export const INTEGER_ANGLE_N = [3, 4, 5, 6, 8, 9, 10, 12, 15, 18, 20, 24, 30, 36];
```

**Notes**
- `fillsPoint` uses a tolerance because it sums floats; the generator tests additionally cross-check with exact integer arithmetic on a few known tilings (3.3.3.3.3.3, 4.4.4.4, 6.6.6, 4.8.8, 3.12.12).
- All user-facing angles are rounded to **2 decimal places** only when not integer (e.g. heptagon ≈ 128.57°).

---

## 6. Geometry Engine (`utils/geometry.js`)

Used by `PolygonCanvas`, Station 5 (convex/concave), generator G10, and the property tests.

### 6.1 Vertex-Level Geometry

```js
// pts: [{x, y}, …] in order around the polygon (simple polygon assumed)

export const signedArea = (pts) =>
  pts.reduce((s, p, i) => {
    const q = pts[(i + 1) % pts.length];
    return s + (p.x * q.y - q.x * p.y);
  }, 0) / 2;

// Interior angle at every vertex, in degrees (0–360). Handles reflex angles.
export function interiorAngles(pts) {
  const n = pts.length;
  const ccw = signedArea(pts) > 0;
  return pts.map((p, i) => {
    const a = pts[(i - 1 + n) % n];
    const b = pts[(i + 1) % n];
    const v1 = { x: a.x - p.x, y: a.y - p.y };
    const v2 = { x: b.x - p.x, y: b.y - p.y };
    const cross = v1.x * v2.y - v1.y * v2.x;
    const dot = v1.x * v2.x + v1.y * v2.y;
    const unsigned = (Math.atan2(Math.abs(cross), dot) * 180) / Math.PI;   // 0–180
    // Turn direction of the path a -> p -> b tells convex from reflex
    const turn = (p.x - a.x) * (b.y - p.y) - (p.y - a.y) * (b.x - p.x);
    const convex = ccw ? turn > 0 : turn < 0;
    return convex ? unsigned : 360 - unsigned;
  });
}

// Exterior angle (turning angle) at each vertex: 180 - interior. Reflex vertices give negative values.
export const exteriorAngles = (pts) => interiorAngles(pts).map((a) => 180 - a);

export const isConvex = (pts, eps = 1e-6) =>
  interiorAngles(pts).every((a) => a <= 180 + eps) ;

export const reflexVertexIndices = (pts, eps = 1e-6) =>
  interiorAngles(pts).map((a, i) => (a > 180 + eps ? i : -1)).filter((i) => i >= 0);

// Proper segment intersection (used to reject self-intersecting shapes while dragging)
const orient = (a, b, c) => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
const segmentsCross = (p1, p2, p3, p4) => {
  const d1 = orient(p3, p4, p1), d2 = orient(p3, p4, p2);
  const d3 = orient(p1, p2, p3), d4 = orient(p1, p2, p4);
  return d1 * d2 < 0 && d3 * d4 < 0;
};

export function isSimple(pts) {
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      // skip adjacent edges
      if (j === i || (j + 1) % n === i || (i + 1) % n === j) continue;
      if (segmentsCross(pts[i], pts[(i + 1) % n], pts[j], pts[(j + 1) % n])) return false;
    }
  }
  return true;
}
```

### 6.2 Shape Construction

```js
// Regular n-gon centred at (cx, cy) with circumradius r, first vertex at the top
export const regularPolygon = (n, cx = 0, cy = 0, r = 100) =>
  Array.from({ length: n }, (_, k) => {
    const t = -Math.PI / 2 + (2 * Math.PI * k) / n;
    return { x: cx + r * Math.cos(t), y: cy + r * Math.sin(t) };
  });

// Jittered convex polygon (for G10 "convex" and for station shapes)
export function randomConvexPolygon(rng, n, r = 100, jitter = 0.18) {
  const base = regularPolygon(n, 0, 0, r);
  return base.map((p) => {
    const k = 1 + (rng.next() * 2 - 1) * jitter;                 // radial jitter only keeps it convex
    return { x: p.x * k, y: p.y * k };
  });
}

// Concave polygon: pull one vertex toward the centre until it lies inside the
// chord of its neighbours. Verified with interiorAngles()/isSimple() before use.
export function randomConcavePolygon(rng, n, r = 100) {
  for (let attempt = 0; attempt < 30; attempt++) {
    const pts = randomConvexPolygon(rng, n, r, 0.1);
    const i = rng.int(0, n - 1);
    const k = 0.25 + rng.next() * 0.35;                          // 25–60% of original radius
    pts[i] = { x: pts[i].x * k, y: pts[i].y * k };
    if (isSimple(pts) && reflexVertexIndices(pts).length === 1) return { pts, reflex: reflexVertexIndices(pts)[0] };
  }
  throw new Error('Could not build a concave polygon');          // caught by the generator -> retry
}
```

### 6.3 Invariants (checked by property tests)

For every simple polygon with *n* vertices:
- `Σ interiorAngles(pts) ≈ (n − 2) × 180` (tolerance 1e-6) — **also for concave polygons**
- `Σ exteriorAngles(pts) ≈ 360` using signed exterior angles
- `isConvex(pts)` ⇔ `reflexVertexIndices(pts).length === 0`

---

## 7. Random Question-Generation Engine

### 7.1 Design Goals

1. **Every question is random** — numbers, names, cities, templates, option order.
2. **Valid by construction** — generators only produce geometrically possible values.
3. **Verified** — each question's `correctAnswer` is re-derived by an independent solver in tests (and optionally at runtime in dev mode).
4. **Reproducible** — a session seed regenerates the exact 100 questions; a question seed regenerates a single one (for bug reports).
5. **Misconception-aware distractors.**

### 7.2 Seeded RNG (`generators/rng.js`)

```js
export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function makeRng(seed) {
  const next = mulberry32(seed);
  const rng = {
    next,
    int: (lo, hi) => lo + Math.floor(next() * (hi - lo + 1)),          // inclusive
    pick: (arr) => arr[Math.floor(next() * arr.length)],
    chance: (p) => next() < p,
    shuffle: (arr) => {                                                 // Fisher–Yates
      const a = [...arr];
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(next() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    },
    step: (lo, hi, step) => lo + step * rng.int(0, Math.floor((hi - lo) / step)),
  };
  return rng;
}

export const newSessionSeed = () => crypto.getRandomValues(new Uint32Array(1))[0];

// Derive an independent seed for each question so changing one generator never shifts the others
export const deriveSeed = (sessionSeed, world, slot) => {
  let h = (sessionSeed ^ Math.imul(world + 1, 0x9e3779b1) ^ Math.imul(slot + 1, 0x85ebca6b)) >>> 0;
  h = Math.imul(h ^ (h >>> 16), 0x7feb352d);
  h = Math.imul(h ^ (h >>> 15), 0x846ca68b);
  return (h ^ (h >>> 16)) >>> 0;
};
```

### 7.3 Question Schema

```ts
interface Question {
  id: string;                         // `${type}-${seed}`
  seed: number;                       // reproduces this one question
  signature: string;                  // dedupe key, e.g. "regular_interior|n=10"
  type: QuestionType;
  world: number;                      // 0–9
  slot: number;                       // 0–9 within the world
  difficulty: 1 | 2 | 3;

  format: 'mcq' | 'numeric' | 'true_false_reason' | 'tap_vertex';
  questionText: string;               // shown on screen (source of truth for audio)
  spokenText: string;                 // speakify(questionText)
  context?: { name: string; city: string; country: string; object: string };

  visual:
    | { kind: 'none' }
    | { kind: 'polygon'; pts?: Point[]; n?: number; labels?: Record<number, string>; notToScale?: boolean }
    | { kind: 'diagonals'; n: number }
    | { kind: 'tiling'; sides: number[] }
    | { kind: 'convexity'; pts: Point[] };

  options?: (string | number)[];      // MCQ: 4 unique values, includes correctAnswer
  correctAnswer: string | number;     // numeric answers stored as numbers
  unit?: '°' | 'sides' | 'diagonals' | 'triangles' | '';
  tolerance?: number;                 // for numeric entry; default 0.01

  hint1: string;                      // after attempt 1
  hint2: string;                      // after attempt 2
  explanation: string;                // after attempt 3 or on correct (read aloud)
  explanationSteps: string[];         // for ExplanationPlayer

  tags: string[];                     // 'diagonals', 'convex_concave', 'algebra', 'tessellation' (badge logic)
}

type QuestionType =
  | 'naming' | 'angle_sum' | 'missing_angle' | 'regular_interior' | 'regular_exterior'
  | 'n_from_exterior' | 'n_from_interior' | 'diagonals' | 'algebraic_angles'
  | 'convex_concave' | 'true_false_reason' | 'word_tiling';
```

### 7.4 Generator Contract and Registry

```js
// Every generator exports: ({ rng, difficulty, world }) => Question | null
// Returning null means "this attempt was invalid, try again with the next RNG state".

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
```

Mapping between the PRD ids and code ids: G1 `naming`, G2 `angle_sum`, G3 `missing_angle`, G4 `regular_interior`, G5 `regular_exterior`, G6 `n_from_exterior`, G7 `n_from_interior`, G8 `diagonals`, G9 `algebraic_angles`, G10 `convex_concave`, G11 `true_false_reason`, G12 `word_tiling`.

### 7.5 Reference Generators

**Shared helpers**

```js
import { interiorSum, polygonName, regularInterior, INTEGER_ANGLE_N } from '../utils/polygonMath';
import { speakify } from '../utils/speakify';
import { CAST, CONTEXT_OBJECTS } from '../data/namesAndPlaces';

const N_RANGE = { 1: [3, 8], 2: [5, 12], 3: [6, 20] };

export function pickCast(rng) {
  const c = rng.pick(CAST);                         // { name, city, country }
  const object = rng.pick(CONTEXT_OBJECTS);         // 'stop sign', 'garden bed', 'tile', …
  return { ...c, object };
}

export function finalize(base, rng, distractors) {
  const options = rng.shuffle([base.correctAnswer, ...distractors]);
  return { ...base, options, spokenText: speakify(base.questionText) };
}
```

**G3 — Missing interior angle**

```js
export function genMissingAngle({ rng, difficulty, world }) {
  const [lo, hi] = N_RANGE[difficulty];
  const n = rng.int(Math.max(4, lo), Math.min(hi, 10));
  const S = interiorSum(n);

  // n−1 given angles (multiples of 5 in [60,170]); the unknown must also land in [40,170] and be a multiple of 5
  for (let tries = 0; tries < 60; tries++) {
    const given = Array.from({ length: n - 1 }, () => rng.step(60, 170, 5));
    const missing = S - given.reduce((a, b) => a + b, 0);
    if (missing < 40 || missing > 170 || missing % 5 !== 0) continue;

    const ctx = pickCast(rng);
    const text =
      `${ctx.name} in ${ctx.city} is drawing a ${polygonName(n)}. ` +
      `${n - 1} of its angles are ${given.map((g) => g + '°').join(', ')}. ` +
      `What is the size of the last angle?`;

    const wrong = new Set([
      (n - 1) * 180 - given.reduce((a, b) => a + b, 0),         // used (n−1)×180
      n * 180 - given.reduce((a, b) => a + b, 0),               // used n×180
      360 - missing,                                            // "reflex" confusion
      missing + 10, missing - 10, missing + 5,
    ]);
    wrong.delete(missing);
    const options = [...wrong].filter((x) => x > 0 && x < 360);
    if (options.length < 3) continue;

    return finalize({
      type: 'missing_angle', world, difficulty, format: 'mcq',
      questionText: text,
      context: ctx,
      visual: { kind: 'polygon', n, labels: Object.fromEntries(given.map((g, i) => [i, `${g}°`])), notToScale: true },
      correctAnswer: missing, unit: '°',
      hint1: `How many triangles can a ${polygonName(n)} be split into? Multiply by 180°.`,
      hint2: `The angles of a ${polygonName(n)} add up to (${n} − 2) × 180° = ${S}°. Add the given angles and subtract.`,
      explanation: `(${n} − 2) × 180° = ${S}°. The given angles add up to ${S - missing}°, so the last angle is ${S}° − ${S - missing}° = ${missing}°.`,
      explanationSteps: [
        `Angle sum = (${n} − 2) × 180° = ${S}°`,
        `Given angles total ${S - missing}°`,
        `Missing angle = ${S}° − ${S - missing}° = ${missing}°`,
      ],
      tags: ['angle_sum'],
    }, rng, rng.shuffle(options).slice(0, 3));
  }
  return null;
}
```

**G6 — Find *n* from an exterior angle**

```js
export function genNFromExterior({ rng, difficulty, world }) {
  const pool = difficulty === 1 ? [3, 4, 5, 6, 8, 9, 10, 12]
             : difficulty === 2 ? [10, 12, 15, 18, 20, 24]
             : [15, 18, 20, 24, 30, 36];
  const n = rng.pick(pool);
  const ext = 360 / n;                               // integer for every n in the pools
  const ctx = pickCast(rng);
  const asInterior = rng.chance(difficulty === 1 ? 0 : 0.4);

  const given = asInterior ? 180 - ext : ext;
  const text = asInterior
    ? `Each interior angle of ${ctx.name}'s regular ${ctx.object} is ${given}°. How many sides does it have?`
    : `Each exterior angle of ${ctx.name}'s regular ${ctx.object} is ${given}°. How many sides does it have?`;

  const wrong = [
    Math.round(180 / ext),                           // used 180 instead of 360
    n + 1, n - 1, n * 2,
    Math.round(360 / (asInterior ? given : 180 - given)),   // swapped interior/exterior
  ];
  return finalize({
    type: 'n_from_exterior', world, difficulty, format: 'mcq',
    questionText: text, context: ctx,
    visual: { kind: 'none' },
    correctAnswer: n, unit: 'sides',
    hint1: asInterior ? 'First find the exterior angle: interior + exterior = 180°.' : 'The exterior angles of any polygon add up to 360°.',
    hint2: `All ${'exterior'} angles are equal in a regular polygon, so n = 360° ÷ ${ext}°.`,
    explanation: asInterior
      ? `Exterior angle = 180° − ${given}° = ${ext}°. Then n = 360° ÷ ${ext}° = ${n}.`
      : `n = 360° ÷ ${ext}° = ${n}.`,
    explanationSteps: asInterior
      ? [`Exterior = 180° − ${given}° = ${ext}°`, `n = 360° ÷ ${ext}° = ${n}`]
      : [`n = 360° ÷ ${ext}° = ${n}`],
    tags: ['exterior'],
  }, rng, uniqueNumbers(wrong, n, 3, rng));
}
```

**G8 — Diagonals (three variants, including the reverse)**

```js
export function genDiagonals({ rng, difficulty, world }) {
  const variant = difficulty === 1 ? 'fromVertex'
                : difficulty === 2 ? rng.pick(['fromVertex', 'total'])
                : rng.pick(['total', 'reverse']);
  const [lo, hi] = N_RANGE[difficulty];
  const n = rng.int(Math.max(5, lo), hi);
  const ctx = pickCast(rng);

  if (variant === 'fromVertex') {
    const ans = n - 3;
    return finalize(buildDiag(`How many diagonals can be drawn from one vertex of a ${polygonName(n)}?`, ans,
      [n - 2, n - 1, n, n - 4, 2 * (n - 3)], `From one vertex you cannot reach itself or its 2 neighbours: ${n} − 3 = ${ans}.`), rng);
  }
  if (variant === 'total') {
    const ans = (n * (n - 3)) / 2;
    return finalize(buildDiag(`${ctx.name} draws every diagonal in a ${polygonName(n)}. How many diagonals are there altogether?`, ans,
      [n * (n - 3), n - 3, (n * (n - 1)) / 2, (n * (n - 3)) / 2 + n], `n(n − 3) ÷ 2 = ${n} × ${n - 3} ÷ 2 = ${ans}. Divide by 2 because each diagonal joins two vertices.`), rng);
  }
  // reverse: given the diagonal count, find n  (only values that give an integer n are produced)
  const d = (n * (n - 3)) / 2;
  return finalize(buildDiag(`A polygon has ${d} diagonals. How many sides does it have?`, n,
    [n - 1, n + 1, Math.round(d / 2), n + 2, n - 2], `n(n − 3) ÷ 2 = ${d} → n(n − 3) = ${2 * d}. Try n = ${n}: ${n} × ${n - 3} = ${2 * d}. ✔`, 'sides'), rng);

  function buildDiag(text, ans, wrong, expl, unit = 'diagonals') {
    return {
      type: 'diagonals', world, difficulty, format: 'mcq', questionText: text, context: ctx,
      visual: { kind: 'diagonals', n }, correctAnswer: ans, unit,
      hint1: 'A diagonal joins two corners that are not next to each other.',
      hint2: 'Each vertex has (n − 3) diagonals. Each diagonal is counted from both ends.',
      explanation: expl, explanationSteps: [expl],
      tags: ['diagonals'], _wrong: wrong,
    };
  }
}
// finalize() for diagonals reads base._wrong, removes it, and uses uniqueNumbers() for the 3 distractors.
```

**G9 — Algebraic angles (solves backwards from a chosen *x* so the answer is always an integer)**

```js
export function genAlgebraicAngles({ rng, difficulty, world }) {
  const n = difficulty === 2 ? rng.int(4, 5) : rng.int(5, 6);
  const S = interiorSum(n);

  for (let tries = 0; tries < 200; tries++) {
    const x = rng.int(10, 45);
    const coeffs = Array.from({ length: n }, () => rng.int(1, 3));
    const sumCoeff = coeffs.reduce((a, b) => a + b, 0);
    let remaining = S - sumCoeff * x;                       // total of the constants
    if (remaining < -40 * n || remaining > 90 * n) continue;

    // Split `remaining` into n constants (multiples of 10) so every angle lands in (30, 170)
    const consts = coeffs.map(() => 0);
    let left = remaining;
    for (let i = 0; i < n - 1; i++) {
      const c = rng.step(-20, 60, 10);
      consts[i] = c; left -= c;
    }
    consts[n - 1] = left;
    if (left % 10 !== 0) continue;

    const angles = coeffs.map((a, i) => a * x + consts[i]);
    if (angles.some((v) => v < 30 || v > 170)) continue;

    const expr = (a, c) => `${a === 1 ? '' : a}x${c === 0 ? '' : c > 0 ? ` + ${c}` : ` − ${-c}`}`;
    const exprs = coeffs.map((a, i) => expr(a, consts[i]));
    const text =
      `The angles of a ${polygonName(n)} are ${exprs.join(', ')} (all in degrees). Find the value of x.`;

    const wrongX = [x + 5, x - 5, x + 10, Math.round((S - remaining + n * 180 - S) / sumCoeff) || x + 2];
    return finalize({
      type: 'algebraic_angles', world, difficulty, format: difficulty === 3 ? 'numeric' : 'mcq',
      questionText: text, visual: { kind: 'polygon', n, notToScale: true },
      correctAnswer: x, unit: '',
      hint1: `Angle sum of a ${polygonName(n)} = (${n} − 2) × 180° = ${S}°. Add all the expressions.`,
      hint2: `Collect the x terms and the numbers: ${sumCoeff}x + ${remaining} = ${S}.`,
      explanation: `${sumCoeff}x + ${remaining} = ${S} → ${sumCoeff}x = ${S - remaining} → x = ${x}.`,
      explanationSteps: [
        `Sum of angles = ${S}°`,
        `${sumCoeff}x + ${remaining} = ${S}`,
        `${sumCoeff}x = ${S - remaining}`,
        `x = ${x}`,
      ],
      tags: ['algebra', 'angle_sum'],
    }, rng, uniqueNumbers(wrongX, x, 3, rng));
  }
  return null;
}
```

**G10 — Convex / concave and reflex vertex**

```js
export function genConvexConcave({ rng, difficulty, world }) {
  const n = rng.int(5, difficulty === 3 ? 9 : 7);
  const concave = rng.chance(0.5);
  let pts, reflex = -1;
  try {
    if (concave) ({ pts, reflex } = randomConcavePolygon(rng, n));
    else pts = randomConvexPolygon(rng, n);
  } catch { return null; }

  const askVertex = concave && difficulty >= 2;           // "Which vertex is reflex?" -> tap_vertex
  const labels = 'ABCDEFGHIJ'.slice(0, n).split('');
  return finalize({
    type: 'convex_concave', world, difficulty,
    format: askVertex ? 'tap_vertex' : 'mcq',
    questionText: askVertex
      ? 'This polygon is concave. Tap the vertex that has a reflex angle (more than 180°).'
      : 'Is this polygon convex or concave?',
    visual: { kind: 'convexity', pts }, 
    correctAnswer: askVertex ? labels[reflex] : concave ? 'Concave' : 'Convex',
    options: askVertex ? labels : ['Convex', 'Concave', 'Regular', 'Cannot tell'],
    hint1: 'In a convex polygon every angle is less than 180°.',
    hint2: 'Look for a corner that points inward — that angle is more than 180°.',
    explanation: concave
      ? `One interior angle is larger than 180°, so the polygon is concave.`
      : `Every interior angle is smaller than 180°, so the polygon is convex.`,
    explanationSteps: [concave ? 'One angle is a reflex angle' : 'All angles are less than 180°'],
    tags: ['convex_concave'],
  }, rng, []);                                            // options already provided
}
```

**Remaining generators (spec)**

| Generator | Construction | Distractors |
|---|---|---|
| `naming` | n from 3–12 (by difficulty); variants: name from n, n from name, count vertices/sides, "regular or irregular?" from a shown shape | Adjacent names (hexagon/heptagon/octagon), off-by-one *n* |
| `angle_sum` | n from range; variants: sum from *n*, triangles count, "sum of a quadrilateral" link to QuadQuest | `n × 180`, `(n − 1) × 180`, `(n − 2) × 360` |
| `regular_interior` | n ∈ `INTEGER_ANGLE_N` (easy/medium), any n 3–20 allowing 2-dp (hard, numeric entry, tolerance 0.01) | `180 ÷ n`, `360 ÷ n`, `(n − 2) × 180` (the sum), `180 − correct` |
| `regular_exterior` | n ∈ `INTEGER_ANGLE_N`; also "exterior given interior" | `180 ÷ n`, interior angle, `360 ÷ (n − 2)` |
| `n_from_interior` | variants: from angle sum (`nFromInteriorSum`); from regular interior angle (`nFromRegularInterior`). Only integer-*n* values produced | `sum ÷ 180` (forgetting + 2), `sum ÷ 360`, neighbours |
| `true_false_reason` | Picks from a curated statement bank with parameterised numbers (e.g. "A polygon with all sides equal is always regular" → False, rhombus counter-example; "The exterior angles of a pentagon add up to 540°" → False, 360°; "Concave polygons have the same angle-sum rule" → True). Then asks for the matching reason (3 reasons, 1 correct) | Plausible but wrong reasons |
| `word_tiling` | Variants: (a) can regular *n*-gons tile alone? uses `regularTessellates`; (b) how many meet at a point? `polygonsAtPoint`; (c) does this combo fill a point? `fillsPoint` with known combos (4.8.8, 3.12.12, 3.3.3.3.3.3, 5.5.5 → gap); (d) multi-step: interior angle → *n* → diagonals | "Yes/No" with wrong reason, off-by-one counts, wrong sums (e.g. 108 × 3 = 324) |

**Distractor helper**

```js
// Produce `count` unique, positive, distinct-from-correct numeric distractors.
// Falls back to ±small offsets when misconception values collide.
export function uniqueNumbers(candidates, correct, count, rng) {
  const seen = new Set([correct]);
  const out = [];
  for (const c of rng.shuffle(candidates)) {
    if (Number.isFinite(c) && c > 0 && !seen.has(c)) { seen.add(c); out.push(c); }
    if (out.length === count) return out;
  }
  let step = 1;
  while (out.length < count) {
    for (const c of [correct + step, correct - step]) {
      if (c > 0 && !seen.has(c) && out.length < count) { seen.add(c); out.push(c); }
    }
    step++;
  }
  return out;
}
```

### 7.6 Session Builder (`generators/index.js`)

```js
import { WORLDS } from '../data/worlds';

export function buildSession(sessionSeed, recentSignatures = new Set()) {
  const used = new Set();
  const all = [];

  WORLDS.forEach((world, wIdx) => {
    const wr = makeRng(deriveSeed(sessionSeed, wIdx, 99));
    // 10 slots: difficulty list from world.mix (e.g. {E:5,M:4,H:1}) shuffled; types cycled from the pool
    const diffs = wr.shuffle(expandMix(world.mix));
    const types = fillTypes(world.typePool, 10, wr);          // every type in the pool appears at least once

    for (let slot = 0; slot < 10; slot++) {
      let q = null;
      for (let attempt = 0; attempt < 40 && !q; attempt++) {
        const seed = deriveSeed(sessionSeed, wIdx, slot * 100 + attempt);
        const rng = makeRng(seed);
        const candidate = GENERATORS[types[slot]]({ rng, difficulty: diffs[slot], world: wIdx });
        if (!candidate) continue;
        candidate.signature = makeSignature(candidate);
        const blocked = used.has(candidate.signature) ||
                        (attempt < 30 && recentSignatures.has(candidate.signature));   // soft: prefer unseen across sessions
        if (blocked) continue;
        if (!passesValidation(candidate)) continue;
        q = { ...candidate, seed, slot, id: `${candidate.type}-${seed}` };
      }
      if (!q) throw new Error(`Generator exhausted: world ${wIdx} slot ${slot}`);
      used.add(q.signature);
      all.push(q);
    }
  });
  return all;                                               // 100 questions, grouped by world
}
```

- Within a world the slot order is random (difficulty and type shuffled); across worlds the progression is fixed.
- `recentSignatures` is the last 200 signatures from `localStorage` (Section 10.2); the "soft" rule means the engine never fails just because a learner has seen a question before.
- `makeSignature` = `type + '|' + key parameters` (e.g. `missing_angle|n=6|110,125,130,115,120`).

### 7.7 Validation (`generators/validate.js`)

```js
export function passesValidation(q) {
  // 1. options: exactly 4 unique values, correct present exactly once (MCQ)
  if (q.format === 'mcq') {
    const set = new Set(q.options.map(String));
    if (q.options.length !== 4 || set.size !== 4) return false;
    if (q.options.filter((o) => String(o) === String(q.correctAnswer)).length !== 1) return false;
  }
  // 2. no NaN/Infinity or non-positive angle/side answers
  if (typeof q.correctAnswer === 'number' && (!Number.isFinite(q.correctAnswer) || q.correctAnswer <= 0)) return false;
  // 3. text sanity: no "undefined", "NaN", "[object"
  if (/undefined|NaN|\[object/.test(q.questionText + q.explanation)) return false;
  // 4. independent solver agrees (cheap closed-form recomputation per type)
  return SOLVERS[q.type]?.(q) ?? true;
}
```

`SOLVERS` re-derive the answer from the question's stored parameters using only `polygonMath.js` (e.g. for `missing_angle`: sum the given angles from `visual.labels` and compare).

### 7.8 Question Space Size (why repeats do not happen)

| Type | Approx. distinct signatures (all difficulties) |
|---|---|
| `missing_angle` | > 10⁶ (angle combinations × n) |
| `algebraic_angles` | > 10⁵ |
| `regular_interior`, `regular_exterior`, `n_from_*` | 14–30 *n* values × variants × 15 names × 15 contexts → thousands of distinct wordings |
| `diagonals`, `angle_sum`, `naming` | Smaller numeric space, but wording × name × city × context keep each unique at the text level; signature dedupe includes the context so repeats inside a session are blocked |

A test (Section 18) asserts ≥ 1,500 distinct signatures per type, and that 10,000 sessions yield 10,000 different 100-question sets.

---

## 8. Simulation Components

### 8.1 Shared: `StationShell.jsx` (LEARN → EXPLORE → CHECK-IN)

```jsx
<StationShell
  stationId="triangle-slicer"
  learn={{ text: LEARN_TEXT, narration: [say(LEARN_TEXT)], diagram: <LearnDiagram /> }}
  gate={{ id: 'triangle-slicer', required: [{ key: 'slices', min: 4 }, { key: 'drags', min: 1 }] }}
  checkin={{ count: 3, pass: 2, types: ['angle_sum', 'naming'], difficulty: 1 }}
  onComplete={() => dispatch({ type: ACTIONS.COMPLETE_STATION, payload: 0 })}
>
  <TriangleSlicer onInteract={(key) => dispatch({ type: ACTIONS.RECORD_GATE_INTERACTION, payload: { id: 'triangle-slicer', key } })} />
</StationShell>
```

- The **Check-in** button is disabled until every requirement in `gate.required` is met (with a progress hint such as "Slice 2 more shapes").
- Check-in questions come from `GENERATORS` with the station's type list, so they are random too.
- Passing = `pass` out of `count` correct. If not passed, show a hint and offer a new set of 3 (new seed).

### 8.2 `PolygonCanvas.jsx` — Core Component

```jsx
<PolygonCanvas
  points={pts}                    // [{x,y}] in a 0–400 viewBox
  mode="interactive"              // 'static' | 'interactive' | 'walk'
  draggable                       // enables vertex dragging
  showInterior                    // interior angle arcs + degree labels
  showExterior                    // exterior angle arcs
  showDiagonals="all|fromVertex|none"
  triangulateFrom={0}             // index or null (colours triangles)
  highlightReflex                 // glows reflex vertices
  labels                          // 'ABC…' vertex labels
  onPointsChange={setPts}         // called while dragging (throttled to animation frames)
  constrainSimple                 // reject moves that make the polygon self-intersect
  notToScale                      // draws the "Not drawn to scale" tag
  ariaLabel={describePolygon(pts)}
/>
```

**Behaviour**
- Pointer Events with `setPointerCapture`; the drag updates local state at animation-frame rate, committing to parent state on `pointerup` for expensive readouts
- With `constrainSimple`, a dragged position that would cross an edge is rejected (vertex stays at the last valid position)
- Angle labels are positioned along the bisector, inside for interior and outside for exterior arcs; they auto-hide when the arc is too small
- Keyboard: **Tab** moves between vertices, **Arrow keys** nudge by 4 units (Shift = 1 unit), **Enter** locks position
- `describePolygon(pts)` generates an `aria-label` such as "Hexagon with interior angles 120, 125, 118, 122, 119 and 116 degrees"

### 8.3 Station 1 — `TriangleSlicer`

```js
const [n, setN] = useState(5);
const [pts, setPts] = useState(() => regularPolygon(5, 200, 200, 140));
const [sliced, setSliced] = useState(false);
const [guess, setGuess] = useState('');
```

- Changing `n` regenerates vertices and **animates** the transition (CSS transitions on `cx/cy` or a short rAF tween)
- "Slice it!" sets `triangulateFrom=0`; triangles fade in one by one (120 ms stagger)
- `FormulaPanel` shows: `triangles = n − 2 = {n − 2}` and `sum = (n − 2) × 180° = {value}°`
- "Measure" toggles interior arcs and a live total `Σ = {computed from interiorAngles(pts)}°`; dragging vertices changes individual angles but **not** the total
- Gate events: `slices` (on each Slice for a *new* n), `drags` (on first drag end)

### 8.4 Station 2 — `ExteriorAngleWalk`

```js
// Walk state machine
// idle -> walking(edge i) -> turning(at vertex i+1) -> ... -> done
const [stage, setStage] = useState({ edge: 0, phase: 'idle' });
const [turned, setTurned] = useState(0);              // accumulated degrees, 0–360
```

- The avatar moves along edge *i* (rAF, 600 ms/edge; 0 ms if reduced motion), then rotates at the vertex through `exteriorAngle[i]`, adding it to `turned`
- A ring around the polygon fills in proportion to `turned / 360`
- At the end, the avatar faces its original direction and a banner shows: `Total turn = 360°`
- "Gather" button translates all exterior-angle wedges to a common point to show they make a full circle
- Mode toggle: regular, irregular convex, **concave** (optional, advanced: signed turning, one negative turn; total still 360°). Hidden by default; unlocked after the first two shapes
- Gate event: `walks` (count of completed walks, min 3, at least 1 irregular)

### 8.5 Station 3 — `DiagonalDetective`

- Tap two non-adjacent vertices to add a diagonal; adjacent pairs are rejected with a gentle shake and "That is a side, not a diagonal!"
- Duplicate taps ignored; found counter `found / diagonalsTotal(n)`
- Table state: `[{ n, fromVertex, total }]`; rows fill in as the learner completes shapes for n = 3…8. The learner types `n − 3` and total before each row is revealed
- A "count it twice" animation walks through each vertex showing its (n − 3) diagonals, then collapses double-counting to produce `n(n − 3) ÷ 2`
- Gate events: `pentagonDone`, `hexagonDone`, `tableRows` (min 6)

### 8.6 Station 4 — `RegularShapeBuilder`

- `n` slider with integer steps and quick-pick chips (3, 4, 5, 6, 8, 10, 12, 15, 18, 20, 24)
- `FormulaPanel` rows: `Angle sum`, `Each interior = sum ÷ n`, `Each exterior = 360° ÷ n`, `interior + exterior = 180° ✔`
- Irregular toggle: sets `mode='irregular'` and perturbs vertices; "Each" rows grey out with a message ("Only regular polygons have equal angles")
- Stop-sign task: preset `n = 8`, learner enters each corner angle (`numeric` check against `regularInterior(8) = 135`); connects to the Wonder hook
- Gate events: `distinctN` (set size ≥ 5), `irregularToggle`, `stopSign`

### 8.7 Station 5 — `ConvexConcaveSorter`

- A tray of 8 polygons produced by `randomConvexPolygon` / `randomConcavePolygon` (4 + 4, random order) plus a regular/irregular second tab
- Drag-and-drop into **Convex** / **Concave** bins (tap-to-select + tap-bin as the accessible alternative)
- Correctness derived from `isConvex(pts)`, not stored flags, so the lesson always agrees with the geometry engine
- **Line test:** the learner drags a segment between two points inside the shape; the portion that falls outside is drawn in red
- **Vertex pusher:** one draggable vertex; as it crosses the chord of its neighbours the interior angle readout passes 180° and the polygon recolours to "concave"
- Gate events: `sorted` (min 6 correct), `pusherUsed`

### 8.8 Station 6 — `TilingTable`

- SVG wedge ring around a point: angle slots accumulate as the learner drags regular polygons (tri/square/pentagon/hexagon/octagon/dodecagon) around the point
- `total = Σ interior angles`, shown as a progress arc; < 360° leaves a visible gap; > 360° overlaps (red)
- Success state when `fillsPoint(sides)` is true, with a short animation that repeats the pattern to tile a patch
- Tray includes a "Which shapes can do this on their own?" summary table that fills in as the learner tests each polygon (`regularTessellates`)
- Gate events: `singleTilings` (min 2), `comboTilings` (min 1)

---

## 9. Audio Pipeline (ElevenLabs — per `audio_generation_pipeline.md`)

### 9.1 Voice Configuration

- **Voice name:** Alice (Clear, Engaging Educator)
- **Voice ID:** `Xb7hH8MSUJpSbSDYk0k2`
- **Model:** `eleven_multilingual_v2`
- **Offline script key:** `VITE_ELEVENLABS_API_KEY` in `.env.local` (used only by Node scripts at build time; never exposed to a deployed browser bundle — see 9.6)

### 9.2 Style Settings

```js
export const STYLE_SETTINGS = {
  celebration:   { stability: 0.12, similarity_boost: 0.45, style: 0.75, use_speaker_boost: true },
  encouragement: { stability: 0.16, similarity_boost: 0.50, style: 0.65, use_speaker_boost: true },
  question:      { stability: 0.20, similarity_boost: 0.55, style: 0.55, use_speaker_boost: true },
  emphasis:      { stability: 0.16, similarity_boost: 0.50, style: 0.60, use_speaker_boost: true },
  thinking:      { stability: 0.24, similarity_boost: 0.60, style: 0.35, use_speaker_boost: true },
  statement:     { stability: 0.20, similarity_boost: 0.55, style: 0.50, use_speaker_boost: true },
  instruction:   { stability: 0.20, similarity_boost: 0.55, style: 0.50, use_speaker_boost: true },
};
```

### 9.3 Segment Helpers (`utils/audio.js`)

```js
export const say = (text) => ({ text, style: 'statement' });
export const ask = (text) => ({ text, style: 'question' });
export const cheer = (text) => ({ text, style: 'encouragement' });
export const emphasize = (text) => ({ text, style: 'emphasis' });
export const think = (text) => ({ text, style: 'thinking' });
export const celebrate = (text) => ({ text, style: 'celebration' });
export const instruct = (text) => ({ text, style: 'instruction' });
```

### 9.4 Static Tier — `scripts/generate_audio.js`

```js
const phrases = [
  // Phase 1 — Wonder
  { text: "Mike is designing a brand new stop sign for his town.", style: 'thinking' },
  { text: "It has eight equal sides, and every corner must be cut at exactly the same angle. How big is each corner?", style: 'question' },
  { text: "Let's discover the secret rules that every polygon follows!", style: 'encouragement' },

  // Phase 2 — Story panels (text must equal the on-screen strings in storyContent.js)
  { text: "John, Mike, Sarah, Emma, Liam, Sofia, Noah, Aisha, Carlos, and Yuki are the Global Shape Architects, a club of friends who meet online from ten different countries.", style: 'statement' },
  { text: "They are planning the World Shape Expo, a park where every building, garden, and gate is shaped like a polygon.", style: 'statement' },
  { text: "Suddenly, a blueprint storm swirls through the studio, and every plan loses its angles and numbers!", style: 'emphasis' },
  { text: "Sofia in Rome remembers an eight-sided castle. If they learn how the angles inside a polygon add up, they can rebuild its plan.", style: 'statement' },
  { text: "Yuki in Kyoto spots hexagon patterns in a wooden screen, and Aisha in Mumbai sketches a pentagon and draws every diagonal she can find.", style: 'statement' },
  { text: "Every corner, every side, and every diagonal follows a rule. Find the rules, and the blueprints come back to life!", style: 'emphasis' },

  // Phase 3 — Learn cards & station instructions
  { text: "Pick one corner and draw lines to every other corner. Watch the polygon split into triangles!", style: 'instruction' },
  { text: "Walk around the shape and turn at every corner. How much do you turn in total?", style: 'question' },
  { text: "A diagonal joins two corners that are not next to each other. Can you find them all?", style: 'instruction' },
  { text: "A regular polygon has equal sides and equal angles. So every angle is the same size!", style: 'instruction' },
  { text: "If a polygon caves inwards, we call it concave. If it bulges outwards everywhere, it is convex.", style: 'instruction' },
  { text: "Shapes fit together without gaps when the angles around a point add up to three hundred sixty degrees.", style: 'instruction' },

  // Feedback (generic, no numbers)
  { text: "Amazing! You found the rule! You are a true shape architect!", style: 'celebration' },
  { text: "Not quite! Let's look at the shape again.", style: 'encouragement' },
  { text: "Watch the angles closely. Can you count the triangles with me?", style: 'thinking' },
  { text: "That is a side, not a diagonal!", style: 'encouragement' },

  // Badges
  { text: "Badge unlocked! You are a Blueprint Rescuer!", style: 'celebration' },
  { text: "Badge unlocked! Angle Architect! You completed all six stations!", style: 'celebration' },
  { text: "Badge unlocked! Polygon Champion! You scored over eighty percent!", style: 'celebration' },

  // Reflect
  { text: "What an adventure! Can you tell me one rule about polygons that surprised you?", style: 'thinking' },
  { text: "Now it is your turn. Can you design a polygon with the angles you choose?", style: 'question' },
  { text: "Lesson complete! You are a Global Shape Architect!", style: 'celebration' },
];
```

Script behaviour (unchanged from the pipeline file):
- Posts each phrase to the ElevenLabs text-to-speech endpoint with that style's voice settings
- Saves `.mp3` files into `public/assets/audio/` using slugified names (e.g. `audio_mike_is_designing_a_brand_new_stop_sign_0.mp3`)
- Writes `src/utils/audioMap.js` (`{ [exactText]: '/assets/audio/…mp3' }`)
- **Waits 500 ms between API calls**
- **Skips phrases whose `.mp3` already exists** (so re-runs only generate new text)

### 9.5 Narration Scripts (`utils/narration.js`)

```js
import { say, ask, cheer, emphasize, think, celebrate, instruct } from './audio';
import { WONDER, STORY_PANELS } from '../data/storyContent';

export const wonderNarration = () => [think(WONDER[0]), ask(WONDER[1]), cheer(WONDER[2])];
export const storyPanelNarration = (i) => [STORY_PANELS[i].segmentFn(STORY_PANELS[i].text)];
export const stationLearnNarration = (id) => [instruct(STATION_LEARN[id])];
export const correctNarration = () => [celebrate('Amazing! You found the rule! You are a true shape architect!')];
export const wrongNarration = () => [cheer("Not quite! Let's look at the shape again.")];
export const reflectNarration = () => [think('What an adventure! Can you tell me one rule about polygons that surprised you?')];

// Dynamic tier: question text -> spoken form
export const questionNarration = (q) => [ask(q.spokenText)];
export const explanationNarration = (q) => [say(speakify(q.explanation))];
```

Only paragraph text, instructions, feedback, and question text are narrated; **titles, headings, world names and station names are never passed to `narrate()`.**

### 9.6 Dynamic Tier and the Server Proxy

**Why a proxy.** `audio_generation_pipeline.md` allows a direct browser call with `VITE_ELEVENLABS_API_KEY`. Any `VITE_`-prefixed variable is embedded in the production bundle, so a deployed site would expose the key to every visitor. The pipeline file already lists a `/api/elevenlabs` option; this module makes it the **only** runtime path.

```js
// api/elevenlabs.js (Vercel Function, Node runtime)
import crypto from 'node:crypto';
// Optional: Vercel Blob / KV for the shared cache

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const { text, style = 'statement' } = req.body ?? {};
  if (typeof text !== 'string' || text.length === 0 || text.length > 400) return res.status(400).end();
  if (!STYLE_SETTINGS[style]) return res.status(400).end();

  const key = crypto.createHash('sha256').update(`${style}::${text}`).digest('hex');
  const cached = await cacheGet(key);                          // Blob/KV lookup
  if (cached) return res.setHeader('Content-Type', 'audio/mpeg').setHeader('X-Cache', 'HIT').send(cached);

  // rate limiting per IP/session happens here (e.g. 60 new clips / hour)
  const r = await fetch('https://api.elevenlabs.io/v1/text-to-speech/Xb7hH8MSUJpSbSDYk0k2', {
    method: 'POST',
    headers: { 'xi-api-key': process.env.ELEVENLABS_API_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, model_id: 'eleven_multilingual_v2', voice_settings: STYLE_SETTINGS[style] }),
  });
  if (!r.ok) return res.status(502).end();
  const buf = Buffer.from(await r.arrayBuffer());
  await cachePut(key, buf);
  res.setHeader('Content-Type', 'audio/mpeg').setHeader('X-Cache', 'MISS').send(buf);
}
```

- The server key is `ELEVENLABS_API_KEY` (no `VITE_` prefix), set in Vercel project settings
- Offline pre-generation still uses `VITE_ELEVENLABS_API_KEY` from the developer's `.env.local` (never deployed)
- The cache is global, so each unique sentence is synthesised once for all learners

### 9.7 Client Audio Engine (`utils/audio.js`)

```js
const memoryCache = new Map();
let currentQueue = null;

export async function getAudioUrl(text, style = 'statement') {
  if (audioMap[text]) return audioMap[text];                             // 1. static tier
  const key = `${style}::${text}`;
  if (memoryCache.has(key)) return memoryCache.get(key);                 // 2. in-memory
  try {                                                                  // 3. dynamic via proxy
    const r = await fetch('/api/elevenlabs', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, style }),
    });
    if (!r.ok) return null;
    const url = URL.createObjectURL(await r.blob());
    memoryCache.set(key, url);
    return url;
  } catch { return null; }                                               // silent failure: audio never blocks the lesson
}

export async function narrate(segments, { onSegmentStart } = {}) {
  const token = Symbol('queue');
  currentQueue = token;                                                  // starting a new queue cancels the old one
  for (let i = 0; i < segments.length; i++) {
    if (currentQueue !== token) return;
    const { text, style } = segments[i];
    const url = await getAudioUrl(text, style);
    if (currentQueue !== token) return;
    if (i + 1 < segments.length) getAudioUrl(segments[i + 1].text, segments[i + 1].style);   // eager preload
    onSegmentStart?.(i);
    if (url) await playAudio(url, token);
  }
}

export function stopNarration() { currentQueue = null; currentAudio?.pause(); }

export const prefetchQuestionAudio = (q) => getAudioUrl(q.spokenText, 'question');   // called for question i+1
```

Component wiring (as in the pipeline file):

```js
useEffect(() => {
  if (audioEnabled) narrate(wonderNarration());
  return () => stopNarration();
}, [audioEnabled]);
```

### 9.8 `speakify.js` (numbers and symbols → words)

```js
// 135°  -> "one hundred thirty-five degrees"
// 2340° -> "two thousand three hundred forty degrees"
// n(n − 3) ÷ 2 -> "n times n minus three, divided by two"
// x + 30 -> "x plus thirty";  2x + 20 -> "two x plus twenty"
export function speakify(text) { /* deterministic, table + rule based, fully unit-tested */ }
```

Rules: integers up to 9,999 are written out; decimals read as "one hundred twenty-eight point five seven"; `°` → "degrees"; `−` → "minus"; `÷` → "divided by"; `×` → "times"; angle names such as "∠ABC" → "angle A B C". Tests cover every template in the generators.

### 9.9 Audio Cleanup and Parity Tooling

- `scripts/clean_audio.js` — imports `audioMap.js`, deletes `.mp3` files not referenced (as in the pipeline file)
- `scripts/check_audio_parity.js` — extracts every static string from `storyContent.js`, `stationContent.js`, `narration.js`, compares with `phrases` in `generate_audio.js`, and fails CI on any difference

### 9.10 Update Workflow (as per the pipeline file)

1. Add the exact text and style to `phrases` in `scripts/generate_audio.js` (paragraphs and questions only)
2. `node scripts/generate_audio.js`
3. Optional: `node scripts/clean_audio.js`
4. Add the same text in `narration.js` / `storyContent.js` using the matching helper
5. Wire the component with `narrate()` and `stopNarration()`

---

## 10. Randomisation & Persistence

### 10.1 Session Start

```js
// When the learner enters Play (after all stations complete)
const seed = newSessionSeed();
dispatch({ type: ACTIONS.START_PLAY_SESSION, payload: { seed } });
```

- Developer/QA override: `?seed=123456` in the URL (honoured only when `import.meta.env.DEV` or a `?debug=1` flag is set) replays an exact session
- The "Report a problem" control copies `seed + question.seed + question.id` to the clipboard

### 10.2 Local Storage

```js
const SESSION_KEY = 'intellia_polygons_g8_v1';
const SEEN_KEY = 'intellia_polygons_g8_seen_v1';

// Save progress
useEffect(() => {
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify({
      version: 1,
      phase: state.phase, storyPanel: state.storyPanel,
      stationsComplete: state.stationsComplete,
      sessionSeed: state.sessionSeed, currentQuestion: state.currentQuestion,
      worldScores: state.worldScores, answered: state.answered,
      xp: state.xp, streak: state.streak, maxStreak: state.maxStreak,
      badges: state.badges, phaseComplete: state.phaseComplete,
      audioEnabled: state.audioEnabled, autoReadQuestions: state.autoReadQuestions,
      timestamp: Date.now(),
    }));
  } catch { /* storage unavailable (private mode, quota) — ignore */ }
}, [state]);
```

- **Resume** within 24 hours: the 100 questions are **regenerated from `sessionSeed`** (not stored), so storage stays tiny and results are identical
- **Seen signatures:** after each answered question, its `signature` is appended to `SEEN_KEY` (ring buffer, 200 max)
- **Schema versioning:** a `version` field; on mismatch the saved session is discarded rather than risking a broken resume
- All storage access is wrapped in `try/catch`, and the app works fully without it

---

## 11. Gamification Implementation

### 11.1 Scoring (`utils/scoring.js`)

```js
export const WORLD_UNLOCK_THRESHOLD = 6;

export function calcXP(attemptNumber, hintsUsed, streak) {
  const base = attemptNumber === 1 && hintsUsed === 0 ? 10 : attemptNumber === 1 ? 5 : attemptNumber === 2 ? 7 : 0;
  const streakBonus = streak >= 5 && base > 0 ? 5 : 0;
  return base + streakBonus;
}

export function calcStars(correct) {
  if (correct >= 9) return 3;
  if (correct >= 7) return 2;
  if (correct >= WORLD_UNLOCK_THRESHOLD) return 1;
  return 0;
}

export const canUnlockNextWorld = (score) => score != null && score >= WORLD_UNLOCK_THRESHOLD;
export const calcTotalStars = (scores) => scores.reduce((s, v) => s + (v == null ? 0 : calcStars(v)), 0);
```

> XP values follow the PRD (10 / 7 / 5). A hint used on the first attempt gives 5 XP. The "after 3 failed attempts" path awards 0 XP but never subtracts.

### 11.2 Worlds (`data/worlds.js`)

```js
export const WORLDS = [
  { id: 1,  name: 'Pentagon Plaza',            place: 'Washington, D.C., USA',  typePool: ['naming', 'true_false_reason'],                                    mix: { E: 8, M: 2, H: 0 } },
  { id: 2,  name: "Giant's Causeway Stones",   place: 'Northern Ireland, UK',   typePool: ['naming', 'angle_sum', 'true_false_reason'],                       mix: { E: 7, M: 3, H: 0 } },
  { id: 3,  name: 'Marble Court',              place: 'Agra, India',            typePool: ['angle_sum', 'missing_angle'],                                     mix: { E: 6, M: 4, H: 0 } },
  { id: 4,  name: 'Castel del Monte Tower',    place: 'Puglia, Italy',          typePool: ['missing_angle', 'regular_interior', 'n_from_interior'],           mix: { E: 5, M: 4, H: 1 } },
  { id: 5,  name: 'Alhambra Tile Hall',        place: 'Granada, Spain',         typePool: ['regular_interior', 'regular_exterior', 'word_tiling'],            mix: { E: 4, M: 5, H: 1 } },
  { id: 6,  name: 'Kyoto Kumiko Workshop',     place: 'Kyoto, Japan',           typePool: ['regular_exterior', 'n_from_exterior', 'true_false_reason'],       mix: { E: 3, M: 5, H: 2 } },
  { id: 7,  name: 'Cape Town Star Fort',       place: 'Cape Town, South Africa',typePool: ['diagonals', 'missing_angle', 'n_from_exterior'],                  mix: { E: 2, M: 6, H: 2 } },
  { id: 8,  name: 'Reykjavik Glass Hall',      place: 'Reykjavik, Iceland',     typePool: ['n_from_exterior', 'n_from_interior', 'diagonals'],                mix: { E: 1, M: 6, H: 3 } },
  { id: 9,  name: 'Rio Football Studio',       place: 'Rio de Janeiro, Brazil', typePool: ['algebraic_angles', 'missing_angle', 'n_from_interior'],           mix: { E: 0, M: 5, H: 5 } },
  { id: 10, name: 'Giza Grand Gate',           place: 'Giza, Egypt',            typePool: ['missing_angle', 'diagonals', 'algebraic_angles', 'convex_concave', 'word_tiling'], mix: { E: 0, M: 3, H: 7 } },
];
```

`expandMix({E:5,M:4,H:1})` → `[1,1,1,1,1,2,2,2,2,3]`. Landmark facts are for theming only and are reviewed separately (PRD §15).

### 11.3 Badge Engine (`utils/badgeEngine.js`)

```js
export const BADGES = [
  { id: 'blueprint_rescuer',  label: '🏅 Blueprint Rescuer',  condition: (s) => s.phaseComplete.wonder && s.phaseComplete.story },
  { id: 'angle_architect',    label: '🥈 Angle Architect',    condition: (s) => s.stationsComplete.every(Boolean) },
  { id: 'polygon_champion',   label: '🥇 Polygon Champion',   condition: (s) => totalCorrect(s) >= 80 && s.phaseComplete.play },
  { id: 'perfect_plan',       label: '💎 Perfect Plan',       condition: (s) => s.worldScores.some((v) => v === 10) },
  { id: 'streak_star',        label: '🔥 Streak Star',        condition: (s) => s.maxStreak >= 10 },
  { id: 'global_architect',   label: '🌍 Global Shape Architect', condition: (s) => Object.values(s.phaseComplete).every(Boolean) },
  { id: 'sharp_eye',          label: '🎯 Sharp Eye',          condition: (s) => s.stationsComplete.every(Boolean) && s.stationChecksPerfect.every(Boolean) },
  { id: 'diagonal_detective', label: '🕵️ Diagonal Detective', condition: (s) => s.diagonalCorrect >= 5 },
  { id: 'concave_catcher',    label: '🧩 Concave Catcher',    condition: (s) => s.convexConcaveCorrect >= 5 },
];
export const totalCorrect = (s) => s.worldScores.reduce((a, v) => a + (v ?? 0), 0);
export const checkBadges = (state) => BADGES.filter((b) => !state.badges.includes(b.id) && b.condition(state)).map((b) => b.id);
```

Badge-unlock narration uses the static phrases in 9.4; badges without a recorded line show a toast with captions only.

---

## 12. Styling, Tokens & Animation

Design tokens live in `tailwind.config.js` (`theme.extend`) and `App.css` custom properties. **Values are copied from the QuadQuest reference during the UI parity pass** (PRD §11.1); the placeholders below only name the tokens.

```css
:root {
  --color-primary:        /* from reference */;
  --color-accent-gold:    /* rewards */;
  --color-correct:        /* success */;
  --color-wrong:          /* soft coral */;
  --color-card:           #ffffff;
  --shadow-card:          0 6px 18px rgba(0,0,0,.08);
  --radius-card:          16px;

  /* polygon semantics */
  --angle-interior:       /* blue */;
  --angle-exterior:       /* orange */;
  --angle-reflex:         /* red */;
  --diagonal-stroke:      /* purple */;
}
```

```css
@keyframes bounceIn   { 0%{transform:scale(.3);opacity:0} 50%{transform:scale(1.05);opacity:1} 70%{transform:scale(.9)} 100%{transform:scale(1)} }
@keyframes shake      { 0%,100%{transform:translateX(0)} 20%{transform:translateX(-8px)} 40%{transform:translateX(8px)} 60%{transform:translateX(-6px)} 80%{transform:translateX(6px)} }
@keyframes floatUp    { 0%{transform:translateY(0) scale(1);opacity:1} 100%{transform:translateY(-60px) scale(1.5);opacity:0} }
@keyframes pulseGlow  { 0%,100%{box-shadow:0 0 0 0 rgba(74,144,217,.4)} 50%{box-shadow:0 0 0 12px rgba(74,144,217,0)} }
@keyframes celebrate  { 0%{transform:rotate(-5deg) scale(1)} 25%{transform:rotate(5deg) scale(1.1)} 50%{transform:rotate(-3deg) scale(1.05)} 75%{transform:rotate(3deg) scale(1.1)} 100%{transform:rotate(0) scale(1)} }
@keyframes slideInUp  { from{transform:translateY(30px);opacity:0} to{transform:translateY(0);opacity:1} }
@keyframes drawStroke { from{stroke-dashoffset:var(--len)} to{stroke-dashoffset:0} }     /* diagonals, arcs */
@keyframes triFadeIn  { from{opacity:0;transform:scale(.96)} to{opacity:.55;transform:scale(1)} }

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation-duration: .01ms !important; animation-iteration-count: 1 !important; transition-duration: .01ms !important; }
}
```

---

## 13. Component Prop Contracts

| Component | Props | Notes |
|---|---|---|
| `PolygonCanvas` | `{ points, mode?, draggable?, showInterior?, showExterior?, showDiagonals?, triangulateFrom?, highlightReflex?, labels?, onPointsChange?, constrainSimple?, notToScale?, ariaLabel }` | Core SVG component |
| `AngleArc` | `{ vertex, prev, next, kind: 'interior'\|'exterior', value, color }` | Auto-positions the label |
| `FormulaPanel` | `{ rows: { label, symbolic, value, highlight? }[] }` | Live formulas |
| `StationShell` | `{ stationId, learn, gate, checkin, onComplete, children }` | LEARN → EXPLORE → CHECK-IN |
| `QuestionRenderer` | `{ question, attempt, onAnswer(value), onHint() }` | Dispatches by `question.format` |
| `NumberPad` | `{ value, onChange, onSubmit, allowDecimal?, allowNegative? }` | 44 px+ keys |
| `HintOverlay` | `{ level: 1\|2, text, highlight? }` | Highlights the relevant diagram part |
| `ExplanationPlayer` | `{ steps: string[], onDone }` | Reveals step by step, narrated |
| `FeedbackOverlay` | `{ isCorrect, explanation?, xpEarned, onContinue }` | bounceIn / shake |
| `WorldMap` | `{ worlds, worldScores, currentWorld, onSelectWorld }` | Horizontal scroll, locks, stars |
| `BadgePanel` | `{ badges, newBadgeId? }` | Unlock toast |
| `Mascot` | `{ mood: 'idle'\|'curious'\|'happy'\|'thinking'\|'celebrating'\|'encouraging' }` | Polly SVG + CSS |
| `Captions` | `{ text, active }` | On-screen narration text |

---

## 14. Hosting, Integration & Deployment

### 14.1 Build and Hosting

- **Vite** production build; deployed on **Vercel** (as the two references are)
- Environment variables: `ELEVENLABS_API_KEY` (server, Vercel settings); `VITE_ELEVENLABS_API_KEY` only in a developer's local `.env.local` for the offline script
- `index.html` metadata, following the QuadQuest pattern:

```html
<title>PolyQuest · Grade 8 Properties of Polygons</title>
<meta name="description" content="Stop guessing angles by looks and start proving by rules! Explore interior angles, exterior angles, diagonals, and tessellations as a Global Shape Architect." />
<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
```

(The reference page also sets `maximum-scale=1, user-scalable=no`. That is intentionally **not** copied, to keep pinch-zoom available for accessibility.)

### 14.2 Intellia Page Integration (assumed — confirm with the Intellia team)

Two supported options, decided once the platform's capabilities are known:

| Option | How | Notes |
|---|---|---|
| **A. Link-out** | The Intellia lesson page links to the Vercel URL | Simplest; no cross-origin concerns |
| **B. Iframe embed** | `<iframe src="…vercel.app" allow="autoplay; fullscreen">` | Requires the Intellia page to permit it; the app must not send `X-Frame-Options: DENY`; set `Content-Security-Policy: frame-ancestors https://intelliasg.com https://*.intelliasg.com` |

**Optional progress bridge (`utils/intelliaBridge.js`)** — only used if the Intellia page can listen for it:

```js
export function reportProgress(payload) {
  if (window.parent === window) return;
  window.parent.postMessage({ source: 'polyquest', version: 1, ...payload }, 'https://intelliasg.com');
}
// e.g. reportProgress({ type: 'phase_complete', phase: 'simulate' });
//      reportProgress({ type: 'lesson_complete', xp, stars, badges });
```

Target origin is pinned (never `'*'`); payloads contain no personal data.

---

## 15. Performance Requirements

| Metric | Target |
|---|---|
| Initial load (Vite prod build, 4G) | < 3 s |
| Largest Contentful Paint | < 2.5 s |
| Drag interaction frame rate | 60 fps while dragging a ≤ 20-vertex polygon |
| Bundle size (gzipped, JS) | < 350 KB (code-split by phase: `React.lazy` for Play and each simulation) |
| Images | WebP, lazy-loaded; story and world art ≤ 150 KB each |
| Memory | < 120 MB |
| Session build (`buildSession`) | < 50 ms for 100 questions on a mid-range phone |
| Static audio latency | ~0 ms to start (cached `.mp3`) |
| Dynamic audio latency | < 2 s on cache miss; < 300 ms on cache hit; next question prefetched |
| Lighthouse | Performance ≥ 90, Accessibility ≥ 95 |

---

## 16. Browser & Device Support

| Environment | Level |
|---|---|
| Chrome 110+ (desktop and Android) | Full |
| Safari 15+ (macOS, iPadOS, iOS) | Full |
| Firefox 110+ | Full |
| Edge 110+ | Full |
| IE 11 | Not supported |

Primary test devices: desktop Chrome at 1280 px; tablet at 768 px with touch; a 375 px phone.

**iOS audio note:** playback must start from a user gesture. The Intro screen's "Start" button unlocks audio (a silent `Audio` play) so that later `narrate()` calls are allowed.

---

## 17. Accessibility Requirements (Technical)

- WCAG 2.2 AA: contrast ≥ 4.5:1 for text, ≥ 3:1 for UI and angle arcs; angle meaning is never colour-only (arcs also carry labels and different line styles)
- All pointer drags have keyboard and tap equivalents (8.2, 8.5, 8.8)
- `PolygonCanvas` exposes `role="img"` with a generated `aria-label`, and an off-screen `<table>` of the angles for screen readers when `showInterior` is on
- Live regions (`aria-live="polite"`) announce feedback ("Correct! 135 degrees")
- Focus management: on phase or question change, focus moves to the new heading
- `prefers-reduced-motion` supported (Section 12)
- Captions for every narrated line; audio can be muted at any time
- Touch targets ≥ 44 × 44 px
- No time limits

---

## 18. Quality & Testing Standards

### 18.1 Unit tests

- `polygonMath.test.js`: table in PRD §4.3 (sum, regular interior/exterior, diagonals for n = 3…12); inverse functions return `null` for non-integer results; `regularTessellates` is true only for 3, 4, 6; `fillsPoint` for 4.8.8, 3.12.12, 3.3.3.3.3.3 (true) and 5.5.5, 4.4.4.4.4 (false)
- `geometry.test.js`: regular polygons give the expected angles; concave sample shapes produce exactly one reflex vertex; `isSimple` rejects a bow-tie
- `speakify.test.js`: all numeric patterns; every generator template round-trips without digits remaining

### 18.2 Property-based tests (fast-check)

For **10,000 random seeds** and every generator × difficulty:
- Output is a valid `Question` (schema check)
- Exactly 4 unique options for MCQ, correct answer appears once
- `SOLVERS[type](q)` agrees with `q.correctAnswer`
- No `NaN`, `undefined` or `[object` in any text
- For `missing_angle`, `algebraic_angles`, `n_from_*`: the answer is a whole number where the schema says so
- `interiorSum` invariant: for random simple polygons from `geometry.js`, `Σ interiorAngles ≈ (n − 2) × 180`

### 18.3 Randomisation integrity tests

- 10,000 `buildSession` runs with different seeds → 10,000 unique ordered signature lists
- Within every session: 100 unique signatures
- Same seed → byte-identical session (determinism)
- Difficulty mix per world equals `world.mix`; every world uses each type in its pool at least once
- ≥ 1,500 distinct signatures per type (space-size check, Section 7.8)

### 18.4 Component and end-to-end tests

- React Testing Library: each station's gate logic (check-in disabled until requirements are met), question renderer for all four formats, hint/attempt flow (3 attempts, no negative XP)
- Playwright e2e: full flow Intro → Wonder → Story → 6 stations → Play (first world, ≥ 6 correct unlocks world 2, < 6 does not) → Reflect; refresh mid-session resumes with identical questions
- Visual regression on `PolygonCanvas` states (static, with interior arcs, triangulated, concave with reflex highlight)

### 18.5 Audio checks

- `check_audio_parity.js` in CI (static strings match exactly)
- Mock-proxy tests: cache hit/miss paths, silent failure when the proxy returns an error, queue cancellation when a new `narrate()` starts

### 18.6 Accessibility checks

- axe-core in Playwright on every phase
- Manual keyboard-only pass and a screen-reader pass (NVDA/VoiceOver) on one station and one question per format

---

## 19. Security & Privacy

- **API key:** only server-side (`ELEVENLABS_API_KEY`); the browser never sees it; `.env.local` is git-ignored
- **Proxy hardening:** POST only, max text length 400, style whitelist, per-IP rate limit, response cached by hash, no user-supplied voice IDs
- **No personal data collected** in v1.0: no accounts, no names entered, no analytics identifiers; `localStorage` holds only progress values and a random session ID
- **Minors:** students are 13–14; if analytics are added later they must be consent-based and compliant with local rules (e.g. COPPA/GDPR-K, as applicable)
- **Content Security Policy:** `default-src 'self'; media-src 'self' blob:; img-src 'self' data:; connect-src 'self'` (plus `frame-ancestors` per 14.2)
- **postMessage:** pinned target origin, validated payload shape
- Dependencies pinned via lockfile; `npm audit` in CI

---

## 20. Delivery Plan (Suggested Milestones)

| Milestone | Scope | Exit criteria |
|---|---|---|
| M1 — Foundations | Repo scaffold mirroring Grade 5 structure; tokens from reference; `polygonMath`, `geometry`, tests | Math and geometry test suites green |
| M2 — Core visual & stations | `PolygonCanvas`; Stations 1–6 with gates; `StationShell` | All stations playable; keyboard paths work |
| M3 — Question engine | RNG, 12 generators, validation, session builder, property tests | Randomisation integrity tests green |
| M4 — Play & gamification | Quiz renderer, hints, XP/stars/badges, world map, persistence | End-to-end flow passes |
| M5 — Story, audio & art | Wonder/Story content, static audio generation, proxy, dynamic tier, Polly and illustrations | Audio parity check green; UI parity checklist reviewed |
| M6 — Hardening & launch | Accessibility, performance, browser matrix, Intellia integration decision, content/curriculum review | All v1.0 success criteria met |

---

**Document Version:** 1.0 | October 2026
**Product:** Intellia SG — Grade 8 Math, Properties of Polygons
**Reference UI:** <https://g8-quadrilateral.vercel.app/>
**Reference Repo:** <https://github.com/p1pachare-cloud/Grade5-Time-Intervals>
**Audio Pipeline:** ElevenLabs (Alice, `Xb7hH8MSUJpSbSDYk0k2`, `eleven_multilingual_v2`) — per `audio_generation_pipeline.md`
**Companion document:** `grade8_properties_of_polygons_prd.md`
