import React from 'react';
import { Camera, ShieldCheck } from 'lucide-react';
import { ProviderKycManager } from '../ProviderKycManager.js';

export interface ProviderProfileTabProps {
  isDark: boolean;
  language: string;
  user: any;
  kycDocCount: number;
  setIsProviderProfileModalOpen: (open: boolean) => void;
  handleProfileAvatarUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export const ProviderProfileTab: React.FC<ProviderProfileTabProps> = ({
  isDark,
  language,
  user,
  kycDocCount,
  setIsProviderProfileModalOpen,
  handleProfileAvatarUpload,
}) => {
  const cardBg = isDark ? '#0F172A' : '#FFFFFF';
  const subtleBg = isDark ? '#060B13' : '#F8FAFC';
  const borderColor = isDark ? '#1E293B' : '#E2E8F0';
  const textPrimary = isDark ? '#F1F5F9' : '#0F172A';
  const textSecondary = isDark ? '#94A3B8' : '#64748B';

  return (
          
            <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
                <div>
                  <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: textPrimary, margin: 0 }}>
                    {language === 'hi' ? 'विशेषज्ञ प्रोफ़ाइल व साख' : 'Specialist Profile & Credentials'}
                  </h2>
                  <span style={{ fontSize: '0.8125rem', color: textSecondary }}>
                    {language === 'hi' ? 'अपनी व्यक्तिगत जानकारी, कवर बैनर और पहचान प्रबंधित करें' : 'Manage your professional credentials, cover banner, photo, and KYC assessment'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setIsProviderProfileModalOpen(true)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    padding: '8px 16px',
                    borderRadius: 12,
                    backgroundColor: '#E11D48',
                    color: '#FFFFFF',
                    border: 'none',
                    fontWeight: 700,
                    fontSize: '0.8125rem',
                    cursor: 'pointer',
                    boxShadow: '0 4px 12px rgba(225,29,72,0.25)',
                  }}
                >
                  <Camera size={14} />
                  <span>{language === 'hi' ? 'फ़ोटो व प्रोफ़ाइल संपादित करें' : 'Edit Profile & Photos'}</span>
                </button>
              </div>

              {/* Integrated Provider KYC & Vault Manager (Section 18-24) */}
              <ProviderKycManager />

              {/* Profile Details Form */}
              <div
                style={{
                  backgroundColor: cardBg,
                  borderRadius: 14,
                  border: `1px solid ${borderColor}`,
                  padding: 28,
                }}
              >
                <h3 style={{ fontSize: '1.1rem', fontWeight: 800, margin: '0 0 20px 0', color: textPrimary }}>
                  Specialist Credentials
                </h3>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 18 }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: textSecondary, marginBottom: 6 }}>
                      Full Name
                    </label>
                    <input
                      type="text"
                      readOnly
                      value={`${user?.firstName || 'Vikram'} ${user?.lastName || 'Patel'}`}
                      style={{
                        width: '100%',
                        padding: '10px 14px',
                        borderRadius: 10,
                        border: `1px solid ${borderColor}`,
                        backgroundColor: subtleBg,
                        color: textPrimary,
                        fontSize: '0.875rem',
                        fontWeight: 600,
                        boxSizing: 'border-box',
                      }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: textSecondary, marginBottom: 6 }}>
                      Trade Business Name
                    </label>
                    <input
                      type="text"
                      readOnly
                      value="The Grooming Lounge by Vikram"
                      style={{
                        width: '100%',
                        padding: '10px 14px',
                        borderRadius: 10,
                        border: `1px solid ${borderColor}`,
                        backgroundColor: subtleBg,
                        color: textPrimary,
                        fontSize: '0.875rem',
                        fontWeight: 600,
                        boxSizing: 'border-box',
                      }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: textSecondary, marginBottom: 6 }}>
                      Official Email
                    </label>
                    <input
                      type="text"
                      readOnly
                      value={user?.email || 'vikram.barber@servicehub.com'}
                      style={{
                        width: '100%',
                        padding: '10px 14px',
                        borderRadius: 10,
                        border: `1px solid ${borderColor}`,
                        backgroundColor: subtleBg,
                        color: textPrimary,
                        fontSize: '0.875rem',
                        fontWeight: 600,
                        boxSizing: 'border-box',
                      }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: textSecondary, marginBottom: 6 }}>
                      Emergency Contact Phone
                    </label>
                    <input
                      type="text"
                      readOnly
                      value={user?.phone || '+91 98765 43210'}
                      style={{
                        width: '100%',
                        padding: '10px 14px',
                        borderRadius: 10,
                        border: `1px solid ${borderColor}`,
                        backgroundColor: subtleBg,
                        color: textPrimary,
                        fontSize: '0.875rem',
                        fontWeight: 600,
                        boxSizing: 'border-box',
                      }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: textSecondary, marginBottom: 6 }}>
                      Primary Service City
                    </label>
                    <input
                      type="text"
                      readOnly
                      value="Bengaluru, Karnataka (Radius: 15 km)"
                      style={{
                        width: '100%',
                        padding: '10px 14px',
                        borderRadius: 10,
                        border: `1px solid ${borderColor}`,
                        backgroundColor: subtleBg,
                        color: textPrimary,
                        fontSize: '0.875rem',
                        fontWeight: 600,
                        boxSizing: 'border-box',
                      }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: textSecondary, marginBottom: 6 }}>
                      Years of Professional Experience
                    </label>
                    <input
                      type="text"
                      readOnly
                      value="8+ Years Master Barber"
                      style={{
                        width: '100%',
                        padding: '10px 14px',
                        borderRadius: 10,
                        border: `1px solid ${borderColor}`,
                        backgroundColor: subtleBg,
                        color: textPrimary,
                        fontSize: '0.875rem',
                        fontWeight: 600,
                        boxSizing: 'border-box',
                      }}
                    />
                  </div>
                </div>

                <div style={{ marginTop: 24, padding: 16, backgroundColor: subtleBg, borderRadius: 14, border: `1px solid ${borderColor}` }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: textPrimary, fontWeight: 700, fontSize: '0.875rem' }}>
                    <ShieldCheck size={18} color="#E11D48" />
                    <span>ServiceHub Partner Protection Plan</span>
                  </div>
                  <p style={{ fontSize: '0.8125rem', color: textSecondary, margin: '4px 0 0 0', lineHeight: 1.4 }}>
                    All active visits are insured up to ₹1,00,000 for accidental damage and personal accident coverage. Dedicated 24x7 Partner Hotline: <strong>1800-419-7700</strong>.
                  </p>
                </div>
              </div>
            </div>
  );
};

export default ProviderProfileTab;
