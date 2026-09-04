import { CheckCircle2, AlertCircle } from 'lucide-react';
import type { MessageProps } from '../../Services/Types';

function Message({ type, message, title, isOpen }: MessageProps) {
  const isSuccess = type === 'success';

  return (
    <div
      className={`fixed flex flex-col min-w-70 right-6 top-6 z-50 px-5 py-3 border rounded-md shadow-sm transition-all duration-700 ease-in-out select-none ${
        isOpen
          ? 'translate-x-0 opacity-100'
          : 'translate-x-[130%] opacity-0 pointer-events-none'
      } ${
        isSuccess
          ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
          : 'bg-rose-50 border-rose-200 text-rose-500'
      }`}
    >
      {isSuccess ? (
        <div className="flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <h1 className="text-emerald-600 font-semibold tracking-wider text-base">{title}</h1>
        </div>
      ) : (
        <div className="flex items-center gap-2">
          <AlertCircle className="w-5 h-5 text-rose-500 shrink-0" />
          <h1 className="text-rose-500 font-semibold tracking-wider text-base">{title}</h1>
        </div>
      )}

      <p className="text-xs ml-7 tracking-wide mt-1">{message}</p>
    </div>
  );
}

export default Message;