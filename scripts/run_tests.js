import {
  triangleCount,
  interiorSum,
  exteriorSum,
  regularInterior,
  regularExterior,
  diagonalsFromVertex,
  diagonalsTotal,
  nFromInteriorSum,
  nFromExterior,
  nFromRegularInterior,
  nFromDiagonals,
  regularTessellates,
  polygonsAtPoint,
  fillsPoint,
} from '../src/engine/polygonMath.js';

import {
  signedArea,
  interiorAngles,
  exteriorAngles,
  isConvex,
  reflexVertexIndices,
  regularPolygon,
} from '../src/engine/geometry.js';

import { speakify } from '../src/engine/speakify.js';
import { buildSession } from '../src/generators/index.js';
import { passesValidation } from '../src/generators/validate.js';

let passed = 0;
let failed = 0;

function assert(condition, message) {
  if (condition) {
    passed++;
  } else {
    failed++;
    console.error(`❌ FAILED: ${message}`);
  }
}

console.log('🧪 Starting PolyQuest Unit & Generator Tests...\n');

// 1. Math formulas
assert(interiorSum(3) === 180, 'interiorSum(3) === 180');
assert(interiorSum(4) === 360, 'interiorSum(4) === 360');
assert(interiorSum(5) === 540, 'interiorSum(5) === 540');
assert(interiorSum(6) === 720, 'interiorSum(6) === 720');
assert(interiorSum(8) === 1080, 'interiorSum(8) === 1080');
assert(interiorSum(10) === 1440, 'interiorSum(10) === 1440');
assert(interiorSum(12) === 1800, 'interiorSum(12) === 1800');

assert(regularInterior(3) === 60, 'regularInterior(3) === 60');
assert(regularInterior(4) === 90, 'regularInterior(4) === 90');
assert(regularInterior(5) === 108, 'regularInterior(5) === 108');
assert(regularInterior(6) === 120, 'regularInterior(6) === 120');
assert(regularInterior(8) === 135, 'regularInterior(8) === 135');

assert(regularExterior(3) === 120, 'regularExterior(3) === 120');
assert(regularExterior(4) === 90, 'regularExterior(4) === 90');
assert(regularExterior(5) === 72, 'regularExterior(5) === 72');
assert(regularExterior(6) === 60, 'regularExterior(6) === 60');
assert(regularExterior(8) === 45, 'regularExterior(8) === 45');

assert(diagonalsTotal(3) === 0, 'diagonalsTotal(3) === 0');
assert(diagonalsTotal(4) === 2, 'diagonalsTotal(4) === 2');
assert(diagonalsTotal(5) === 5, 'diagonalsTotal(5) === 5');
assert(diagonalsTotal(6) === 9, 'diagonalsTotal(6) === 9');
assert(diagonalsTotal(8) === 20, 'diagonalsTotal(8) === 20');
assert(diagonalsTotal(10) === 35, 'diagonalsTotal(10) === 35');
assert(diagonalsTotal(12) === 54, 'diagonalsTotal(12) === 54');

// Inverse formulas
assert(nFromInteriorSum(1080) === 8, 'nFromInteriorSum(1080) === 8');
assert(nFromExterior(45) === 8, 'nFromExterior(45) === 8');
assert(nFromRegularInterior(135) === 8, 'nFromRegularInterior(135) === 8');
assert(nFromDiagonals(35) === 10, 'nFromDiagonals(35) === 10');

// Tessellation
assert(regularTessellates(3) === true, 'triangles tile');
assert(regularTessellates(4) === true, 'squares tile');
assert(regularTessellates(6) === true, 'hexagons tile');
assert(regularTessellates(5) === false, 'pentagons do not tile alone');
assert(regularTessellates(8) === false, 'octagons do not tile alone');
assert(fillsPoint([8, 8, 4]) === true, '2 octagons + 1 square = 360');

// 2. Geometry
const hex = regularPolygon(6, 200, 200, 100);
const hexAngles = interiorAngles(hex);
const hexSum = hexAngles.reduce((a, b) => a + b, 0);
assert(Math.abs(hexSum - 720) < 1e-4, 'hexagon interior sum ~ 720');
assert(isConvex(hex) === true, 'regular hexagon is convex');

// Concave dart
const dart = [
  { x: 200, y: 50 },
  { x: 350, y: 350 },
  { x: 200, y: 240 }, // reflex vertex
  { x: 50, y: 350 },
];
assert(isConvex(dart) === false, 'dart is concave');
const refs = reflexVertexIndices(dart);
assert(refs.length === 1 && refs[0] === 2, 'reflex index is vertex 2');

// 3. Speakify
assert(speakify('135°').includes('one hundred thirty-five degrees'), 'speakify 135°');
assert(speakify('x + 30').includes('plus thirty'), 'speakify x + 30');

// 4. Question Generator Session Test
console.log('Generating 100 questions session...');
const session = buildSession(42);
assert(session.length === 100, 'session has exactly 100 questions');

const signatures = new Set();
let allValid = true;
session.forEach((q, idx) => {
  signatures.add(q.signature);
  if (!passesValidation(q)) {
    allValid = false;
    console.error(`Invalid question at index ${idx}:`, q);
  }
});

assert(signatures.size === 100, 'all 100 questions in session have unique signatures');
assert(allValid, 'all 100 questions pass validation criteria');

console.log(`\nResults: ${passed} passed, ${failed} failed`);
if (failed > 0) {
  process.exit(1);
} else {
  console.log('🎉 ALL TESTS PASSED!');
}
