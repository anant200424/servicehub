import React from 'react';
import { ShieldCheck } from 'lucide-react';

export interface AdminSettingsSecurityProps {
  isDark: boolean;
  language: string;
  enforceDoorstepOtp: boolean;
  setEnforceDoorstepOtp: (v: boolean) => void;
  maskCustomerPhone: boolean;
  setMaskCustomerPhone: (v: boolean) => void;
  sosEmergencyHotline: boolean;
  setSosEmergencyHotline: (v: boolean) => void;
}

export const AdminSettingsSecurity: React.FC<AdminSettingsSecurityProps> = ({
  isDark,
  language,
  enforceDoorstepOtp,
  setEnforceDoorstepOtp,
  maskCustomerPhone,
  setMaskCustomerPhone,
  sosEmergencyHotline,
  setSosEmergencyHotline,
}) => {
  return (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(460px, 1fr))', gap: 20 }}>
                  <div
                    className="sh-admin-card"
                    style={{
                      backgroundColor: isDark ? '#111827' : '#FFFFFF',
                      borderRadius: 14,
                      padding: 24,
                      border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #E2E8F0',
                      boxShadow: isDark ? '0 4px 14px rgba(0,0,0,0.35)' : '0 1px 3px rgba(15, 23, 42, 0.04)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 16,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div
                        style={{
                          width: 40,
                          height: 40,
                          borderRadius: 10,
                          backgroundColor: isDark ? 'rgba(225, 29, 72, 0.15)' : '#FFF1F2',
                          color: '#E11D48',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <ShieldCheck size={20} />
                      </div>
                      <div>
                        <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 800, color: isDark ? '#F8FAFC' : '#1E293B' }}>
                          Doorstep Verification & Phone Privacy
                        </h3>
                        <p style={{ margin: '2px 0 0 0', fontSize: '0.78rem', color: isDark ? '#94A3B8' : '#64748B' }}>
                          Customer safety protocols and anti-disintermediation telephony
                        </p>
                      </div>
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '14px 16px',
                        borderRadius: 12,
                        backgroundColor: isDark ? '#0F172A' : '#F8FAFC',
                        border: isDark ? '1px solid #1E293B' : '1px solid #E2E8F0',
                      }}
                    >
                      <div style={{ flex: 1, paddingRight: 16 }}>
                        <div style={{ fontSize: '0.875rem', fontWeight: 800, color: isDark ? '#F8FAFC' : '#1E293B' }}>
                          Mandatory 4-Digit Doorstep Completion OTP
                        </div>
                        <div style={{ fontSize: '0.75rem', color: isDark ? '#94A3B8' : '#64748B', lineHeight: 1.4, marginTop: 2 }}>
                          Specialists cannot close a visit or trigger payout release without the customer providing their dynamic arrival verification code.
                        </div>
                      </div>
                      <input
                        type="checkbox"
                        checked={enforceDoorstepOtp}
                        onChange={(e) => setEnforceDoorstepOtp(e.target.checked)}
                        style={{ width: 20, height: 20, accentColor: '#E11D48', cursor: 'pointer' }}
                      />
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '14px 16px',
                        borderRadius: 12,
                        backgroundColor: isDark ? '#0F172A' : '#F8FAFC',
                        border: isDark ? '1px solid #1E293B' : '1px solid #E2E8F0',
                      }}
                    >
                      <div style={{ flex: 1, paddingRight: 16 }}>
                        <div style={{ fontSize: '0.875rem', fontWeight: 800, color: isDark ? '#F8FAFC' : '#1E293B' }}>
                          Cloud Telephony Number Masking (Exotel/Twilio)
                        </div>
                        <div style={{ fontSize: '0.75rem', color: isDark ? '#94A3B8' : '#64748B', lineHeight: 1.4, marginTop: 2 }}>
                          Masks real customer and specialist phone numbers with temporary bridge numbers to protect customer privacy and prevent off-platform poaching.
                        </div>
                      </div>
                      <input
                        type="checkbox"
                        checked={maskCustomerPhone}
                        onChange={(e) => setMaskCustomerPhone(e.target.checked)}
                        style={{ width: 20, height: 20, accentColor: '#E11D48', cursor: 'pointer' }}
                      />
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '14px 16px',
                        borderRadius: 12,
                        backgroundColor: isDark ? '#0F172A' : '#F8FAFC',
                        border: isDark ? '1px solid #1E293B' : '1px solid #E2E8F0',
                      }}
                    >
                      <div style={{ flex: 1, paddingRight: 16 }}>
                        <div style={{ fontSize: '0.875rem', fontWeight: 800, color: isDark ? '#F8FAFC' : '#1E293B' }}>
                          24x7 Customer SOS Emergency Panic Button
                        </div>
                        <div style={{ fontSize: '0.75rem', color: isDark ? '#94A3B8' : '#64748B', lineHeight: 1.4, marginTop: 2 }}>
                          Enables floating emergency panic action during in-progress home visits with direct connection to emergency response team.
                        </div>
                      </div>
                      <input
                        type="checkbox"
                        checked={sosEmergencyHotline}
                        onChange={(e) => setSosEmergencyHotline(e.target.checked)}
                        style={{ width: 20, height: 20, accentColor: '#E11D48', cursor: 'pointer' }}
                      />
                    </div>
                  </div>
                </div>
  );
};
