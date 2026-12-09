import { CheckCircle2, AlertCircle } from 'lucide-react';
import type { MessageProps } from '../../Services/Types';

export default function Message({ type, message, title, isOpen }: MessageProps) {
  if (!isOpen) return null;
  const success = type === 'success';
  const Icon = success ? CheckCircle2 : AlertCircle;

  return (
    <div role={success ? 'status' : 'alert'} aria-atomic="true"
      className="hp-panel fixed top-3 right-3 z-[60] flex w-[min(24rem,calc(100%-1.5rem))] items-start gap-3 border-l-4 p-4 shadow-lg sm:top-5 sm:right-5"
      style={{ borderLeftColor: success ? '#13745a' : '#b42318' }}>
      <Icon size={20} className={success ? 'shrink-0 text-emerald-700' : 'shrink-0 text-red-700'} aria-hidden="true" />
      <div className="min-w-0">
        <p className="break-words text-sm font-semibold text-[var(--hp-ink)]">{title}</p>
        <p className="mt-1 break-words text-sm leading-relaxed text-[var(--hp-muted)]">{message}</p>
      </div>
    </div>
  );
}
