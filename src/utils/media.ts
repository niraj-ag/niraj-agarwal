/** Keep autoplay off when motion or network data is intentionally limited. */
export function canAutoplayVideo() {
  if (typeof window === "undefined") return false;

  const reducedMotion =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const connection = (
    navigator as Navigator & { connection?: { saveData?: boolean } }
  ).connection;

  return !reducedMotion && !connection?.saveData;
}
