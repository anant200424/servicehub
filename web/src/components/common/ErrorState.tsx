import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { Button } from './Button.js';

export interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  title = 'Something went wrong',
  message = 'We encountered an issue fetching the requested information. Please try again.',
  onRetry,
}) => {
  return (
    <div
      className="sh-card"
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        padding: '40px 24px',
        border: '1px solid var(--sh-danger-border)',
        backgroundColor: '#FEF2F2',
      }}
      role="alert"
    >
      <div
        style={{
          width: 56,
          height: 56,
          borderRadius: 'var(--sh-radius-full)',
          backgroundColor: '#FEE2E2',
          color: 'var(--sh-danger)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: 16,
        }}
      >
        <AlertCircle size={32} />
      </div>
      <h3 style={{ fontSize: '1.125rem', fontWeight: 700, color: '#991B1B', marginBottom: 6 }}>
        {title}
      </h3>
      <p style={{ color: '#B91C1C', fontSize: '0.9375rem', maxWidth: 460, marginBottom: onRetry ? 20 : 0 }}>
        {message}
      </p>
      {onRetry && (
        <Button variant="outline" size="sm" iconLeft={<RefreshCw size={16} />} onClick={onRetry}>
          Try Again
        </Button>
      )}
    </div>
  );
};
