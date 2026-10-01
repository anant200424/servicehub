import React from 'react';
import { Heart, Star, ArrowRight, Zap } from 'lucide-react';
import {
  getServiceImageUrl,
  getLocalFallbackUrl,
} from '../../../data/customerServicesData.js';

export interface CustomerServiceCardProps {
  service: any;
  theme: string;
  language: string;
  isFavorite: boolean;
  onToggleFavorite: (serviceId: string) => void;
  onSelectService: (service: any) => void;
}

export const CustomerServiceCard: React.FC<CustomerServiceCardProps> = ({
  service,
  theme,
  language,
  isFavorite,
  onToggleFavorite,
  onSelectService,
}) => {
  const isDark = theme === 'dark';
  const srvId = service.id || service._id;
  const displayPrice = service.price ?? service.basePrice ?? 699;
  const displayRating = service.rating ?? 4.9;
  const displayReviews = service.reviews ?? 210;
  const displayCategory = service.category || service.categoryId?.name || 'Home Service';
  const displayDuration = service.duration || (service.durationMinutes ? `${service.durationMinutes} mins` : '60 mins');
  const imageSrc = getServiceImageUrl(service);

  return (
    <div
      onClick={() => onSelectService(service)}
      style={{
        backgroundColor: isDark ? '#162032' : '#FFFFFF',
        borderRadius: 20,
        border: isDark ? '1px solid #1E293B' : '1px solid #EEF2F6',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        boxShadow: isDark ? '0 4px 14px rgba(0,0,0,0.3)' : '0 2px 10px rgba(0,0,0,0.03)',
        transition: 'all 0.22s ease',
        cursor: 'pointer',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-4px)';
        e.currentTarget.style.borderColor = '#E11D48';
        e.currentTarget.style.boxShadow = '0 10px 24px rgba(225,29,72,0.12)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.borderColor = isDark ? '#1E293B' : '#EEF2F6';
        e.currentTarget.style.boxShadow = isDark ? '0 4px 14px rgba(0,0,0,0.3)' : '0 2px 10px rgba(0,0,0,0.03)';
      }}
    >
      <div>
        {/* Image Header */}
        <div style={{ position: 'relative', height: 175, backgroundColor: '#0F172A', overflow: 'hidden' }}>
          <img
            src={imageSrc}
            alt={service.name}
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = getLocalFallbackUrl(service);
            }}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />

          {/* Top Gradient Overlay */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'linear-gradient(180deg, rgba(0,0,0,0.4) 0%, transparent 45%, rgba(0,0,0,0.7) 100%)',
              pointerEvents: 'none',
            }}
          />

          {/* Category Tag (Top Left) */}
          <span
            style={{
              position: 'absolute',
              top: 12,
              left: 12,
              backgroundColor: 'rgba(15, 23, 42, 0.85)',
              backdropFilter: 'blur(6px)',
              color: '#FFFFFF',
              fontSize: '0.6875rem',
              fontWeight: 700,
              padding: '4px 9px',
              borderRadius: 8,
              border: '1px solid rgba(255,255,255,0.12)',
            }}
          >
            {displayCategory}
          </span>

          {/* Favorite Button (Top Right) */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite(srvId);
            }}
            aria-label="Save to favorites"
            style={{
              position: 'absolute',
              top: 12,
              right: 12,
              width: 36,
              height: 36,
              borderRadius: '50%',
              backgroundColor: isDark ? 'rgba(15,23,42,0.9)' : 'rgba(255,255,255,0.95)',
              backdropFilter: 'blur(6px)',
              border: 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
              transition: 'transform 0.15s ease',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.1)')}
            onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
          >
            <Heart
              size={18}
              color={isFavorite ? '#E11D48' : '#94A3B8'}
              fill={isFavorite ? '#E11D48' : 'none'}
            />
          </button>

          {/* Bottom Express ETA Tag */}
          <div
            style={{
              position: 'absolute',
              bottom: 10,
              left: 12,
              display: 'flex',
              alignItems: 'center',
              gap: 4,
              backgroundColor: 'rgba(15, 23, 42, 0.8)',
              padding: '3px 8px',
              borderRadius: 6,
              fontSize: '0.6875rem',
              fontWeight: 700,
              color: '#34D399',
            }}
          >
            <Zap size={12} />
            <span>30m Express ETA</span>
          </div>
        </div>

        {/* Card Body */}
        <div style={{ padding: '16px 18px 0 18px' }}>
          {/* Rating & Duration */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <Star size={14} fill="#F59E0B" color="#F59E0B" />
              <span style={{ fontSize: '0.84rem', fontWeight: 800, color: isDark ? '#F1F5F9' : '#1E293B' }}>
                {displayRating}
              </span>
            </div>
            <span style={{ fontSize: '0.74rem', color: '#94A3B8' }}>
              ({displayReviews} verified reviews)
            </span>
            <span style={{ fontSize: '0.74rem', color: '#94A3B8', marginLeft: 'auto', fontWeight: 600 }}>
              ⏱️ {displayDuration}
            </span>
          </div>

          {/* Title */}
          <h4
            style={{
              fontSize: '1rem',
              fontWeight: 800,
              color: isDark ? '#F1F5F9' : '#1E293B',
              margin: '0 0 6px 0',
              lineHeight: 1.35,
            }}
          >
            {service.name}
          </h4>

          {/* Description */}
          <p
            style={{
              fontSize: '0.78rem',
              color: isDark ? '#94A3B8' : '#64748B',
              margin: 0,
              lineHeight: 1.45,
              height: 42,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {service.description}
          </p>
        </div>
      </div>

      {/* Footer / Price & CTA */}
      <div
        style={{
          padding: '16px 18px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderTop: isDark ? '1px solid #1E293B' : '1px solid #EEF2F6',
          marginTop: 16,
        }}
      >
        <div>
          <span style={{ fontSize: '0.6875rem', color: '#94A3B8', textTransform: 'uppercase', display: 'block', fontWeight: 700 }}>
            {language === 'hi' ? 'मानक शुरुआती शुल्क' : 'Standard Base Rate'}
          </span>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 3 }}>
            <span style={{ fontSize: '1.35rem', fontWeight: 800, color: '#E11D48' }}>
              ₹{displayPrice.toLocaleString('en-IN')}
            </span>
            <span style={{ fontSize: '0.72rem', color: '#94A3B8' }}>onwards</span>
          </div>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onSelectService(service);
          }}
          style={{
            padding: '10px 16px',
            borderRadius: 12,
            border: 'none',
            backgroundColor: '#E11D48',
            color: '#FFFFFF',
            fontWeight: 700,
            fontSize: '0.8125rem',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            boxShadow: '0 4px 10px rgba(225,29,72,0.22)',
            transition: 'all 0.15s ease',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#BE123C')}
          onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#E11D48')}
        >
          <span>{language === 'hi' ? 'विशेषज्ञ चुनें' : 'Choose Specialist'}</span>
          <ArrowRight size={14} />
        </button>
      </div>
    </div>
  );
};
