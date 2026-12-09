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
        borderRadius: 14,
        border: isDark ? '1px solid #1E293B' : '1px solid #E8EBF0',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        boxShadow: isDark ? '0 1px 3px rgba(0,0,0,0.3)' : '0 1px 3px rgba(0, 0, 0, 0.04)',
        transition: 'all 0.18s ease',
        cursor: 'pointer',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-2px)';
        e.currentTarget.style.boxShadow = isDark ? '0 4px 12px rgba(0,0,0,0.4)' : '0 4px 12px rgba(0, 0, 0, 0.06)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'none';
        e.currentTarget.style.boxShadow = isDark ? '0 1px 3px rgba(0,0,0,0.3)' : '0 1px 3px rgba(0, 0, 0, 0.04)';
      }}
    >
      <div>
        {/* Image Header */}
        <div style={{ position: 'relative', height: 140, backgroundColor: '#0F172A', overflow: 'hidden' }}>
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
              top: 10,
              left: 10,
              backgroundColor: 'rgba(15, 23, 42, 0.85)',
              backdropFilter: 'blur(6px)',
              color: '#FFFFFF',
              fontSize: '0.625rem',
              fontWeight: 700,
              padding: '3px 8px',
              borderRadius: 6,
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
              top: 10,
              right: 10,
              width: 32,
              height: 32,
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
              size={16}
              color={isFavorite ? '#E91E63' : '#94A3B8'}
              fill={isFavorite ? '#E91E63' : 'none'}
            />
          </button>

          {/* Bottom Express ETA Tag */}
          <div
            style={{
              position: 'absolute',
              bottom: 8,
              left: 10,
              display: 'flex',
              alignItems: 'center',
              gap: 4,
              backgroundColor: 'rgba(15, 23, 42, 0.8)',
              padding: '2px 7px',
              borderRadius: 5,
              fontSize: '0.625rem',
              fontWeight: 700,
              color: '#34D399',
            }}
          >
            <Zap size={11} />
            <span>30m Express ETA</span>
          </div>
        </div>

        {/* Card Body */}
        <div style={{ padding: '12px 14px 0 14px' }}>
          {/* Rating & Duration */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
              <Star size={12} fill="#F59E0B" color="#F59E0B" />
              <span style={{ fontSize: '0.78rem', fontWeight: 800, color: isDark ? '#F8FAFC' : '#172033' }}>
                {displayRating}
              </span>
            </div>
            <span style={{ fontSize: '0.7rem', color: '#8A93A3' }}>
              ({displayReviews} reviews)
            </span>
            <span style={{ fontSize: '0.7rem', color: isDark ? '#94A3B8' : '#5F6878', marginLeft: 'auto', fontWeight: 600 }}>
              ⏱️ {displayDuration}
            </span>
          </div>

          {/* Title */}
          <h4
            style={{
              fontSize: '0.88rem',
              fontWeight: 700,
              color: isDark ? '#F8FAFC' : '#172033',
              margin: '0 0 4px 0',
              lineHeight: 1.3,
            }}
          >
            {service.name}
          </h4>

          {/* Description */}
          <p
            style={{
              fontSize: '0.75rem',
              color: isDark ? '#94A3B8' : '#5F6878',
              margin: 0,
              lineHeight: 1.4,
              height: 34,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
            }}
          >
            {service.description}
          </p>
        </div>
      </div>

      {/* Footer / Price & CTA */}
      <div
        style={{
          padding: '10px 14px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderTop: isDark ? '1px solid #1E293B' : '1px solid #E8EBF0',
          marginTop: 10,
        }}
      >
        <div>
          <span style={{ fontSize: '0.625rem', color: '#8A93A3', textTransform: 'uppercase', display: 'block', fontWeight: 700 }}>
            {language === 'hi' ? 'शुरुआती शुल्क' : 'Starting from'}
          </span>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 3 }}>
            <span style={{ fontSize: '1.05rem', fontWeight: 800, color: '#E91E63' }}>
              ₹{displayPrice.toLocaleString('en-IN')}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onSelectService(service);
          }}
          style={{
            padding: '6px 12px',
            borderRadius: 7,
            border: 'none',
            backgroundColor: '#E91E63',
            color: '#FFFFFF',
            fontWeight: 700,
            fontSize: '0.75rem',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: 5,
            transition: 'background-color 0.15s ease',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#C2185B')}
          onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#E91E63')}
        >
          <span>{language === 'hi' ? 'विशेषज्ञ चुनें' : 'Choose Specialist'}</span>
          <ArrowRight size={13} />
        </button>
      </div>
    </div>
  );
};
