import React from 'react';
import { PackageOpen } from 'lucide-react';
import { Button } from './Button.js';

export interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  actionText?: string;
  onAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon = <PackageOpen size={48} color="var(--sh-primary)" />,
  title,
  description,
  actionText,
  onAction,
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
        padding: '48px 24px',
        backgroundColor: 'var(--sh-bg-surface)',
      }}
    >
      <div
        style={{
          width: 80,
          height: 80,
          borderRadius: 'var(--sh-radius-full)',
          backgroundColor: 'var(--sh-primary-light)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: 16,
        }}
      >
        {icon}
      </div>
      <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: 8 }}>{title}</h3>
      <p
        style={{
          color: 'var(--sh-text-secondary)',
          maxWidth: 420,
          marginBottom: actionText ? 24 : 0,
          overflowWrap: 'anywhere',
          wordBreak: 'break-word',
        }}
      >
        {description}
      </p>
      {actionText && onAction && (
        <Button variant="primary" onClick={onAction}>
          {actionText}
        </Button>
      )}
    </div>
  );
};
