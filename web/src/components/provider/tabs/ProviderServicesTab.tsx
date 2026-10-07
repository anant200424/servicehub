import React from 'react';
import { Plus, Trash2, Clock } from 'lucide-react';
import { Button } from '../../common/Button.js';

export interface ProviderServicesTabProps {
  isDark: boolean;
  language: string;
  servicesOffered: any[];
  setIsAddSkillModalOpen: (open: boolean) => void;
  handleToggleService: (srvId: string) => void;
  handleDeleteService: (srvId: string, srvName?: string) => void;
}

export const ProviderServicesTab: React.FC<ProviderServicesTabProps> = ({
  isDark,
  language,
  servicesOffered,
  setIsAddSkillModalOpen,
  handleToggleService,
  handleDeleteService,
}) => {
  const cardBg = isDark ? '#0F172A' : '#FFFFFF';
  const borderColor = isDark ? '#1E293B' : '#E2E8F0';
  const textPrimary = isDark ? '#F1F5F9' : '#0F172A';
  const textSecondary = isDark ? '#94A3B8' : '#64748B';

  return (
          
            <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  backgroundColor: cardBg,
                  borderRadius: 16,
                  padding: '18px 24px',
                  border: `1px solid ${borderColor}`,
                  flexWrap: 'wrap',
                  gap: 14,
                }}
              >
                <div>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 800, margin: 0, color: textPrimary }}>
                    {language === 'hi' ? 'विशेषज्ञ सेवा कैटलॉग व दरें' : 'Specialist Catalog & Rates'}
                  </h3>
                  <p style={{ fontSize: '0.8125rem', color: textSecondary, margin: '2px 0 0 0' }}>
                    {language === 'hi'
                      ? 'ग्राहकों को सीधे घर पर मिलने वाली सेवाएं सक्षम या रोकें और नया कौशल जोड़ें।'
                      : 'Enable, pause, or add specific doorstep services you provide to clients.'}
                  </p>
                </div>

                <Button
                  variant="primary"
                  size="sm"
                  type="button"
                  onClick={() => setIsAddSkillModalOpen(true)}
                  iconLeft={<Plus size={15} />}
                >
                  <span>{language === 'hi' ? '+ नया कौशल जोड़ें' : '+ Add New Skill'}</span>
                </Button>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 18 }}>
                {servicesOffered.map((srv) => (
                  <div
                    key={srv.id}
                    style={{
                      backgroundColor: cardBg,
                      borderRadius: 14,
                      border: srv.isActive ? `1px solid ${borderColor}` : `1px dashed ${isDark ? '#475569' : '#CBD5E1'}`,
                      padding: '20px 22px',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      opacity: srv.isActive ? 1 : 0.65,
                      boxShadow: isDark ? '0 1px 3px rgba(0,0,0,0.4)' : '0 1px 3px rgba(15, 23, 42, 0.04)',
                      transition: 'all 0.2s ease',
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                        <span
                          style={{
                            backgroundColor: isDark ? 'rgba(37,99,235,0.15)' : '#EFF6FF',
                            color: '#3B82F6',
                            fontSize: '0.72rem',
                            fontWeight: 700,
                            padding: '3px 8px',
                            borderRadius: 6,
                            textTransform: 'uppercase',
                          }}
                        >
                          {srv.category}
                        </span>

                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          {/* Active Toggle Switch */}
                          <button
                            type="button"
                            onClick={() => handleToggleService(srv.id)}
                            style={{
                              padding: '4px 10px',
                              borderRadius: 14,
                              border: 'none',
                              backgroundColor: srv.isActive
                                ? (isDark ? 'rgba(16,185,129,0.2)' : '#DCFCE7')
                                : (isDark ? 'rgba(255,255,255,0.06)' : '#F1F5F9'),
                              color: srv.isActive ? '#10B981' : textSecondary,
                              fontSize: '0.72rem',
                              fontWeight: 700,
                              cursor: 'pointer',
                            }}
                          >
                            {srv.isActive
                              ? (language === 'hi' ? 'सक्रिय' : 'Active for Clients')
                              : (language === 'hi' ? 'रोक दिया' : 'Paused')}
                          </button>

                          {/* Delete Skill Button */}
                          <button
                            type="button"
                            onClick={() => handleDeleteService(srv.id, srv.name)}
                            title="Remove Skill"
                            style={{
                              background: 'none',
                              border: 'none',
                              color: textSecondary,
                              padding: '4px',
                              cursor: 'pointer',
                              borderRadius: 6,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                            }}
                            onMouseEnter={(e) => { e.currentTarget.style.color = '#E11D48'; }}
                            onMouseLeave={(e) => { e.currentTarget.style.color = textSecondary; }}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>

                      <h4 style={{ fontSize: '1.05rem', fontWeight: 800, margin: '0 0 6px 0', color: textPrimary }}>
                        {srv.name}
                      </h4>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12, color: textSecondary, fontSize: '0.8125rem' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                          <Clock size={13} />
                          {srv.duration}
                        </span>
                        <span>•</span>
                        <span>{srv.completedJobs} {language === 'hi' ? 'पूरे हुए' : 'completed visits'}</span>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 20, paddingTop: 14, borderTop: `1px solid ${borderColor}` }}>
                      <div>
                        <span style={{ fontSize: '0.6875rem', color: textSecondary, textTransform: 'uppercase', fontWeight: 700 }}>
                          {language === 'hi' ? 'मूल दर' : 'Base Rate'}
                        </span>
                        <div style={{ fontSize: '1.3rem', fontWeight: 800, color: '#E11D48' }}>
                          ₹{srv.basePrice}
                        </div>
                      </div>

                      <div style={{ textAlign: 'right' }}>
                        <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#10B981', display: 'block' }}>
                          {language === 'hi' ? 'आपका सीधा पेआउट:' : 'Partner Net:'} ₹{Math.round(srv.basePrice * 0.85)}
                        </span>
                        <span style={{ fontSize: '0.65rem', color: textSecondary }}>
                          (15% platform &amp; insurance)
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
  );
};

export default ProviderServicesTab;
