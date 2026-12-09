import { useEffect, useState } from "react";
import { HttpStatusCode } from "axios";
import { ArrowUpRight, FileText } from "lucide-react";
import { getResume } from "../../Services/ApplicationServices";
import type { Application } from "../../Services/Types";

function ApplicationResumeSection({ application }: { application?: Application }) {
  const [resume, setResume] = useState<{ id: string; attempt: number; url?: string; error?: boolean }>();
  const [attempt, setAttempt] = useState(0);
  const applicationId = application?.id;
  const activeResume = resume?.id === applicationId && resume?.attempt === attempt ? resume : undefined;
  const url = activeResume?.url;
  const error = activeResume?.error;
  const loading = Boolean(applicationId && !activeResume);

  useEffect(() => {
    if (!applicationId) return;

    let cancelled = false;
    let objectUrl: string | null = null;

    const fetchUrl = async () => {
      try {
        const response = await getResume(applicationId);
        if (cancelled) return;
        if (response?.status === HttpStatusCode.Ok) {
          objectUrl = URL.createObjectURL(response.data);
          setResume({ id: applicationId, attempt, url: objectUrl });
        } else {
          setResume({ id: applicationId, attempt, error: true });
        }
      } catch {
        if (!cancelled) setResume({ id: applicationId, attempt, error: true });
      }
    };

    void fetchUrl();
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [applicationId, attempt]);

  return (
    <div className="space-y-3 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="hp-heading text-lg">Candidate résumé</h2>
        {url && !error && <a href={url} target="_blank" rel="noopener noreferrer" className="hp-secondary">Open PDF <ArrowUpRight size={14} aria-hidden="true" /></a>}
      </div>
      {loading && <div role="status" className="flex min-h-44 items-center justify-center rounded-lg border border-[var(--hp-line)] bg-[var(--hp-canvas)] text-sm text-[var(--hp-muted)]">
        Loading résumé…
      </div>}
      {error && (
        <div role="alert" className="flex min-h-44 flex-col items-center justify-center gap-3 rounded-lg border border-[var(--hp-line)] bg-[var(--hp-canvas)] p-4 text-sm">
          <p className="inline-flex items-center gap-2"><FileText size={17} aria-hidden="true" /> Could not load the résumé.</p>
          <button type="button" className="hp-secondary" onClick={() => setAttempt((previous) => previous + 1)}>Try again</button>
        </div>
      )}
      {url && !error && (
        <iframe
          src={`${url}#toolbar=0&navpanes=0&view=FitH`}
          title="Candidate résumé PDF"
          className="h-[65svh] min-h-72 w-full rounded-lg border border-[var(--hp-line)] bg-[var(--hp-canvas)]"
        />
      )}
    </div>
  );
}

export default ApplicationResumeSection;
