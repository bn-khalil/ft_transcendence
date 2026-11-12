import { useEffect, useState } from "react";
import { HttpStatusCode } from "axios";
import { getResume } from "../../Services/ApplicationServices";
import type { Application } from "../../Services/Types";

function ApplicationResumeSection({ application }: { application?: Application }) {
  const [url, setUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!application?.id) return;

    let cancelled = false;
    setUrl(null);
    setError(false); 
    setLoading(true);

    const fetchUrl = async () => {
      try {
        if (!application.id)
            return;
        const response = await getResume(application.id);
        if (!cancelled && response?.status === HttpStatusCode.Ok) {
          setUrl(response.data.url);
        }
      } catch (err) {
        console.error("Failed to load resume url", err);
        if (!cancelled) setError(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchUrl();
    return () => {
      cancelled = true;
    };
  }, [application?.id]);

  return (
    <div className="p-4 w-full">
      <div className="relative w-full h-[75vh] min-h-100 md:h-[85vh] bg-white border border-gray-200 shadow-xs rounded-xs overflow-hidden">

        {loading && (
          <div className="absolute inset-0 flex items-center justify-center text-sm text-gray-500">
            Loading resume...
          </div>
        )}

        {error && (
          <div className="absolute inset-0 flex items-center justify-center p-4 text-sm text-red-500 text-center">
            Could not load the resume.
          </div>
        )}

        {url && !error && (
          <iframe
            src={`${url}#toolbar=0&navpanes=0&view=FitH`}
            title="Applicant Resume"
            className="absolute inset-0 w-full h-full border-0 bg-white"
          />
        )}
      </div>
    </div>
  );
}

export default ApplicationResumeSection;