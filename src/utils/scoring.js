export const WORLD_UNLOCK_THRESHOLD = 6;

export function calcXP(attemptNumber = 1, hintsUsed = 0, streak = 0) {
  let base = 0;
  if (attemptNumber === 1 && hintsUsed === 0) {
    base = 10;
  } else if (attemptNumber === 1) {
    base = 5;
  } else if (attemptNumber === 2) {
    base = 7;
  } else {
    base = 0;
  }

  const streakBonus = streak >= 5 && base > 0 ? 5 : 0;
  return base + streakBonus;
}

export function calcStars(correct = 0) {
  if (correct >= 9) return 3;
  if (correct >= 7) return 2;
  if (correct >= WORLD_UNLOCK_THRESHOLD) return 1;
  return 0;
}

export const canUnlockWorld = (score) => score !== null && score >= WORLD_UNLOCK_THRESHOLD;
export const canUnlockNextWorld = canUnlockWorld;

export const calcTotalStars = (scores = []) =>
  scores.reduce((sum, score) => sum + (score !== null ? calcStars(score) : 0), 0);

export function getArchitectTitle(xp = 0) {
  if (xp >= 1000) return 'Grand Master Geometric Architect 🏛️';
  if (xp >= 750) return 'Master Polygon Builder 📐';
  if (xp >= 500) return 'Senior Angle Engineer ⭐';
  if (xp >= 250) return 'Apprentice Blueprint Rescuer 🔍';
  return 'Junior Shape Explorer 🌱';
}
