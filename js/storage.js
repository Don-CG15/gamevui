// Best scores kept in the browser. Any storage error just means no saved score.
window.Best = {
  get(key) {
    try {
      const value = Number(localStorage.getItem(`gamevui.best.${key}`));
      return Number.isFinite(value) ? value : 0;
    } catch {
      return 0;
    }
  },
  /** Saves `score` when it beats the stored one (`lowerIsBetter` for counts like guesses). */
  offer(key, score, lowerIsBetter = false) {
    const old = this.get(key);
    const better = old === 0 || (lowerIsBetter ? score < old : score > old);
    if (!better) return false;
    try {
      localStorage.setItem(`gamevui.best.${key}`, String(score));
    } catch {
      return false;
    }
    return true;
  },
};
