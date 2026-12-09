import React from 'react';
import { Star } from 'lucide-react';

export interface ProviderReviewsTabProps {
  isDark: boolean;
  language: string;
  reviews: any[];
  averageRating: number | string;
}

export const ProviderReviewsTab: React.FC<ProviderReviewsTabProps> = ({
  isDark,
  language,
  reviews,
  averageRating,
}) => {
  const cardBg = isDark ? '#0F172A' : '#FFFFFF';
  const subtleBg = isDark ? '#060B13' : '#F8FAFC';
  const borderColor = isDark ? '#1E293B' : '#E2E8F0';
  const textPrimary = isDark ? '#F1F5F9' : '#0F172A';
  const textSecondary = isDark ? '#94A3B8' : '#64748B';

  return (
          
            <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
              {/* Rating Overview Card */}
              <div
                style={{
                  backgroundColor: cardBg,
                  borderRadius: 14,
                  border: `1px solid ${borderColor}`,
                  padding: 24,
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  gap: 24,
                }}
              >
                <div style={{ textAlign: 'center', minWidth: 140, flex: '1 1 140px' }}>
                  <div style={{ fontSize: '3rem', fontWeight: 900, color: textPrimary, lineHeight: 1 }}>
                    4.9
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'center', gap: 4, margin: '8px 0 4px 0' }}>
                    {[1, 2, 3, 4, 5].map((i) => (
                      <Star key={i} size={18} color="#F59E0B" fill="#F59E0B" />
                    ))}
                  </div>
                  <span style={{ fontSize: '0.78rem', color: textSecondary }}>
                    Based on 48 verified jobs
                  </span>
                </div>

                <div style={{ flex: '2 1 260px', borderLeft: `1px solid ${borderColor}`, paddingLeft: 20 }}>
                  <h4 style={{ fontSize: '1rem', fontWeight: 800, margin: '0 0 10px 0', color: textPrimary }}>
                    Performance Highlights
                  </h4>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: 12 }}>
                    <div style={{ backgroundColor: subtleBg, padding: '10px 14px', borderRadius: 10 }}>
                      <span style={{ fontSize: '0.72rem', color: textSecondary, fontWeight: 600 }}>Punctuality Rate</span>
                      <div style={{ fontSize: '1.1rem', fontWeight: 800, color: '#16A34A', marginTop: 2 }}>99.2%</div>
                    </div>
                    <div style={{ backgroundColor: subtleBg, padding: '10px 14px', borderRadius: 10 }}>
                      <span style={{ fontSize: '0.72rem', color: textSecondary, fontWeight: 600 }}>Tool Hygiene</span>
                      <div style={{ fontSize: '1.1rem', fontWeight: 800, color: '#16A34A', marginTop: 2 }}>100% Verified</div>
                    </div>
                    <div style={{ backgroundColor: subtleBg, padding: '10px 14px', borderRadius: 10 }}>
                      <span style={{ fontSize: '0.72rem', color: textSecondary, fontWeight: 600 }}>Repeat Customer Rate</span>
                      <div style={{ fontSize: '1.1rem', fontWeight: 800, color: '#2563EB', marginTop: 2 }}>84.5%</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Reviews List */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {reviews.map((rev) => (
                  <div
                    key={rev.id}
                    style={{
                      backgroundColor: cardBg,
                      borderRadius: 14,
                      border: `1px solid ${borderColor}`,
                      padding: 20,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div
                          style={{
                            width: 32,
                            height: 32,
                            borderRadius: '50%',
                            backgroundColor: subtleBg,
                            color: textPrimary,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontWeight: 700,
                            fontSize: '0.8rem',
                          }}
                        >
                          {rev.customerName ? rev.customerName.charAt(0) : 'C'}
                        </div>
                        <div>
                          <div style={{ fontSize: '0.875rem', fontWeight: 700, color: textPrimary }}>
                            {rev.customerName || 'Verified Client'}
                          </div>
                          <span style={{ fontSize: '0.72rem', color: textSecondary }}>{rev.date}</span>
                        </div>
                      </div>

                      <div style={{ display: 'flex', gap: 2 }}>
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            size={14}
                            color="#F59E0B"
                            fill={i < rev.rating ? '#F59E0B' : 'transparent'}
                          />
                        ))}
                      </div>
                    </div>

                    <p style={{ fontSize: '0.84rem', color: textPrimary, margin: '8px 0', lineHeight: 1.5, opacity: 0.9 }}>
                      "{rev.comment}"
                    </p>

                    {rev.serviceName && (
                      <span
                        style={{
                          display: 'inline-block',
                          backgroundColor: subtleBg,
                          color: textSecondary,
                          fontSize: '0.72rem',
                          padding: '2px 8px',
                          borderRadius: 6,
                          fontWeight: 600,
                        }}
                      >
                        Service: {rev.serviceName}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
  );
};

export default ProviderReviewsTab;
