import React from 'react';
import { LogIn } from 'lucide-react';
import { AuthPromptCardData } from '../chatbotTypes';

export interface AuthPromptCardProps {
  card: AuthPromptCardData;
  language: string;
  onLogin: (card: AuthPromptCardData) => void;
  onSignup: (card: AuthPromptCardData) => void;
}

export const StructuredAuthPromptCard: React.FC<AuthPromptCardProps> = ({
  card,
  language,
  onLogin,
  onSignup,
}) => {
  const isHi = language === 'hi';
  return (
    <div
      style={{
        marginTop: 10,
        padding: 14,
        borderRadius: 12,
        backgroundColor: '#FFFBEB',
        border: '1.5px solid #FDE68A',
        boxShadow: '0 3px 10px rgba(245, 158, 11, 0.08)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#D97706', fontWeight: 800, fontSize: '0.8125rem', marginBottom: 4 }}>
        <LogIn size={15} />
        <span>{card.title || (isHi ? 'लॉगिन आवश्यक है' : 'Login Required')}</span>
      </div>
      <div style={{ fontSize: '0.8125rem', color: '#78350F', marginBottom: 12, lineHeight: 1.4 }}>
        {card.message || (isHi ? 'Booking जारी रखने के लिए पहले Login करें। आपकी selected service सुरक्षित रहेगी।' : 'Please sign in to continue booking. Your selected service will be preserved.')}
      </div>
      <div style={{ display: 'flex', gap: 8 }}>
        <button
          type="button"
          onClick={() => onLogin(card)}
          style={{
            flex: 1,
            padding: '8px 12px',
            borderRadius: 6,
            border: 'none',
            backgroundColor: '#2563EB',
            color: '#FFFFFF',
            fontSize: '0.75rem',
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          {isHi ? 'लॉगिन करके जारी रखें' : 'Login & Continue'}
        </button>
        <button
          type="button"
          onClick={() => onSignup(card)}
          style={{
            flex: 1,
            padding: '8px 12px',
            borderRadius: 6,
            border: '1px solid #CBD5E1',
            backgroundColor: '#FFFFFF',
            color: '#334155',
            fontSize: '0.75rem',
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          {isHi ? 'नया अकाउंट बनाएं' : 'Create Account'}
        </button>
      </div>
    </div>
  );
};
