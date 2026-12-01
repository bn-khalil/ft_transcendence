export function showUploadComplete(setProgress: (progress: number) => void) {
  setProgress(1);
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  return new Promise<void>((resolve) => window.setTimeout(resolve, reducedMotion ? 250 : 650));
}
