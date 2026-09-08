import { CheckCircle2, AlertCircle } from 'lucide-react';
import type { MessageProps } from '../../Services/Types';

function Message({ type, message, title, isOpen }: MessageProps) {
  const isSuccess = type === 'success';

  return (
  <div
    className={`fixed flex items-start gap-3.5 min-w-[320px] max-w-md right-6 top-6 z-50 p-4 bg-white border rounded-xl shadow-xl transition-all duration-500 ease-out select-none ${
      isOpen
        ? 'translate-x-0 opacity-100'
        : 'translate-x-12 opacity-0 pointer-events-none'
    } ${isSuccess ? 'border-emerald-100' : 'border-rose-100'}`}
  >
    <div
      className={`p-2 rounded-lg shrink-0 ${
        isSuccess ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'
      }`}
    >
      {isSuccess ? (
        <CheckCircle2 className="w-5 h-5" />
      ) : (
        <AlertCircle className="w-5 h-5" />
      )}
    </div>

    <div className="flex-1 pt-0.5">
      <h3 className="text-sm font-semibold text-slate-800 leading-none">
        {title}
      </h3>
      <p className="text-xs text-slate-500 mt-1.5 leading-relaxed font-normal">
        {message}
      </p>
    </div>
  </div>
  );
}

export default Message;