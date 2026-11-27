const STORAGE_KEY = "pulau-bentuk-progress-v1";

export const INITIAL_PROGRESS = {
  playerName: "Rizki",
  coins: 0,
  diamonds: 0,
  score: 0,
  stars: 0,
  xp: 0,
  playerLevel: 1,
  bestLevels: {},
  completedLevels: [],
  collection: [],
};

function normalizeProgress(value) {
  if (!value || typeof value !== "object") return { ...INITIAL_PROGRESS };

  const completedLevels = Array.isArray(value.completedLevels)
    ? [...new Set(value.completedLevels.filter(
        (id) => Number.isInteger(id) && id >= 1 && id <= 30
      ))].sort((a, b) => a - b)
    : [];

  return {
    ...INITIAL_PROGRESS,
    ...value,
    coins: Math.max(0, Number(value.coins) || 0),
    diamonds: Math.max(0, Number(value.diamonds) || 0),
    score: Math.max(0, Number(value.score) || 0),
    stars: Math.max(0, Number(value.stars) || 0),
    xp: Math.max(0, Number(value.xp) || 0),
    playerLevel: Math.max(1, Number(value.playerLevel) || 1),
    bestLevels: value.bestLevels && typeof value.bestLevels === "object" ? value.bestLevels : {},
    completedLevels,
    collection: Array.isArray(value.collection) ? [...new Set(value.collection)] : [],
  };
}

export function loadProgress() {
  if (typeof window === "undefined") return { ...INITIAL_PROGRESS };

  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return saved ? normalizeProgress(JSON.parse(saved)) : { ...INITIAL_PROGRESS };
  } catch {
    return { ...INITIAL_PROGRESS };
  }
}

export function saveProgress(progress) {
  const normalized = normalizeProgress(progress);

  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
    } catch {
      // Aplikasi tetap dapat berjalan meskipun penyimpanan browser tidak tersedia.
    }
  }

  return normalized;
}

export function isLevelUnlocked(levelId, progress) {
  if (!Number.isInteger(levelId) || levelId < 1 || levelId > 30) return false;
  if (levelId === 1) return true;

  return progress.completedLevels.includes(levelId - 1);
}

export function completeLevel(progress, levelId, reward = {}) {
  if (!isLevelUnlocked(levelId, progress)) return normalizeProgress(progress);

  const alreadyCompleted = progress.completedLevels.includes(levelId);
  if (alreadyCompleted) return normalizeProgress(progress);

  let xp = progress.xp + Math.max(0, Number(reward.xp) || 0);
  let playerLevel = progress.playerLevel;
  while (xp >= 100) {
    xp -= 100;
    playerLevel += 1;
  }

  const starsEarned = Math.max(0, Number(reward.stars) || 0);
  return normalizeProgress({
    ...progress,
    completedLevels: [...progress.completedLevels, levelId],
    coins: progress.coins + Math.max(0, Number(reward.coins) || 0),
    diamonds: progress.diamonds + Math.max(0, Number(reward.diamonds) || 0),
    score: progress.score + Math.max(0, Number(reward.score) || 0),
    stars: progress.stars + starsEarned,
    xp,
    playerLevel,
    bestLevels: { ...progress.bestLevels, [levelId]: Math.max(progress.bestLevels?.[levelId] || 0, starsEarned) },
    collection: [...new Set([...(progress.collection || []), ...(Array.isArray(reward.collection) ? reward.collection : [])])],
  });
}

export function getProgressSummary(progress) {
  const completed = progress.completedLevels.length;

  return {
    completedLevels: completed,
    totalLevels: 30,
    percentage: Math.round((completed / 30) * 100),
    unlockedLevels: Math.min(30, completed + 1),
  };
}
