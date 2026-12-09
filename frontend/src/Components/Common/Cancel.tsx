import { Trash2 } from "lucide-react";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router";
import { deleteApplication } from "../../Services/ApplicationServices";
import { getErrorMessage } from "../../utils/errorMessage";
import ConfirmationDialog from "./ConfirmationDialog";

export default function Cancel({ applicationId }: { applicationId: string }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [confirming, setConfirming] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function cancelApplication() {
    setConfirming(false);
    setPending(true);
    setError("");
    try {
      await deleteApplication(applicationId);
      void queryClient.invalidateQueries({ queryKey: ["application-history"] });
      navigate("/@me/applications", { replace: true });
    } catch (error) {
      setError(getErrorMessage(error, "Failed to cancel the application. Please try again."));
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="border-t border-[var(--hp-line)] pt-4">
      {error && <p role="alert" className="mb-3 text-sm text-rose-800">{error}</p>}
      <button type="button" onClick={() => setConfirming(true)} disabled={pending} className="hp-secondary !text-rose-800 hover:!bg-rose-50">
        <Trash2 aria-hidden="true" className="size-4" /> {pending ? "Cancelling…" : "Cancel application"}
      </button>
      {confirming && (
        <ConfirmationDialog
          title="Cancel this application?"
          message="Your application will be removed from the hiring process."
          onConfirm={() => void cancelApplication()}
          onCancel={() => setConfirming(false)}
        />
      )}
    </div>
  );
}
