import React from 'react';
import { Star, Clock, CheckCircle2, ArrowRight, ShieldCheck } from 'lucide-react';
import { Button } from './Button.js';
import { useThemeLanguage } from '../../context/ThemeLanguageContext.js';
import { getServiceImageUrl, getLocalFallbackUrl } from '../../data/customerServicesData.js';

export interface ServiceCardProps {
  service: {
    id?: string;
    _id?: string;
    name: string;
    slug?: string;
    description?: string;
    basePrice: number;
    durationMinutes?: number;
    imageUrl?: string;
    rating?: number;
    reviewCount?: number;
    category?: { name: string } | string;
    categoryId?: { name: string } | string;
  };
  onBook?: (service: any) => void;
  onQuickView?: (service: any) => void;
  providerCount?: number;
}

export const ServiceCard: React.FC<ServiceCardProps> = ({
  service,
  onBook,
  onQuickView,
  providerCount = 3,
}) => {
  const { language, t } = useThemeLanguage();
  const serviceId = service.id || service._id;
  const categoryName =
    typeof service.category === 'object' && service.category !== null
      ? (service.category as { name?: string })?.name
      : typeof service.categoryId === 'object' && service.categoryId !== null
      ? (service.categoryId as { name?: string })?.name
      : service.category || 'Service';

  const defaultImage =
    'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_800/v1798301801/servicehub/catalog/photo-1581578731548-c64695cc6952.jpg';
  const imageSrc = getServiceImageUrl(service) || service.imageUrl || defaultImage;

  const rating = service.rating || 4.9;
  const reviewCount = service.reviewCount || 48;

  return (
    <div className="sh-service-card" id={`service-card-${serviceId}`}>
      {/* Thumbnail Container */}
      <div className="sh-service-card-img-container">
        <img
          src={imageSrc}
          alt={service.name}
          className="sh-service-card-img"
          loading="lazy"
          onError={(e) => {
            (e.target as HTMLImageElement).src = getLocalFallbackUrl(service) || defaultImage;
          }}
        />

        {/* Category Pill Tag */}
        <div
          style={{
            position: 'absolute',
            top: 12,
            left: 12,
            backgroundColor: 'rgba(15, 23, 42, 0.75)',
            backdropFilter: 'blur(8px)',
            color: '#FFFFFF',
            fontSize: '0.75rem',
            fontWeight: 700,
            padding: '4px 10px',
            borderRadius: 'var(--sh-radius-full)',
            letterSpacing: '0.02em',
            textTransform: 'uppercase',
          }}
        >
          {categoryName}
        </div>

        {/* Verified Guarantee Badge */}
        <div
          style={{
            position: 'absolute',
            top: 12,
            right: 12,
            backgroundColor: 'rgba(255, 255, 255, 0.92)',
            backdropFilter: 'blur(8px)',
            color: '#059669',
            fontSize: '0.6875rem',
            fontWeight: 800,
            padding: '3px 8px',
            borderRadius: 'var(--sh-radius-full)',
            display: 'flex',
            alignItems: 'center',
            gap: 4,
            boxShadow: 'var(--sh-shadow-xs)',
          }}
        >
          <ShieldCheck size={13} />
          <span>Verified</span>
        </div>
      </div>

      {/* Content Body */}
      <div style={{ padding: '18px 20px', display: 'flex', flexDirection: 'column', flex: 1 }}>
        {/* Rating & Availability Meta */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <Star size={15} color="#F59E0B" fill="#F59E0B" />
            <span style={{ fontSize: '0.875rem', fontWeight: 800, color: 'var(--sh-text-primary)' }}>
              {rating.toFixed(1)}
            </span>
            <span style={{ fontSize: '0.75rem', color: 'var(--sh-text-muted)' }}>
              ({reviewCount})
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#059669', fontSize: '0.75rem', fontWeight: 700 }}>
            <span
              style={{
                width: 6,
                height: 6,
                borderRadius: '50%',
                backgroundColor: '#10B981',
                display: 'inline-block',
              }}
            />
            <span>{providerCount} Pros Available</span>
          </div>
        </div>

        {/* Service Title */}
        <h3
          className="sh-heading-card"
          style={{
            marginBottom: 6,
            display: '-webkit-box',
            WebkitLineClamp: 1,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
          title={service.name}
        >
          {service.name}
        </h3>

        {/* Description */}
        <p
          className="sh-body"
          style={{
            fontSize: '0.8125rem',
            marginBottom: 16,
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
            flex: 1,
          }}
        >
          {service.description || 'Professional doorstep service with guaranteed satisfaction and transparent rates.'}
        </p>

        {/* Duration & Clean Divider */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            fontSize: '0.75rem',
            color: 'var(--sh-text-muted)',
            paddingTop: 12,
            borderTop: '1px solid var(--sh-border)',
            marginBottom: 16,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <Clock size={13} color="var(--sh-text-muted)" />
            <span>{service.durationMinutes || 45} mins</span>
          </div>
          <span>•</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: 'var(--sh-text-secondary)' }}>
            <CheckCircle2 size={13} color="#059669" />
            <span>100% Sanitized Tools</span>
          </div>
        </div>

        {/* Price & Action Row */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
          <div>
            <span style={{ fontSize: '0.6875rem', textTransform: 'uppercase', color: 'var(--sh-text-muted)', fontWeight: 700, display: 'block', letterSpacing: '0.04em' }}>
              {language === 'hi' ? 'कीमत शुरू' : 'Starting At'}
            </span>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 2 }}>
              <span style={{ fontSize: '1.375rem', fontWeight: 800, color: 'var(--sh-text-primary)' }}>
                ₹{service.basePrice}
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            {onQuickView && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onQuickView(service)}
                style={{ padding: '6px 10px', fontSize: '0.8125rem' }}
              >
                {t('services.view_details', 'Details')}
              </Button>
            )}
            {onBook && (
              <Button
                variant="primary"
                size="sm"
                onClick={() => onBook(service)}
                iconRight={<ArrowRight size={14} />}
                style={{ padding: '8px 16px', fontWeight: 700 }}
              >
                {t('services.book', 'Book')}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
