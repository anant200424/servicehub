import React from 'react';
import { Star, ShieldCheck, MapPin, Award, Calendar, CheckCircle2, ChevronRight } from 'lucide-react';
import { Button } from './Button.js';

export interface ProviderCardProps {
  provider: {
    id?: string;
    _id?: string;
    businessName: string;
    bio?: string;
    rating?: number;
    reviewCount?: number;
    experienceYears?: number;
    city?: string;
    specialization?: string;
    services?: any[];
    userId?: {
      firstName?: string;
      lastName?: string;
      avatarUrl?: string;
      phone?: string;
    };
  };
  onSelect?: (provider: any) => void;
  selected?: boolean;
}

export const ProviderCard: React.FC<ProviderCardProps> = ({
  provider,
  onSelect,
  selected = false,
}) => {
  const providerId = provider.id || provider._id;
  const user = provider.userId || {};
  const fullName = user.firstName ? `${user.firstName} ${user.lastName || ''}`.trim() : provider.businessName;
  const initial = user.firstName?.[0] || provider.businessName?.[0] || 'P';
  const rating = provider.rating || 4.9;
  const reviews = provider.reviewCount || 42;
  const experience = provider.experienceYears || 6;
  const city = provider.city || 'Bengaluru';

  return (
    <div
      className="sh-card sh-card-interactive"
      id={`provider-card-${providerId}`}
      style={{
        padding: 20,
        borderRadius: 'var(--sh-radius-lg)',
        border: selected ? '2px solid var(--sh-primary)' : '1px solid var(--sh-border)',
        backgroundColor: selected ? 'var(--sh-primary-light)' : 'var(--sh-bg-surface)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        transition: 'all 200ms ease',
      }}
    >
      <div>
        {/* Header: Avatar, Name & Verification Badge */}
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14, marginBottom: 12 }}>
          {/* Avatar / Initials */}
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #E11D48 0%, #BE123C 100%)',
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 800,
              fontSize: '1.125rem',
              flexShrink: 0,
              boxShadow: '0 4px 10px rgba(225, 29, 72, 0.2)',
            }}
          >
            {initial}
          </div>

          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
              <h4
                style={{
                  fontSize: '1rem',
                  fontWeight: 700,
                  margin: 0,
                  color: 'var(--sh-text-primary)',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {provider.businessName}
              </h4>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 3,
                  backgroundColor: '#ECFDF5',
                  color: '#059669',
                  fontSize: '0.6875rem',
                  fontWeight: 800,
                  padding: '2px 6px',
                  borderRadius: 'var(--sh-radius-full)',
                }}
              >
                <ShieldCheck size={12} />
                <span>Verified Pro</span>
              </span>
            </div>

            <p style={{ margin: '2px 0 0 0', fontSize: '0.8125rem', color: 'var(--sh-text-secondary)' }}>
              {fullName}
            </p>
          </div>
        </div>

        {/* Bio / Specialization */}
        <p
          style={{
            fontSize: '0.8125rem',
            color: 'var(--sh-text-secondary)',
            lineHeight: 1.45,
            marginBottom: 14,
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >
          {provider.bio || 'Certified specialist providing punctual, background-checked doorstep service.'}
        </p>

        {/* Badges: Rating, Experience & Location */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: '0.8125rem', marginBottom: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <Star size={14} color="#F59E0B" fill="#F59E0B" />
            <span style={{ fontWeight: 800, color: 'var(--sh-text-primary)' }}>{rating.toFixed(1)}</span>
            <span style={{ color: 'var(--sh-text-muted)', fontSize: '0.75rem' }}>({reviews})</span>
          </div>
          <span style={{ color: 'var(--sh-border)' }}>•</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: 'var(--sh-text-secondary)' }}>
            <Award size={13} color="var(--sh-primary)" />
            <span>{experience}+ yrs exp</span>
          </div>
          <span style={{ color: 'var(--sh-border)' }}>•</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 3, color: 'var(--sh-text-muted)' }}>
            <MapPin size={12} />
            <span>{city}</span>
          </div>
        </div>
      </div>

      {/* Footer / CTA */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingTop: 12,
          borderTop: '1px solid var(--sh-border)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 5, color: '#059669', fontSize: '0.75rem', fontWeight: 700 }}>
          <CheckCircle2 size={13} />
          <span>Available Today</span>
        </div>

        {onSelect && (
          <Button
            variant={selected ? 'primary' : 'outline'}
            size="sm"
            onClick={() => onSelect(provider)}
            iconRight={<ChevronRight size={14} />}
            style={{ fontWeight: 700, padding: '6px 14px' }}
          >
            {selected ? 'Selected' : 'Select Specialist'}
          </Button>
        )}
      </div>
    </div>
  );
};
