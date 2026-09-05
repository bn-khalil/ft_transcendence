import React, { createContext, useContext, useState } from 'react';
import Message from '../Components/Common/Message';
import type { MessageProps } from '../Services/Types';

interface MessageContextType {
  showMessage: (type: 'success' | 'error', message: string, title: string) => void;
}

const MessageContext = createContext<MessageContextType | undefined>(undefined);

export function MessageProvider({ children }: { children: React.ReactNode }) {
  const [toast, setToast] = useState<MessageProps | null>(null);

  const showMessage = (type: 'success' | 'error', message: string, title: string) => {
    setToast({ type, message, title, isOpen: true });

    setTimeout(() => {
      setToast((prev) => (prev ? { ...prev, isOpen: false } : null));
    }, 4000);
  };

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

export const useMessage = () => {
  const context = useContext(MessageContext);
  if (!context) {
    throw new Error('useMessage must be used within a MessageProvider');
  }
  return context;
};