import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'info';

export interface ToastItem {
  id: string;
  message: string;
  type: ToastType;
}

interface ToastContextType {
  showToast: (message: string, type?: ToastType) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const timeoutRef = React.useRef<any>(null);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((message: string, type: ToastType = 'info') => {
    const id = Math.random().toString(36).substring(2, 9);
    // Replace existing toast so it doesn't pile up down the page
    setToasts([{ id, message, type }]);

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    timeoutRef.current = setTimeout(() => {
      removeToast(id);
    }, 3800);
  }, [removeToast]);

  // Global event listener for direct window dispatch
  useEffect(() => {
    const handleGlobalToast = (e: any) => {
      if (e.detail?.message) {
        showToast(e.detail.message, e.detail.type || 'info');
      }
    };
    window.addEventListener('sh-show-toast', handleGlobalToast);
    return () => window.removeEventListener('sh-show-toast', handleGlobalToast);
  }, [showToast]);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div
        style={{
          position: 'fixed',
          top: 70,
          right: 20,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-end',
          zIndex: 100000,
          pointerEvents: 'none',
        }}
      >
        {toasts.map((toast) => {
          const isSuccess = toast.type === 'success';
          const isError = toast.type === 'error';
          const primaryColor = isSuccess ? '#10B981' : isError ? '#E11D48' : '#2563EB';

          return (
            <div
              key={toast.id}
              style={{
                pointerEvents: 'auto',
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '12px 18px',
                backgroundColor: '#FFFFFF',
                borderRadius: 14,
                border: `1px solid ${isSuccess ? 'rgba(16, 185, 129, 0.28)' : isError ? 'rgba(225, 29, 72, 0.28)' : 'rgba(37, 99, 235, 0.25)'}`,
                borderLeft: `4px solid ${primaryColor}`,
                boxShadow: '0 12px 30px -4px rgba(15, 23, 42, 0.16), 0 4px 10px rgba(0, 0, 0, 0.05)',
                minWidth: 300,
                maxWidth: 440,
                animation: 'fadeInDown 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
              }}
            >
              <div
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: '50%',
                  backgroundColor: isSuccess ? 'rgba(16, 185, 129, 0.12)' : isError ? 'rgba(225, 29, 72, 0.12)' : 'rgba(37, 99, 235, 0.12)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                {isSuccess && <CheckCircle2 size={18} color="#10B981" />}
                {isError && <AlertCircle size={18} color="#E11D48" />}
                {!isSuccess && !isError && <Info size={18} color="#2563EB" />}
              </div>

              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: primaryColor, textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 2 }}>
                  {isSuccess ? 'Success' : isError ? 'Attention Required' : 'Information'}
                </div>
                <div style={{ fontSize: '0.875rem', fontWeight: 600, color: '#1E293B', lineHeight: 1.35, wordBreak: 'break-word' }}>
                  {toast.message}
                </div>
              </div>

              <button
                type="button"
                onClick={() => removeToast(toast.id)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#94A3B8',
                  cursor: 'pointer',
                  padding: 4,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: 6,
                  transition: 'color 0.15s ease, background-color 0.15s ease',
                  flexShrink: 0,
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = '#1E293B';
                  e.currentTarget.style.backgroundColor = '#F1F5F9';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = '#94A3B8';
                  e.currentTarget.style.backgroundColor = 'transparent';
                }}
                title="Dismiss"
              >
                <X size={16} />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};
