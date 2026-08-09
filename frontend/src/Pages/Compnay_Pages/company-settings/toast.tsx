import type { FC } from 'react';
import { Icon } from './icons';
import type { ToastState } from './types';

export const Toast: FC<{ toast: ToastState }> = ({ toast }) => {
  if (!toast.show) return null;

  return (
    <div
      className={`fixed bottom-4 sm:bottom-8 right-4 sm:right-8 px-4 sm:px-6 py-3 sm:py-4 rounded-xl shadow-2xl flex items-center gap-3 transform transition-all duration-300 z-50 animate-bounce ${
        toast.type === 'success' ? 'bg-[#5DD39E] text-white' : 'bg-red-500 text-white'
      }`}
    >
      {toast.type === 'success' ? <Icon.CheckCircle /> : <Icon.AlertCircle />}
      <span className="font-semibold text-sm sm:text-base">{toast.message}</span>
    </div>
  );
};
