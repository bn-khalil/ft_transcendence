import React from 'react';

type ToastProps = {
  show: boolean;
  message: string;
  type?: 'success' | 'error' | string;
};

export const Toast: React.FC<ToastProps> = ({ show, message, type = 'success' }) => {
  if (!show) return null;
  return (
    <div className={`fixed bottom-4 sm:bottom-8 right-4 sm:right-8 px-4 sm:px-6 py-3 sm:py-4 rounded-xl shadow-2xl flex items-center gap-3 transform transition-all duration-300 z-50 animate-bounce ${type === 'success' ? 'bg-[#5DD39E] text-white' : 'bg-red-500 text-white'}`}>
      {type === 'success' ? (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>
      ) : (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>
      )}
      <span className="font-semibold text-sm sm:text-base">{message}</span>
    </div>
  );
};
