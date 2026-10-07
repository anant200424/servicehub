import React, { useState } from 'react';
import {
  Laptop,
  Smartphone,
  ShieldAlert,
  CheckCircle2,
  Download,
  ShieldCheck,
  PhoneCall,
} from 'lucide-react';

export interface CustomerSessionsAndAuditSectionProps {
  language: 'en' | 'hi';
  isDark: boolean;
  textPrimary: string;
  textSecondary: string;
  cardBg: string;
  subtleBg: string;
  borderColor: string;
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
  filterSection?: 'all' | 'sessions' | 'audit';
}

export const CustomerSessionsAndAuditSection: React.FC<CustomerSessionsAndAuditSectionProps> = ({
  language,
  isDark,
  textPrimary,
  textSecondary,
  cardBg,
  subtleBg,
  borderColor,
  showToast,
  filterSection = 'all',
}) => {
  const [activeSessions, setActiveSessions] = useState([
    {
      id: 'sess-1',
      device: 'Windows 11 PC • Google Chrome 128',
      location: 'Delhi NCR, India',
      ip: '103.21.148.52',
      current: true,
      lastActive: 'Active now',
      type: 'desktop' as const,
    },
    {
      id: 'sess-2',
      device: 'iPhone 15 Pro • Safari Mobile 17.5',
      location: 'Mumbai, Maharashtra',
      ip: '157.34.89.12',
      current: false,
      lastActive: '2 hours ago',
      type: 'mobile' as const,
    },
    {
      id: 'sess-3',
      device: 'MacBook Pro • Firefox 129',
      location: 'Bengaluru, Karnataka',
      ip: '49.207.195.44',
      current: false,
      lastActive: '3 days ago',
      type: 'desktop' as const,
    },
  ]);

  const [securityLogs] = useState([
    {
      id: 'log-1',
      title: 'Two-Factor Challenge Passed',
      desc: 'Enforced TOTP Authenticator verification',
      time: 'Today, 10:14 AM',
      ip: '103.21.148.52 (Delhi, IN)',
      status: 'verified' as const,
    },
    {
      id: 'log-2',
      title: 'Sign-in from Recognized Device',
      desc: 'Windows 11 PC • Chrome 128',
      time: 'Today, 09:30 AM',
      ip: '103.21.148.52 (Delhi, IN)',
      status: 'verified' as const,
    },
    {
      id: 'log-3',
      title: 'Emergency Recovery Codes Generated',
      desc: '8 single-use cryptographic recovery backup codes',
      time: '24 Sep 2026, 16:45',
      ip: '103.21.148.52 (Delhi, IN)',
      status: 'info' as const,
    },
    {
      id: 'log-4',
      title: 'Master Password Rotated',
      desc: 'Updated adhering to NIST SP 800-63B standards',
      time: '12 Sep 2026, 11:20',
      ip: '103.21.148.52 (Delhi, IN)',
      status: 'verified' as const,
    },
  ]);

  const handleRevokeSession = (sessionId: string) => {
    setActiveSessions((prev) => prev.filter((s) => s.id !== sessionId));
    showToast('Session revoked immediately from remote device', 'info');
  };

  const handleRevokeAllOtherSessions = () => {
    setActiveSessions((prev) => prev.filter((s) => s.current));
    showToast('Signed out of all other remote browsers and devices', 'success');
  };

  const handleExportCsv = () => {
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      'Event_ID,Title,Description,Timestamp,IP_Address,Status\n' +
      securityLogs
        .map((l) => `"${l.id}","${l.title}","${l.desc}","${l.time}","${l.ip}","${l.status}"`)
        .join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `servicehub-security-audit-${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Cryptographic security audit trail (.CSV) exported successfully!', 'success');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* 4. ACTIVE SESSIONS & DEVICE MANAGEMENT */}
      {(filterSection === 'all' || filterSection === 'sessions') && (
        <div
          style={{
            backgroundColor: cardBg,
            borderRadius: 20,
            border: `1px solid ${borderColor}`,
            padding: '24px 26px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.02)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16, flexWrap: 'wrap', gap: 10 }}>
            <div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: textPrimary, margin: '0 0 3px 0' }}>
                {language === 'hi' ? 'सक्रिय सत्र और अधिकृत उपकरण' : 'Active Sessions & Authorized Devices'}
              </h3>
              <span style={{ fontSize: '0.78rem', color: textSecondary }}>
                {language === 'hi'
                  ? 'अपने खाते से प्रमाणित उपकरणों की समीक्षा करें और अपरिचित सत्रों को समाप्त करें'
                  : 'Review devices authenticated with your account and revoke unfamiliar sessions'}
              </span>
            </div>
            <button
              type="button"
              onClick={handleRevokeAllOtherSessions}
              style={{
                padding: '6px 14px',
                borderRadius: 8,
                border: isDark ? '1px solid rgba(239,68,68,0.3)' : '1px solid #FECDD3',
                backgroundColor: isDark ? 'rgba(239,68,68,0.1)' : '#FFF1F2',
                color: '#EF4444',
                fontSize: '0.75rem',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 6,
              }}
            >
              <ShieldAlert size={14} />
              <span>Sign Out All Other Devices</span>
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 310px), 1fr))', gap: 12 }}>
            {activeSessions.map((sess) => (
              <div
                key={sess.id}
                style={{
                  padding: '14px 16px',
                  borderRadius: 14,
                  backgroundColor: subtleBg,
                  border: sess.current ? '1.5px solid #10B981' : `1px solid ${borderColor}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: 12,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <div
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: 10,
                      backgroundColor: sess.current ? (isDark ? 'rgba(16,185,129,0.2)' : '#ECFDF5') : (isDark ? '#334155' : '#E2E8F0'),
                      color: sess.current ? '#10B981' : textSecondary,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    {sess.type === 'desktop' ? <Laptop size={20} /> : <Smartphone size={20} />}
                  </div>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontSize: '0.86rem', fontWeight: 700, color: textPrimary }}>
                        {sess.device}
                      </span>
                      {sess.current && (
                        <span
                          style={{
                            fontSize: '0.65rem',
                            fontWeight: 800,
                            padding: '2px 7px',
                            borderRadius: 9999,
                            backgroundColor: '#10B981',
                            color: '#FFFFFF',
                            textTransform: 'uppercase',
                          }}
                        >
                          This Device
                        </span>
                      )}
                    </div>
                    <div style={{ fontSize: '0.74rem', color: textSecondary, marginTop: 2 }}>
                      {sess.location} • IP: {sess.ip} • <span style={{ color: sess.current ? '#10B981' : textSecondary, fontWeight: 600 }}>{sess.lastActive}</span>
                    </div>
                  </div>
                </div>

                {!sess.current && (
                  <button
                    type="button"
                    onClick={() => handleRevokeSession(sess.id)}
                    style={{
                      padding: '5px 12px',
                      borderRadius: 7,
                      border: `1px solid ${borderColor}`,
                      backgroundColor: cardBg,
                      color: '#EF4444',
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    Revoke Session
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5. SECURITY ACTIVITY LOG & AUDIT TRAIL */}
      {(filterSection === 'all' || filterSection === 'audit') && (
        <div
          style={{
            backgroundColor: cardBg,
            borderRadius: 20,
            border: `1px solid ${borderColor}`,
            padding: '24px 26px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.02)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16, flexWrap: 'wrap', gap: 10 }}>
          <div>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: textPrimary, margin: '0 0 3px 0' }}>
              {language === 'hi' ? 'हाल की सुरक्षा घटनाएं और ऑडिट ट्रेल' : 'Recent Security Events & Audit Trail'}
            </h3>
            <span style={{ fontSize: '0.78rem', color: textSecondary }}>
              {language === 'hi'
                ? 'साइन-इन, क्रेडेंशियल संशोधन और 2FA चुनौतियों का छेड़छाड़-स्पष्ट रिकॉर्ड'
                : 'Tamper-evident record of sign-ins, credential modifications, and 2FA challenges'}
            </span>
          </div>
          <button
            type="button"
            onClick={handleExportCsv}
            style={{
              padding: '6px 12px',
              borderRadius: 8,
              border: `1px solid ${borderColor}`,
              backgroundColor: subtleBg,
              color: textPrimary,
              fontSize: '0.74rem',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 5,
              transition: 'all 0.15s ease',
            }}
          >
            <Download size={13} />
            <span>Export CSV</span>
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {securityLogs.map((log) => (
            <div
              key={log.id}
              style={{
                padding: '12px 14px',
                borderRadius: 12,
                backgroundColor: subtleBg,
                border: `1px solid ${borderColor}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 10,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 8,
                    backgroundColor: isDark ? 'rgba(16,185,129,0.15)' : '#ECFDF5',
                    color: '#10B981',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <CheckCircle2 size={16} />
                </div>
                <div>
                  <div style={{ fontSize: '0.82rem', fontWeight: 700, color: textPrimary }}>
                    {log.title}
                  </div>
                  <div style={{ fontSize: '0.72rem', color: textSecondary, marginTop: 1 }}>
                    {log.desc} • <span style={{ opacity: 0.85 }}>IP: {log.ip}</span>
                  </div>
                </div>
              </div>
              <span style={{ fontSize: '0.72rem', fontWeight: 600, color: textSecondary }}>
                {log.time}
              </span>
            </div>
          ))}
        </div>
      </div>
      )}

      {/* 6. ENTERPRISE THREAT ESCALATION & SECURITY CONCIERGE */}
      <div
        style={{
          borderRadius: 16,
          backgroundColor: isDark ? 'rgba(30, 41, 59, 0.5)' : '#F8FAFC',
          border: `1px solid ${borderColor}`,
          padding: '16px 18px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 8,
              backgroundColor: isDark ? 'rgba(59,130,246,0.15)' : '#EFF6FF',
              color: '#3B82F6',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <ShieldCheck size={18} />
          </div>
          <div>
            <span style={{ fontSize: '0.82rem', fontWeight: 700, color: textPrimary, display: 'block' }}>
              24/7 Enterprise Fraud & Escrow Shield
            </span>
            <span style={{ fontSize: '0.72rem', color: textSecondary }}>
              Suspicious activity hotline: <strong style={{ color: '#E11D48' }}>1800-SERVICE-SEC</strong>
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => showToast('Connecting to 24/7 Security Operations Center (SOC)...', 'info')}
          style={{
            padding: '6px 12px',
            borderRadius: 8,
            border: `1px solid ${borderColor}`,
            backgroundColor: cardBg,
            color: textPrimary,
            fontSize: '0.74rem',
            fontWeight: 700,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: 5,
          }}
        >
          <PhoneCall size={12} />
          <span>Contact SOC</span>
        </button>
      </div>
    </div>
  );
};

