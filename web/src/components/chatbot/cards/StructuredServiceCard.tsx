import React from 'react';
import { Star, Clock, ExternalLink, Sparkles } from 'lucide-react';
import { ServiceCardData } from '../chatbotTypes';

export interface ServiceCardProps {
  card: ServiceCardData;
  language: string;
  onViewService: (serviceId: string) => void;
  onBookNow: (card: ServiceCardData) => void;
}

export const StructuredServiceCard: React.FC<ServiceCardProps> = ({
  card,
  language,
  onViewService,
  onBookNow,
}) => {
  const isHi = language === 'hi';
  return (
    <div
      style={{
        marginTop: 10,
        padding: 12,
        borderRadius: 12,
        backgroundColor: '#FFFFFF',
        border: '1.5px solid #E2E8F0',
        boxShadow: '0 3px 10px rgba(0, 0, 0, 0.05)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 6 }}>
        <div>
          <span style={{ fontSize: '0.6875rem', fontWeight: 800, textTransform: 'uppercase', color: '#2563EB', letterSpacing: '0.05em' }}>
            {card.category}
          </span>
          <div style={{ fontWeight: 800, fontSize: '0.9375rem', color: '#0F172A', marginTop: 2 }}>
            🧹 {card.name}
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 3, backgroundColor: '#FEF3C7', padding: '3px 7px', borderRadius: 9999 }}>
          <Star size={12} fill="#F59E0B" color="#F59E0B" />
          <span style={{ fontSize: '0.75rem', fontWeight: 800, color: '#B45309' }}>{card.rating}</span>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: '0.8125rem', color: '#475569', marginBottom: 12 }}>
        <span style={{ fontWeight: 800, color: '#059669', fontSize: '1rem' }}>
          ₹{card.price}
        </span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <Clock size={13} /> {card.durationMinutes} mins
        </span>
      </div>

      <div style={{ display: 'flex', gap: 8 }}>
        <button
          type="button"
          onClick={() => onViewService(card.serviceId)}
          style={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 5,
            padding: '7px 10px',
            borderRadius: 6,
            border: '1px solid #CBD5E1',
            backgroundColor: '#F8FAFC',
            color: '#334155',
            fontSize: '0.75rem',
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          <ExternalLink size={13} /> {isHi ? 'विवरण देखें' : 'View Details'}
        </button>
        <button
          type="button"
          onClick={() => onBookNow(card)}
          style={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 5,
            padding: '7px 10px',
            borderRadius: 6,
            border: 'none',
            backgroundColor: '#2563EB',
            color: '#FFFFFF',
            fontSize: '0.75rem',
            fontWeight: 700,
            cursor: 'pointer',
            boxShadow: '0 2px 6px rgba(37, 99, 235, 0.3)',
          }}
        >
          <Sparkles size={13} /> {isHi ? 'अभी बुक करें' : 'Book Now'}
        </button>
      </div>
    </div>
  );
};
