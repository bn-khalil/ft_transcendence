import { useEffect, useId, useRef } from 'react';
import { TriangleAlert } from 'lucide-react';

type ConfirmationDialogProps = {
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
};

export default function ConfirmationDialog({ title, message, onConfirm, onCancel }: ConfirmationDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const messageId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog ref={dialogRef} aria-labelledby={titleId} aria-describedby={messageId}
      onCancel={(event) => { event.preventDefault(); onCancel(); }}
      className="hp-panel m-auto w-[calc(100%-2rem)] max-w-md p-6 text-[var(--hp-ink)] shadow-xl backdrop:bg-black/40">
      <TriangleAlert size={22} className="mb-3 text-red-700" aria-hidden="true" />
      <h2 id={titleId} className="text-xl font-semibold">{title}</h2>
      <p id={messageId} className="mt-2 text-sm leading-relaxed text-[var(--hp-muted)]">{message}</p>
      <div className="mt-6 flex flex-wrap justify-end gap-2">
        <button type="button" onClick={onCancel} autoFocus className="hp-secondary">Cancel</button>
        <button type="button" onClick={onConfirm} className="rounded-md bg-red-700 px-4 py-2 text-sm font-semibold text-white hover:bg-red-800">Confirm</button>
      </div>
    </dialog>
  );
}
