import { createContext, useContext } from 'react';

interface MessageContextType {
  showMessage: (type: 'success' | 'error', message: string, title: string) => void;
}

export const MessageContext = createContext<MessageContextType | undefined>(undefined);

export const useMessage = () => {
  const context = useContext(MessageContext);
  if (!context) {
    throw new Error('useMessage must be used within a MessageProvider');
  }
  return context;
};
