import { useEffect, useState, type ReactNode } from 'react';
import Message from '../Components/Common/Message';
import type { MessageProps } from '../Services/Types';
import { MessageContext } from './MessageContext';

export function MessageProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<MessageProps | null>(null);

  const showMessage = (type: 'success' | 'error', message: string, title: string) => {
    setToast({ type, message, title, isOpen: true });
  };

  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  return (
    <MessageContext.Provider value={{ showMessage }}>
      {children}
      {toast && (
        <Message
          isOpen={toast.isOpen}
          type={toast.type}
          message={toast.message}
          title={toast.title}
        />
      )}
    </MessageContext.Provider>
  );
}
