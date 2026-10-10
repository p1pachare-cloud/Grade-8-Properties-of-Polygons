# Product Requirements Document (PRD)

## Properties of Polygons — Angles, Sides & Diagonals | Grade 8 Math

### Intellia SG | Global Grade 8 Mathematics Curriculum

---

## 1. Executive Summary

This document defines the product requirements for **"PolyQuest — Properties of Polygons"**, an interactive, gamified, simulation-based lesson module for **Grade 8 students (age 13–14)** worldwide. The module teaches the core properties of polygons: naming and classifying polygons, convex vs. concave shapes, the interior-angle sum, the exterior-angle sum, regular-polygon angles, diagonals, and how these ideas connect to tessellations and real-world design.

The module is a standalone **React (Vite + JSX)** web application. It follows a **learn-first, practice-second** approach:

1. Students first **discover** each rule through hands-on simulations (drag a vertex, add a side, walk around a shape).
2. Only then do they enter **practice**, where **every question is randomly generated** (new numbers, new names, new contexts, shuffled options) so no two sessions are the same.

**Reference products (UI and structure must be strictly followed):**

| Reference | Purpose |
|---|---|
| `https://g8-quadrilateral.vercel.app/` ("QuadQuest · Grade 8 Quadrilaterals") | Visual language, page flow, tone, and layout of a Grade 8 geometry lesson. Its pitch — *"Stop naming quadrilaterals by looks and start proving by features"* — is reused here as *"Stop guessing angles by looks and start proving by rules."* |
| `https://github.com/p1pachare-cloud/Grade5-Time-Intervals` | Repository structure, 6-phase journey, component organisation, audio pipeline layout, `scripts/`, `src/`, Tailwind + Vite config. |
| `audio_generation_pipeline.md` (provided) | ElevenLabs narration pipeline (Voice **Alice**, `Xb7hH8MSUJpSbSDYk0k2`, model `eleven_multilingual_v2`, style settings table, "paragraphs and questions only" policy). |

**Deployment target (to be confirmed):** the lesson will be uploaded to the Intellia SG course catalogue, in the same family as `https://intelliasg.com/courses/grade-3-math`, e.g.:

```
https://intelliasg.com/courses/grade-8-math/lessons/properties-of-polygons/
```

> The Intellia page blocks automated access, so its exact page template, embed method and slug could not be inspected while writing this document. Section 15 lists what must be confirmed with the Intellia team.

The lesson follows Intellia's **6-phase learner journey**: INTRO → WONDER → STORY → SIMULATE (Learn & Discover) → PLAY (Practice) → REFLECT.

---

## 2. Product Vision & Goals

**Vision.** To make polygon properties feel like *designing a world-famous park* rather than memorising formulas, so that 13–14 year olds can explain **why** the angle-sum formula works, not just apply it.

| Goal | Metric |
|---|---|
| Learning completion | ≥ 85% of students complete all 6 phases |
| Discovery before drill | ≥ 95% of students complete all 6 simulation stations before entering Play |
| Practice engagement | ≥ 90% attempt at least 20 practice questions |
| First-attempt score | Average Play score ≥ 70% on first attempt |
| Session duration | Average engagement 22–28 minutes per session |
| Curriculum alignment | 100% of Grade 8 polygon-property objectives covered (Section 4) |
| Phase progression | ≥ 80% reach Play in a single session |
| Randomisation integrity | 0 identical 100-question sets across 10,000 simulated sessions; 0 repeated question within a session |
| Concept transfer | ≥ 75% correct on "explain/justify" style questions (true/false with reasoning, find-the-mistake) |

---

## 3. Target Users

**Primary: Grade 8 students (age 13–14)**
- Comfortable with variables and one-step/two-step linear equations (needed for algebraic-angle questions)
- Know that angles in a triangle sum to 180°, that angles on a straight line sum to 180°, and basic angle vocabulary
- Learn best when they can *manipulate* a shape and see numbers update live
- Motivated by streaks, badges, a world map, and a story with real places
- International classrooms: vocabulary and notation must work across curricula (US, UK, Singapore, India, Australia, and others)

**Secondary: Teachers and parents**
- Assign as classwork, homework, or revision
- Expect clear alignment to recognised syllabi (Section 4)
- Want to see which phases a student completed (in-lesson phase tracker; no backend in v1.0)

---

## 4. Curriculum Alignment — Global Grade 8 Mathematics

**Topic:** Properties of Polygons
**Programme:** Intellia Grade 8 Math — Geometry
**Scope rule:** Only content directly related to polygon properties is included. Other geometry topics (circles, 3D solids, transformations, coordinate geometry, similarity) are excluded.

**Cross-referenced frameworks (topic-level alignment — exact standard codes to be verified by the curriculum reviewer before publishing):**

| Framework | Relevant strand |
|---|---|
| UK National Curriculum, Key Stage 3 | Geometry & measures — calculate and use the sums of interior and exterior angles of polygons |
| CBSE / NCERT Class 8 | Understanding Quadrilaterals — polygons, convex/concave, regular polygons, angle-sum property, sum of exterior angles |
| Singapore MOE Lower Secondary (Sec 1) | Geometry — angles in polygons (interior/exterior, regular polygons) |
| Cambridge Lower Secondary, Stage 8 | Geometry — properties of polygons, interior and exterior angles |
| Australian Curriculum, Years 8–9 | Measurement & Geometry — properties of polygons, angle reasoning |
| U.S. Common Core, Grade 8 Geometry | Angle reasoning with triangles and parallel lines (supports the triangulation proof); full polygon angle-sum is usually covered in high-school geometry, so it is treated as an enrichment extension here |

### 4.1 Learning Objectives

| LO | Description |
|---|---|
| LO1 | Name and classify polygons by number of sides (3–12) and identify vertices, sides, and angles |
| LO2 | Distinguish convex from concave polygons and identify reflex interior angles |
| LO3 | Distinguish regular from irregular polygons (equal sides **and** equal angles) |
| LO4 | Explain and use triangulation: an *n*-sided polygon splits into *(n − 2)* triangles |
| LO5 | Calculate the interior-angle sum: **(n − 2) × 180°** |
| LO6 | Find a missing interior angle using the angle-sum property |
| LO7 | Calculate each interior and exterior angle of a regular polygon |
| LO8 | Use the exterior-angle sum (**360°**) and the interior + exterior = 180° relationship at a vertex |
| LO9 | Find the number of sides *n* from an exterior angle, an interior angle, or an angle sum |
| LO10 | Calculate the number of diagonals: **n(n − 3) / 2** (and *n − 3* from one vertex) |
| LO11 | Solve angle problems using algebraic expressions (e.g. angles *x*, *2x + 10*, …) |
| LO12 | Decide whether regular polygons tessellate by testing whether the interior angle divides 360° |
| LO13 | Solve multi-step real-world problems that combine the properties above |

### 4.2 Concrete → Pictorial → Abstract (CPA) Progression

- **Concrete:** drag vertices of a live polygon, walk a character around its edge, draw diagonals with taps
- **Pictorial:** triangulation diagrams, exterior-angle "fan" diagrams, tiling around a point
- **Abstract:** formula form `(n − 2) × 180°`, `360° ÷ n`, `n(n − 3) ÷ 2`, and algebraic equations

### 4.3 Core Reference Table (all values verified)

| n | Name | Interior-angle sum | Each interior angle (regular) | Each exterior angle (regular) | Diagonals (total) |
|---|---|---|---|---|---|
| 3 | Triangle | 180° | 60° | 120° | 0 |
| 4 | Quadrilateral | 360° | 90° | 90° | 2 |
| 5 | Pentagon | 540° | 108° | 72° | 5 |
| 6 | Hexagon | 720° | 120° | 60° | 9 |
| 7 | Heptagon | 900° | ≈ 128.57° | ≈ 51.43° | 14 |
| 8 | Octagon | 1080° | 135° | 45° | 20 |
| 9 | Nonagon | 1260° | 140° | 40° | 27 |
| 10 | Decagon | 1440° | 144° | 36° | 35 |
| 12 | Dodecagon | 1800° | 150° | 30° | 54 |

### 4.4 Difficulty Bands

- **Easy:** naming polygons, angle sums for n ≤ 8, regular polygons with integer angles, simple missing-angle (one unknown)
- **Medium:** finding *n* from angles, diagonals count, tessellation tests, concave polygons (one reflex angle)
- **Hard:** algebraic angles, reverse problems (find *n* from the number of diagonals), multi-step word problems that chain two or more properties

### 4.5 Vocabulary Focus

*polygon, vertex/vertices, side/edge, interior angle, exterior angle, reflex angle, convex, concave, regular, irregular, diagonal, triangulation, tessellation, angle sum, n-gon, equiangular, equilateral*

### 4.6 Notation Rules

- Angles written with the degree sign: `108°`
- Number of sides written as a lowercase italic *n*
- Formulas always shown in both words and symbols: "(number of sides − 2) × 180°"
- Diagrams marked **"Not drawn to scale"** wherever the picture is schematic (in practice questions); simulation shapes are always drawn to exact scale

---

## 5. The 6-Phase Learner Journey (Intellia Model)

```
┌────────────────────────────────────────────────────────────────────────────┐
│ INTRO SCREEN → Progress Map (6-step visual tracker, top bar)               │
│ Welcome: "Hello, Architect! Ready to master the Properties of Polygons?"  │
│ Lesson badge shown (locked). 6 glowing phase dots visible.                 │
└────────────────────────────────────────────────────────────────────────────┘
                                     │
                                     ▼
┌────────────────────────────────────────────────────────────────────────────┐
│ PHASE 1 — WONDER (≈1–2 min)                                                │
│ Hook: Mike is designing a stop sign with 8 equal sides. How big is each    │
│ corner? Animated octagon assembles itself; the corner angle is "?"        │
│ Mascot Polly appears, puzzled. Alice voice reads the hook.                │
└────────────────────────────────────────────────────────────────────────────┘
                                     │
                                     ▼
┌────────────────────────────────────────────────────────────────────────────┐
│ PHASE 2 — STORY (≈2–3 min) — "The Blueprint Storm"                         │
│ 6 illustrated panels. A storm scrambles the blueprints for the World      │
│ Shape Expo; the Global Shape Architects must rebuild them using polygon   │
│ rules. World-map background with a pin for each character's city.         │
└────────────────────────────────────────────────────────────────────────────┘
                                     │
                                     ▼
┌────────────────────────────────────────────────────────────────────────────┐
│ PHASE 3 — SIMULATE: LEARN & DISCOVER (≈10–14 min)                          │
│ 6 stations. Each = LEARN card → EXPLORE simulation → CHECK-IN (3 mini-Qs) │
│ All 6 must be completed before Play unlocks. (Learning always comes first)│
└────────────────────────────────────────────────────────────────────────────┘
                                     │
                                     ▼
┌────────────────────────────────────────────────────────────────────────────┐
│ PHASE 4 — PLAY: PRACTICE (≈8–12 min)                                       │
│ IntelliPlay™: 100 randomly generated questions across 10 world-landmarks  │
│ (10 questions per world). World unlocks at ≥ 6/10. Stars, XP, badges,     │
│ streak fire. Every question is freshly randomised.                         │
└────────────────────────────────────────────────────────────────────────────┘
                                     │
                                     ▼
┌────────────────────────────────────────────────────────────────────────────┐
│ PHASE 5 — REFLECT (≈2 min)                                                 │
│ Journal prompt + "design your own polygon" mini-challenge. Lesson-complete │
│ badge. Summary of XP, stars, badges. Share/export button.                  │
└────────────────────────────────────────────────────────────────────────────┘
```

> The Grade 5 reference repo labels five content phases plus the intro. This PRD keeps the same 6-step tracker and puts the "learning first" requirement into Phase 3, which is a hard gate in front of Phase 4.

---

## 6. Story Design — "The Blueprint Storm"

### 6.1 Cast (global names, 15 total; 10 appear in the main story)

| Character | City / Country | Role in story |
|---|---|---|
| John | Sydney, Australia | Team lead, loves bridges |
| Mike | Cape Town, South Africa | Sign and road designer (Wonder hook) |
| Sarah | London, United Kingdom | Floor-tile planner |
| Emma | Toronto, Canada | Model builder |
| Liam | Dublin, Ireland | Stone-pattern fan |
| Sofia | Rome, Italy | Castle and history expert |
| Noah | Nairobi, Kenya | Maps and measuring |
| Aisha | Mumbai, India | Sketch artist, counts diagonals |
| Carlos | Mexico City, Mexico | Tile and mosaic designer |
| Yuki | Kyoto, Japan | Wood-pattern craftsperson |
| Priya | Singapore | Algebra whiz |
| Fatima | Cairo, Egypt | Giza finale guide |
| Diego | Rio de Janeiro, Brazil | Football-pattern designer |
| Chloe | Wellington, New Zealand | Extra name for word problems |
| Ravi | Bengaluru, India | Extra name for word problems |

**Mascot:** **Polly**, a friendly pentagon-shaped robot with a protractor visor and a compass-needle antenna.
Mood states: `idle | curious | happy | thinking | celebrating | encouraging`.

### 6.2 The Plot

The Global Shape Architects, ten friends who meet online from ten countries, are designing the **World Shape Expo**, a park where every building and garden is built from polygons. Days before the opening, a **blueprint storm** sweeps through the video-call studio and wipes every angle and measurement off the plans. The only way to restore them is to rediscover the rules that all polygons follow. Each world on the map is one blueprint to rescue; the final blueprint, the Grand Gate, is a mixed challenge.

### 6.3 Phase 1 — Wonder Script (narrated; exact text)

| # | Style | Text |
|---|---|---|
| W1 | `thinking` | Mike is designing a brand new stop sign for his town. |
| W2 | `question` | It has eight equal sides, and every corner must be cut at exactly the same angle. How big is each corner? |
| W3 | `encouragement` | Let's discover the secret rules that every polygon follows! |

(Answer for the teacher: 135°. Revealed later, in Station 4.)

### 6.4 Phase 2 — Story Panels (narrated; exact text)

| Panel | Visual | Style | Text |
|---|---|---|---|
| 1 | World map; ten pins light up | `statement` | John, Mike, Sarah, Emma, Liam, Sofia, Noah, Aisha, Carlos, and Yuki are the Global Shape Architects, a club of friends who meet online from ten different countries. |
| 2 | Park plan with polygon-shaped buildings | `statement` | They are planning the World Shape Expo, a park where every building, garden, and gate is shaped like a polygon. |
| 3 | Storm swirls; angles float off blueprints | `emphasis` | Suddenly, a blueprint storm swirls through the studio, and every plan loses its angles and numbers! |
| 4 | Castel del Monte octagon plan, Sofia pointing | `statement` | Sofia in Rome remembers an eight-sided castle. If they learn how the angles inside a polygon add up, they can rebuild its plan. |
| 5 | Yuki's hexagon screen; Aisha's pentagon with diagonals | `statement` | Yuki in Kyoto spots hexagon patterns in a wooden screen, and Aisha in Mumbai sketches a pentagon and draws every diagonal she can find. |
| 6 | All ten avatars around a glowing blueprint | `emphasis` | Every corner, every side, and every diagonal follows a rule. Find the rules, and the blueprints come back to life! |

Key vocabulary (polygon, angle, diagonal) is highlighted inside the on-screen text when narrated.

**Illustrations.** The Grade 5 reference repo stores illustration images at the repo root. This module will store them under `public/assets/images/story/` as WebP, one per panel, plus a world-map background.

---

## 7. Phase 3 — Simulation Design: Learn & Discover

### 7.1 Station Structure (applies to all six stations)

Every station has three steps, in order:

1. **LEARN** — a short animated concept card (≤ 3 sentences of narrated text, one diagram). Example: "Pick one corner and draw lines to every other corner. This cuts the polygon into triangles."
2. **EXPLORE** — the interactive simulation. Students must perform a minimum number of meaningful interactions (the **interaction gate**) before the check-in unlocks, so students cannot skip straight to the answer.
3. **CHECK-IN** — three randomly generated mini-questions on that station's rule. 2 of 3 correct completes the station. No XP penalty; a miss triggers a guided hint, then a retry with new numbers.

Station completion is saved. All six must be complete to unlock Play.

### 7.2 Station 1 — "Triangle Slicer" (Triangulation → angle sum)

**Learn:** Every polygon can be cut into triangles by drawing diagonals from one vertex. Each triangle holds 180°.

**Explore (Concrete → Pictorial):**
- A polygon with a slider for *n* (3–12) and draggable vertices
- Button "Slice it!" animates diagonals from vertex A and colours each triangle
- Live panel: `Number of triangles = n − 2`, `Angle sum = (n − 2) × 180°`
- A "Measure" toggle shows each interior angle on the shape and their running total (always matches the formula)
- A prediction step: before revealing, the student types a guess for the angle sum of the current shape

**Interaction gate:** slice at least 4 different values of *n*, and drag at least one vertex (to see that the total does not change).

**Check-in examples (random):** angle sum of a given *n*-gon; how many triangles; "Does the angle sum change if I drag a vertex?"

### 7.3 Station 2 — "Exterior Angle Walk" (Exterior-angle sum = 360°)

**Learn:** If you walk around a polygon and turn at each corner, the total turning is one full circle, 360°.

**Explore:**
- A small avatar (one of the characters) walks along the edges of a polygon; at each vertex it pauses and turns, and the turn is drawn as a coloured exterior-angle arc
- Student can press "Next corner" or let it auto-walk
- A growing "turn counter" ring fills up to 360°
- Toggle between regular and irregular polygons, and between convex shapes with 3–12 sides: the total is always 360°
- A second panel shows the exterior angles being "gathered" at one point, forming a full circle

**Interaction gate:** complete the walk on at least 3 different polygons, including one irregular.

**Check-in examples:** each exterior angle of a regular pentagon; the missing exterior angle of a pentagon given four; "At a vertex, interior + exterior = ?"

### 7.4 Station 3 — "Diagonal Detective" (Diagonals)

**Learn:** A diagonal joins two vertices that are not next to each other.

**Explore:**
- Tap two vertices to draw a diagonal; the counter shows how many have been found
- The "Auto-reveal" button shades the remaining ones
- A growing table fills as the student moves through *n* = 3…10: `n | diagonals from one vertex (n − 3) | total diagonals`
- A guided discovery: "Each vertex has *(n − 3)* diagonals. There are *n* vertices. But each diagonal was counted twice…" leading to `n(n − 3) ÷ 2`

**Interaction gate:** find all diagonals by hand on a pentagon and a hexagon, and complete the table up to *n* = 8.

**Check-in examples:** diagonals from one vertex of a nonagon; total diagonals of a decagon; reverse (number of diagonals → n) is reserved for Play.

### 7.5 Station 4 — "Regular Shape Builder" (Regular polygons)

**Learn:** A regular polygon has equal sides and equal angles. So one angle = total ÷ n.

**Explore:**
- A regular polygon with an *n* slider (3–12 and a few larger values such as 15, 18, 20, 24)
- Live readouts: interior angle sum, **each interior angle**, **each exterior angle**, and a check that interior + exterior = 180°
- "Make it irregular" button: sides/angles can be dragged unequal; the "each angle" readout greys out, showing that the formula only applies to **regular** polygons
- A **mystery sign** mini-task closes the loop with the Wonder hook: "Set the stop sign to 8 sides. What is each corner?" → 135°

**Interaction gate:** visit at least 5 values of *n*, toggle regular/irregular once, and answer the stop-sign prompt.

**Check-in examples:** each interior angle of a regular hexagon; each exterior angle of a regular decagon; find *n* when each exterior angle is 40°.

### 7.6 Station 5 — "Convex or Concave Sorter" (Shape classification)

**Learn:** In a convex polygon, every diagonal stays inside, and every interior angle is less than 180°. A concave polygon has at least one reflex angle (more than 180°).

**Explore:**
- A set of polygons to drag into **Convex** or **Concave** bins
- A "line test": the student drags a line segment between two points of the shape; if part of it leaves the shape, the polygon is concave
- A **vertex pusher**: drag one vertex inward until the shape turns concave; the angle readout shows the reflex angle (> 180°) and a glowing indicator appears
- A second bin set sorts by **regular / irregular**

**Interaction gate:** correctly sort at least 6 shapes and use the vertex pusher once.

**Check-in examples:** "Is this polygon convex or concave?"; identify the reflex vertex; "Does the angle-sum rule still work for concave polygons?" (yes).

### 7.7 Station 6 — "Tiling Table" (Tessellation, application)

**Learn:** Polygons tessellate if the angles around each point add up to exactly 360°.

**Explore:**
- A point surrounded by empty wedges; students drag regular polygons (triangle, square, pentagon, hexagon, octagon, dodecagon) around it
- A running total of the angles at the point (e.g. 120° + 120° + 120° = 360° ✔)
- A red "gap or overlap" warning appears if the total is not 360°
- A final challenge: combine two shapes (e.g. octagon + octagon + square = 135° + 135° + 90° = 360°)
- Link back to the story: honeycomb-style hexagon floors, mosaic tiles

**Interaction gate:** successfully tile around a point at least twice using single-shape tilings and once using a two-shape combination.

**Check-in examples:** "Can regular pentagons tile a floor on their own?" (No: 108° does not divide 360°); "How many regular hexagons meet at a point?" (3).

### 7.8 Feedback in Simulation Stations

- Polly reacts with a mood change to each completed station
- Correct check-in: bounce animation, celebration audio
- Incorrect: gentle shake + hint overlay highlighting the relevant part of the diagram
- Everything narrated by Alice (instruction and feedback lines only, never titles)

---

## 8. Phase 4 — Practice: Randomly Generated Question Bank

### 8.1 Core Principle: Generators, Not Fixed Questions

Unlike a static bank, **every practice question is produced by a parametric generator** at session start. A generator picks random numbers, a random character name and city, a random real-world context, and shuffles the answer options. Answers are computed by code, so correctness is guaranteed and the number of possible questions is far larger than 100.

**Randomisation requirements:**

| Requirement | Detail |
|---|---|
| Per-session seed | A new random seed is created for every session; the seed is logged so a reported question can be reproduced |
| Randomised parameters | Number of sides, angle values, unknown position, names, cities, contexts, wording template |
| Randomised options | Option order shuffled; distractors generated from common misconceptions |
| No repeats in a session | Each question has a signature (type + parameters); duplicates are rejected and regenerated |
| Prefer unseen across sessions | The last 200 signatures are kept in `localStorage`; new questions avoid them where possible |
| Valid by construction | Generators only output geometrically valid values (e.g. regular-polygon angles that give an integer *n*) |
| Difficulty ramp | World 1 is easiest; World 10 is hardest |

### 8.2 Question Types (12)

| ID | Type | Example (illustrative; numbers are random each time) |
|---|---|---|
| G1 | Name the polygon / count vertices & sides | A shape has 9 sides. What is it called? |
| G2 | Interior-angle sum | What is the sum of the interior angles of a 12-sided polygon? |
| G3 | Missing interior angle | Five angles of a hexagon are 110°, 125°, 130°, 115°, 120°. Find the sixth. |
| G4 | Each interior angle of a regular polygon | Find each interior angle of a regular decagon. |
| G5 | Each exterior angle of a regular polygon | Find each exterior angle of a regular 18-sided polygon. |
| G6 | Find *n* from an exterior angle | Each exterior angle of a regular polygon is 24°. How many sides? |
| G7 | Find *n* from an interior angle or angle sum | The interior angles of a polygon add up to 2340°. How many sides? |
| G8 | Diagonals | How many diagonals does a polygon with 12 sides have? (also: from one vertex; reverse: 35 diagonals → n) |
| G9 | Algebraic angles | The angles of a pentagon are x + 30, 2x + 20, 3x + 10, x + 60 and 2x + 60 (all in degrees). Find x. |
| G10 | Convex / concave and reflex angles | Is this polygon convex or concave? Which vertex is reflex? |
| G11 | True or false with reasoning | "Every polygon with all angles equal is regular." True or false? Pick the reason. |
| G12 | Multi-step word problem and tessellation | Sarah tiles a floor with regular octagons. Will they fit together without gaps? Why? |

### 8.3 Questions per World and Difficulty

Each world has 10 slots. The table shows the **type pool** and **difficulty mix** for each world; the generator fills each slot with a randomly chosen type from the pool.

| World | Landmark theme | Focus | Type pool | Difficulty mix (E / M / H) |
|---|---|---|---|---|
| 1 | Washington, D.C. — **Pentagon Plaza** | Naming, sides, regular vs irregular | G1, G11 | 8 / 2 / 0 |
| 2 | Northern Ireland — **Giant's Causeway Stones** | Angle sum, triangulation | G1, G2, G11 | 7 / 3 / 0 |
| 3 | Agra, India — **Marble Court** | Missing interior angle | G2, G3 | 6 / 4 / 0 |
| 4 | Italy — **Castel del Monte Tower** | Regular polygon interior angles | G3, G4, G7 | 5 / 4 / 1 |
| 5 | Spain — **Alhambra Tile Hall** | Tessellation | G4, G5, G12 | 4 / 5 / 1 |
| 6 | Japan — **Kyoto Kumiko Workshop** | Exterior angles | G5, G6, G11 | 3 / 5 / 2 |
| 7 | South Africa — **Cape Town Star Fort** | Diagonals | G8, G3, G6 | 2 / 6 / 2 |
| 8 | Iceland — **Reykjavik Glass Hall** | Find *n* | G6, G7, G8 | 1 / 6 / 3 |
| 9 | Brazil — **Rio Football Studio** | Algebraic angles | G9, G3, G7 | 0 / 5 / 5 |
| 10 | Egypt — **Giza Grand Gate** | Mixed, concave, multi-step | G3, G8, G9, G10, G12 | 0 / 3 / 7 |

> Landmark names are design themes for the world map. A content reviewer should confirm each real-world fact before publishing (for example, whether a specific monument is truly octagonal or hexagonal), and word problems should say "inspired by" where the link is loose.

### 8.4 Difficulty Parameter Ranges

| Difficulty | n range | Angle values | Other rules |
|---|---|---|---|
| Easy (E) | 3–8 | Multiples of 5 or 10, one unknown | Regular polygons only from the integer-angle set {3, 4, 5, 6, 8, 9, 10, 12} |
| Medium (M) | 5–12 | Multiples of 5, unknown may be reflex in concave cases | Regular polygons up to n = 20; reverse questions (find n) |
| Hard (H) | 6–20 | Algebraic expressions; two-step logic | Combine two rules (e.g. interior angle → find n → count diagonals) |

### 8.5 Sample Generated Questions (all verified)

| Type | Question | Answer | Why |
|---|---|---|---|
| G3 | Five angles of a hexagon are 110°, 125°, 130°, 115°, 120°. Find the sixth. | 120° | (6 − 2) × 180 = 720; 720 − 600 = 120 |
| G6 | Each exterior angle of a regular polygon is 24°. How many sides? | 15 | 360 ÷ 24 = 15 |
| G7 | Each interior angle of a regular polygon is 156°. How many sides? | 15 | exterior = 24°, 360 ÷ 24 = 15 |
| G7 | The interior angles of a polygon add up to 2340°. How many sides? | 15 | 2340 ÷ 180 = 13; n = 13 + 2 |
| G8 | How many diagonals does a 12-sided polygon have? | 54 | 12 × 9 ÷ 2 |
| G8 (reverse) | A polygon has 35 diagonals. How many sides? | 10 | n(n − 3) = 70 → n = 10 |
| G9 | Pentagon angles: x + 30, 2x + 20, 3x + 10, x + 60, 2x + 60. Find x. | 40 | 9x + 180 = 540 |
| G12 | Can regular octagons alone tile a floor? | No | 135° does not divide 360° |
| G12 | Which pair fills a point exactly: two octagons + one square? | Yes | 135 + 135 + 90 = 360 |

### 8.6 Distractors (Misconception-Based)

Wrong options are built from real student errors, not random numbers:

- Using `n × 180°` instead of `(n − 2) × 180°`
- Using `(n − 1) × 180°`
- Using `180° ÷ n` for exterior angles
- Dividing the angle sum by (n − 2) instead of n
- Counting `n(n − 3)` without dividing by 2
- Forgetting the reflex angle (giving 360° − angle)
- Off-by-one slips for *n*

Every question's options are 4 unique values, with exactly one correct.

### 8.7 Question Formats

- **Multiple choice (4 options)** — the default
- **Numeric entry** — for around 20% of Medium/Hard questions (large number pad)
- **True/False + reason picker** — G11
- **Tap-the-vertex** — G10 reflex-angle identification
- **Schematic diagram** — marked "Not drawn to scale" where exact shapes cannot match random angle values

### 8.8 Global Context for Word Problems

**Names:** John, Mike, Sarah, Emma, Liam, Sofia, Noah, Aisha, Carlos, Yuki, Priya, Fatima, Diego, Chloe, Ravi (name and city always consistent with the cast table)

**Contexts:** road signs, tile floors, honeycomb, garden beds, stained-glass windows, football panels, board games, kites, castle towers, park fences, mosaic walls

**Language:** plain, short, one idea per sentence; no idioms that fail to translate.

---

## 9. Gamification Design

### 9.1 Reward System

- **Stars (⭐):** earned per world (10 questions): ≥ 9 correct = 3 stars, ≥ 7 = 2 stars, **≥ 6 = 1 star** (also the unlock gate)
- **XP:** 10 XP correct on 1st attempt | 7 XP on 2nd | 5 XP if a hint was used
- **Streak 🔥:** consecutive correct answers; **+5 XP** per correct answer when streak ≥ 5
- **Station XP:** 20 XP for completing a simulation station, +10 XP bonus for a perfect check-in

> The Grade 5 reference PRD states the unlock gate as 6/10 while its TRD code unlocks at 5/10. This module uses **6/10 everywhere**, with a single constant in code.

### 9.2 Badges

| Badge | Condition |
|---|---|
| 🏅 **Blueprint Rescuer** | Complete Wonder + Story |
| 🥈 **Angle Architect** | Complete all 6 simulation stations |
| 🥇 **Polygon Champion** | Score ≥ 80% across the 100 Play questions |
| 💎 **Perfect Plan** | 10/10 in any world |
| 🔥 **Streak Star** | 10 consecutive correct answers |
| 🌍 **Global Shape Architect** | Complete all 6 phases |
| 🎯 **Sharp Eye** | Pass all six station check-ins with no wrong answers |
| 🕵️ **Diagonal Detective** | Answer 5 diagonal questions correctly |
| 🧩 **Concave Catcher** | Answer 5 convex/concave questions correctly |

### 9.3 Feedback Mechanics (Encouragement-First)

**✅ Correct:** bounce animation, Polly happy, XP floats up, streak increments, short celebration line.

**❌ Attempt 1:** gentle shake + hint 1 (points to the relevant rule, e.g. "How many triangles fit inside this polygon?")

**❌ Attempt 2:** stronger shake + hint 2 (a worked partial step with the formula filled in)

**❌ Attempt 3:** the answer is revealed with an animated step-by-step explanation (Polly explains), read aloud. **No score penalty, and no negative scoring anywhere.**

### 9.4 World Map

A horizontally scrolling map with 10 landmark nodes, lock icons, star ratings, and a path that lights up as worlds are conquered. Three stars in a world unlocks a hidden **Bonus Blueprint** (3 extra randomly generated questions).

### 9.5 Mascot — Polly

Appears in Wonder, Story, Simulation feedback, Play feedback, and Reflect. Reactions are tied to correct answers, badge unlocks, streak milestones and world completion. All mascot speech uses the Alice voice.

---

## 10. Audio & Narration Design

Fully aligned with the provided `audio_generation_pipeline.md`.

### 10.1 Pipeline Summary

- **Voice provider:** ElevenLabs only (no browser speech-synthesis fallback)
- **Voice:** Alice, ID `Xb7hH8MSUJpSbSDYk0k2`, model `eleven_multilingual_v2`
- **Pre-generation:** `scripts/generate_audio.js` writes static `.mp3` files to `public/assets/audio/` and auto-generates `src/utils/audioMap.js`
- **Dynamic fallback:** text not in `audioMap` is requested on demand
- **Cleanup:** `scripts/clean_audio.js` removes orphaned files
- **Queue and preload:** `narrate(segments)` plays sequentially and preloads segment *i + 1* while *i* plays

### 10.2 Content Policy — Paragraphs & Questions ONLY

> Audio is generated **only** for paragraph/story text, instructions, feedback, and question text. **Titles, headings, world names, station names and labels are never narrated.**

### 10.3 Speech Styles

Same table as the pipeline file:

| Style | Stability | Similarity Boost | Style | Speaker Boost | Used for |
|---|---|---|---|---|---|
| `celebration` | 0.12 | 0.45 | 0.75 | ✅ | Badges, world complete |
| `encouragement` | 0.16 | 0.50 | 0.65 | ✅ | Correct-answer feedback, hooks |
| `question` | 0.20 | 0.55 | 0.55 | ✅ | Questions |
| `emphasis` | 0.16 | 0.50 | 0.60 | ✅ | Key vocabulary and story beats |
| `thinking` | 0.24 | 0.60 | 0.35 | ✅ | Wonder lines, hints, reflection |
| `statement` / `instruction` | 0.20 | 0.55 | 0.50 | ✅ | Story narration, station instructions |

### 10.4 Two Audio Tiers

Because practice questions are randomly generated, they cannot all be pre-recorded. Audio is split into two tiers:

| Tier | Content | How it is produced |
|---|---|---|
| **Static (pre-generated)** | Wonder, Story, Learn cards, station instructions, station feedback, hints templates with no numbers, badge lines, reflect lines, generic correct/incorrect lines | Offline script → `.mp3` → `audioMap`; zero latency |
| **Dynamic (generated on demand)** | Randomised practice-question text and explanations | Server proxy → ElevenLabs → cached by text hash; next question is prefetched while the current one is on screen |

**Cost and latency controls (required):**
- Practice-question audio is triggered by a visible **🔊 Listen** button, with an **Auto-read** setting (on by default for the first 3 questions of each world, user-adjustable)
- The server proxy caches every generated clip by hash of `(text, style)`, so each unique sentence is generated once for all users
- Numbers are converted to spoken words by a deterministic `speakify()` function (e.g. `135°` → "one hundred thirty-five degrees") so equal questions share cache entries

### 10.5 Narration Scripts (additional static lines)

**Learn cards (style `instruction`)**
> "Pick one corner and draw lines to every other corner. Watch the polygon split into triangles!"
> "Walk around the shape and turn at every corner. How much do you turn in total?"
> "A diagonal joins two corners that are not next to each other. Can you find them all?"
> "A regular polygon has equal sides and equal angles. So every angle is the same size!"
> "If a polygon caves inwards, we call it concave. If it bulges outwards everywhere, it is convex."
> "Shapes fit together without gaps when the angles around a point add up to three hundred sixty degrees."

**Feedback**
> celebration: "Amazing! You found the rule! You are a true shape architect!"
> encouragement: "Not quite! Let's look at the shape again."
> thinking: "Watch the angles closely. Can you count the triangles with me?"

**Reflect (style `thinking`)**
> "What an adventure! Can you tell me one rule about polygons that surprised you?"
> "Now it is your turn. Can you design a polygon with the angles you choose?"

**Lesson complete (style `celebration`)**
> "Lesson complete! You are a Global Shape Architect!"

### 10.6 Parity Rule

- **Static content:** strict 1:1 — the string on screen, in `narration.js`, and in `generate_audio.js` must match exactly (same words, punctuation, capitalisation).
- **Dynamic content:** the on-screen text is the source of truth; the narrated text is the output of `speakify(onScreenText)`, a deterministic, tested transform. This is the only intentional difference from the strict-parity rule in the pipeline file, since numerals and symbols such as `135°` must be read as words.

---

## 11. UX & Visual Design Requirements

### 11.1 UI Fidelity Rule

The UI must **strictly follow** the QuadQuest reference (`g8-quadrilateral.vercel.app`) and the Grade 5 repo. Because the QuadQuest page is rendered client-side and could not be fully inspected for this document, UI fidelity is controlled by a **parity checklist** that the design/dev team completes against live screenshots before build sign-off:

| Item to match | How to verify |
|---|---|
| Colour palette, gradients and card styles | Eyedropper from the live reference site → token file |
| Typography (family, weights, sizes) | Inspect computed styles on the live site |
| Top bar / main area / bottom bar / side phase map layout | Side-by-side screenshots at 375, 768, 1280 px |
| Phase transitions and animation timing | Screen recording comparison |
| Mascot placement and speech-bubble style | Visual diff |
| World-map component style | Visual diff |
| Page title / meta | Title pattern `PolyQuest · Grade 8 Polygons`, with a description in the same voice as QuadQuest's |

Known details of the reference that are carried over:
- Page title format: `<Name> · Grade 8 <Topic>`
- A named academy/world setting with a mission-style pitch
- Mobile viewport configured for full-screen app feel (`viewport-fit=cover`)

> **Intentional deviation (accessibility):** the reference page disables pinch-zoom (`maximum-scale=1, user-scalable=no`). This module keeps zoom enabled, because blocking zoom fails WCAG 2.2 SC 1.4.4 and hurts students with low vision. The visual design is otherwise unchanged.

### 11.2 Visual Theme

- **Brand:** Intellia — Think. Explore. Become.
- **Typography:** rounded and playful (Nunito / Fredoka), unless the live reference shows otherwise
- **Illustration:** cartoon-style, inclusive characters; landmark backdrops drawn as simple vector scenes
- **Polygon rendering:** crisp SVG; each world has its own accent colour; angle arcs colour-coded (interior = blue, exterior = orange, reflex = red, diagonal = purple)
- **Dark/light:** light theme by default, matching the reference

### 11.3 Layout Structure (mirrors Grade 5 reference)

- **Top bar:** Intellia logo | lesson title | 6-phase dot tracker
- **Main area:** phase content, responsive, smooth transitions
- **Bottom bar:** XP | stars | streak fire | navigation arrows | audio toggle
- **Sidebar:** hidden on mobile; vertical phase map on tablet and up

### 11.4 Core Visual Component — `PolygonCanvas`

Used throughout all phases:
- SVG polygon with draggable vertices (pointer events, touch-friendly)
- Optional overlays: interior angle arcs and values, exterior angle arcs, diagonals, triangulation fill, vertex labels A, B, C…
- Live numeric readouts that update as the shape changes
- Smooth transitions when *n* changes (vertices glide to new positions)

### 11.5 Accessibility

- Touch targets ≥ 44 × 44 px
- WCAG 2.2 AA contrast; never colour alone (shapes and labels back up colour)
- Full keyboard path: vertex selection and nudging with arrow keys, Enter to confirm
- Every drag interaction has a tap/keyboard alternative
- All narrated text is also on screen (captions); audio can be turned off at any time
- `prefers-reduced-motion` respected (animations replaced with simple fades)
- No mandatory time pressure
- Screen-reader descriptions for diagrams (e.g. "Hexagon with angles 120, 120, 120, 120, 120 and a missing sixth angle")

### 11.6 Responsive Design

- Primary: desktop (1024 px+) and tablet (768 px+), classroom context
- Tertiary: mobile (375 px+), stacked single-column; simulations reflow with controls below the canvas

---

## 12. Content Requirements

### 12.1 Simulation Visuals
- Six simulation components built on the shared `PolygonCanvas` (Section 11.4)
- Live formula panels that show symbolic and numeric forms side by side
- Station check-ins reuse the same generators as Play, restricted to that station's rule

### 12.2 Question Generation Coverage
- 12 generator types (Section 8.2), each with Easy / Medium / Hard parameter ranges
- Parameter space is large enough that 100 questions per session do not repeat (minimum 1,500 distinct signatures per type across difficulties; verified by a test)
- Every generator has an independent solver used in automated tests to double-check the computed answer

### 12.3 Word-Problem Formats

**Design:** "[Name] in [City] is designing a [object]. It is a regular polygon with [n] sides. How large is each interior angle?"

**Reverse:** "Each exterior angle of [Name]'s [object] is [e]°. How many sides does it have?"

**Tiling:** "[Name] wants to tile a [floor/wall] with regular [shape]s. Will they fit together without gaps? Explain."

**Multi-step:** "A regular polygon has an interior angle of [a]°. How many diagonals does it have?"

---

## 13. Success Criteria (v1.0)

| Criterion | Target |
|---|---|
| All 6 phases navigable end to end | ✅ Required |
| All 6 simulation stations functional with interaction gates | ✅ Required |
| Play locked until all stations complete | ✅ Required |
| 100 random questions per session, 0 repeats in a session | ✅ Required |
| Every generated answer verified by an independent solver in tests | ✅ Required |
| Gamification (XP, stars, 9 badges, streak) working | ✅ Required |
| 10-world progression with a 6/10 unlock gate | ✅ Required |
| ElevenLabs audio plays for all static narration | ✅ Required |
| Dynamic question audio works with caching and prefetch | ✅ Required |
| Mobile, tablet and desktop layouts | ✅ Required |
| UI parity checklist (Section 11.1) signed off | ✅ Required |
| Loads in < 3 s on a mid-range device | ✅ Required |
| WCAG 2.2 AA | ✅ Required |
| Hosted at the agreed Intellia lesson URL | ✅ Required |

---

## 14. Out of Scope (v1.0)

- Teacher dashboard, backend analytics, student accounts or cross-device sync
- Multiplayer or class leaderboards
- Parent report emails and printable worksheets
- Non-Euclidean geometry, polygons on a sphere
- Area and perimeter of polygons (separate lessons)
- Coordinate-plane polygon problems and transformations
- Circles and 3D solids
- Languages other than English (the pipeline is built so that a translation layer can be added later)

---

## 15. Risks & Open Items to Confirm

| # | Item | Why it matters | Owner |
|---|---|---|---|
| 1 | Exact Intellia lesson URL/slug, embed method (iframe vs. link), and whether the page template imposes size limits | The path above is an assumption based on the Grade 3 course URL | Intellia platform team |
| 2 | UI parity with the QuadQuest reference | Could only be checked from page metadata; needs live screenshot comparison | Design lead |
| 3 | Standard-code mapping (CCSS, UK NC, CBSE, MOE, Cambridge, ACARA) | Alignment here is by topic; official codes must be checked | Curriculum reviewer |
| 4 | Landmark facts for the 10 worlds | World themes should be fact-checked and worded as "inspired by" if needed | Content reviewer |
| 5 | ElevenLabs cost for dynamic question audio | 100 unique questions per learner can add up | Product owner (use the caching and Listen-button controls in 10.4) |
| 6 | ElevenLabs API key exposure | The pipeline file reads a `VITE_` key in the browser, which would be publicly visible in a production build; production must use the server proxy | Engineering (see TRD) |
| 7 | Child-privacy compliance for 13–14 year olds | Students are minors in most regions; no personal data is collected in v1.0 | Legal / product |
| 8 | Story illustrations | Need an art pass (the Grade 5 repo holds generated PNGs at its root) | Art / design |

---

**Document Version:** 1.0 | October 2026
**Product:** Intellia SG — Grade 8 Math, Properties of Polygons
**Lesson Title:** PolyQuest — Properties of Polygons
**Curriculum:** Global Grade 8 Mathematics (UK NC KS3, CBSE/NCERT Class 8, Singapore MOE, Cambridge Lower Secondary, Australian Curriculum, Common Core cross-referenced by topic)
**Reference UI:** <https://g8-quadrilateral.vercel.app/>
**Reference Repo:** <https://github.com/p1pachare-cloud/Grade5-Time-Intervals>
**Audio Pipeline:** ElevenLabs (Alice, `Xb7hH8MSUJpSbSDYk0k2`, `eleven_multilingual_v2`) — per `audio_generation_pipeline.md`
**Target Page Family:** <https://intelliasg.com/courses/grade-3-math> (Grade 8 path to be confirmed)
