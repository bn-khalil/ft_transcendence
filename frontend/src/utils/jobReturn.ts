const returnKey = "hirepath.candidate-job-return";
const jobId = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

export function isJobOfferId(id?: string): id is string {
  return Boolean(id && jobId.test(id));
}

export function jobSearchReturn(search: string, candidate: boolean) {
  const fallback = candidate ? "/jobs" : "/find-jobs";
  const raw = new URLSearchParams(search).get("from");
  if (!raw?.startsWith("/")) return fallback;
  try {
    const url = new URL(raw, window.location.origin);
    if (url.origin === window.location.origin && ["/jobs", "/find-jobs"].includes(url.pathname)) {
      return fallback + url.search;
    }
  } catch {
    // A link can carry a stale or malformed search path.
  }
  return fallback;
}

function validJobReturn(value: string | null) {
  if (!value?.startsWith("/job/")) return undefined;
  const url = new URL(value, window.location.origin);
  if (url.origin !== window.location.origin || !url.pathname.startsWith("/job/") ||
    !isJobOfferId(url.pathname.slice("/job/".length))) return undefined;
  return url.pathname + url.search;
}

export function candidateJobReturn(searchParams: URLSearchParams) {
  return validJobReturn(searchParams.get("returnTo"));
}

export function rememberCandidateJobReturn(searchParams: URLSearchParams) {
  const destination = candidateJobReturn(searchParams);
  try {
    if (destination) sessionStorage.setItem(returnKey, destination);
    else sessionStorage.removeItem(returnKey);
  } catch {
    // Email sign-in still carries its destination in the URL.
  }
}

export function consumeCandidateJobReturn() {
  try {
    const destination = sessionStorage.getItem(returnKey);
    sessionStorage.removeItem(returnKey);
    return validJobReturn(destination);
  } catch {
    return undefined;
  }
}
