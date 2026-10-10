export const BADGES = [
  {
    id: 'blueprint_rescuer',
    label: '🏅 Blueprint Rescuer',
    description: 'Completed Wonder & Story phases.',
    condition: (s) => Boolean(s.phaseComplete?.wonder && s.phaseComplete?.story),
  },
  {
    id: 'angle_architect',
    label: '🥈 Angle Architect',
    description: 'Completed all 6 simulation stations.',
    condition: (s) => Array.isArray(s.stationsComplete) && s.stationsComplete.length === 6 && s.stationsComplete.every(Boolean),
  },
  {
    id: 'polygon_champion',
    label: '🥇 Polygon Champion',
    description: 'Scored ≥ 80% across the Play question worlds.',
    condition: (s) => totalCorrect(s) >= 80 && Boolean(s.phaseComplete?.practice),
  },
  {
    id: 'perfect_plan',
    label: '💎 Perfect Plan',
    description: 'Scored a perfect 10/10 in any single world.',
    condition: (s) => Array.isArray(s.worldScores) && s.worldScores.some((v) => v === 10),
  },
  {
    id: 'streak_star',
    label: '🔥 Streak Star',
    description: 'Achieved a streak of 10 consecutive correct answers.',
    condition: (s) => (s.maxStreak || 0) >= 10,
  },
  {
    id: 'global_architect',
    label: '🌍 Global Shape Architect',
    description: 'Completed all 6 phases of the lesson.',
    condition: (s) => s.phaseComplete && Object.values(s.phaseComplete).every(Boolean),
  },
  {
    id: 'sharp_eye',
    label: '🎯 Sharp Eye',
    description: 'Passed all 6 station check-ins without errors.',
    condition: (s) => s.stationChecksPerfect && s.stationChecksPerfect.every(Boolean),
  },
  {
    id: 'diagonal_detective',
    label: '🕵️ Diagonal Detective',
    description: 'Answered 5 diagonal questions correctly.',
    condition: (s) => (s.diagonalCorrect || 0) >= 5,
  },
  {
    id: 'concave_catcher',
    label: '🧩 Concave Catcher',
    description: 'Answered 5 convex/concave questions correctly.',
    condition: (s) => (s.convexConcaveCorrect || 0) >= 5,
  },
];

export const totalCorrect = (s) =>
  (s.worldScores || []).reduce((a, v) => a + (v ?? 0), 0);

export function checkBadges(state) {
  const currentBadges = state.badges || [];
  return BADGES.filter(
    (b) => !currentBadges.includes(b.id) && b.condition(state)
  ).map((b) => b.id);
}
