import React from 'react';

import { AlertCircle } from 'lucide-react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: React.ReactNode;
  error?: string;
  helperText?: string;
  iconLeft?: React.ReactNode;
  iconRight?: React.ReactNode;
  showCharCount?: boolean;
  required?: boolean;
}

export const Input: React.FC<InputProps> = ({
  label,
  error,
  helperText,
  iconLeft,
  iconRight,
  id,
  className = '',
  showCharCount,
  maxLength,
  value,
  required,
  ...props
}) => {
  const inputId = id || (typeof label === 'string' ? label.toLowerCase().replace(/\s+/g, '-') : undefined);
  const currentLength = typeof value === 'string' ? value.length : 0;

  const ensureFullStop = (msg?: string) => {
    if (!msg) return msg;
    const trimmed = msg.trim();
    if (trimmed.endsWith('.') || trimmed.endsWith('!') || trimmed.endsWith('?')) {
      return trimmed;
    }
    return `${trimmed}.`;
  };

  return (
    <div className="sh-form-group">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        {label && (
          <label htmlFor={inputId} className="sh-label" style={{ marginBottom: 4 }}>
            {label}
            {required && (
              <span
                style={{
                  color: '#E11D48',
                  marginLeft: 4,
                  fontWeight: 700,
                  fontSize: '0.875rem',
                  lineHeight: 1,
                }}
                title="Required"
                aria-hidden="true"
              >
                *
              </span>
            )}
          </label>
        )}
        {showCharCount && maxLength && (
          <span style={{ fontSize: '0.75rem', color: currentLength >= maxLength ? 'var(--sh-danger)' : 'var(--sh-text-muted)' }}>
            {currentLength}/{maxLength}
          </span>
        )}
      </div>
      <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
        {iconLeft && (
          <span
            style={{
              position: 'absolute',
              left: 12,
              color: 'var(--sh-text-muted)',
              display: 'flex',
              pointerEvents: 'none',
              zIndex: 1,
            }}
          >
            {iconLeft}
          </span>
        )}
        <input
          id={inputId}
          {...props}
          className={`sh-input ${error ? 'error' : ''} ${className}`}
          style={{
            ...props.style,
            paddingLeft: iconLeft ? 38 : (props.style?.paddingLeft ?? 14),
            paddingRight: iconRight ? 38 : (props.style?.paddingRight ?? 14),
          }}
          aria-invalid={!!error}
          aria-describedby={error ? `${inputId}-error` : undefined}
          maxLength={maxLength}
          value={value}
          required={required}
        />
        {iconRight && (
          <span
            style={{
              position: 'absolute',
              right: 12,
              color: 'var(--sh-text-muted)',
              display: 'flex',
              alignItems: 'center',
              zIndex: 1,
            }}
          >
            {iconRight}
          </span>
        )}
      </div>
      {error && (
        <span id={`${inputId}-error`} className="sh-form-error" role="alert">
          <AlertCircle size={14} style={{ flexShrink: 0 }} />
          <span>{ensureFullStop(error)}</span>
        </span>
      )}
      {!error && helperText && (
        <span style={{ fontSize: '0.8125rem', color: 'var(--sh-text-muted)' }}>
          {helperText}
        </span>
      )}
    </div>
  );
};

