import React from 'react';
import { MapPin, Zap } from 'lucide-react';

export interface AdminSettingsDispatchProps {
  isDark: boolean;
  language: string;
  maxDispatchRadius: number;
  setMaxDispatchRadius: (v: number) => void;
  matchAlgorithm: 'PROXIMITY_RATING' | 'FASTEST_ETA' | 'ROUND_ROBIN';
  setMatchAlgorithm: (v: 'PROXIMITY_RATING' | 'FASTEST_ETA' | 'ROUND_ROBIN') => void;
  autoAssignBookings: boolean;
  setAutoAssignBookings: (v: boolean) => void;
  instantOcrKyc: boolean;
  setInstantOcrKyc: (v: boolean) => void;
}

export const AdminSettingsDispatch: React.FC<AdminSettingsDispatchProps> = ({
  isDark,
  language,
  maxDispatchRadius,
  setMaxDispatchRadius,
  matchAlgorithm,
  setMatchAlgorithm,
  autoAssignBookings,
  setAutoAssignBookings,
  instantOcrKyc,
  setInstantOcrKyc,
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
                      gap: 20,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div
                        style={{
                          width: 40,
                          height: 40,
                          borderRadius: 10,
                          backgroundColor: isDark ? 'rgba(16, 185, 129, 0.15)' : '#ECFDF5',
                          color: '#10B981',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <MapPin size={20} />
                      </div>
                      <div>
                        <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 800, color: isDark ? '#F8FAFC' : '#1E293B' }}>
                          Fleet Dispatch Radius & Algorithms
                        </h3>
                        <p style={{ margin: '2px 0 0 0', fontSize: '0.78rem', color: isDark ? '#94A3B8' : '#64748B' }}>
                          Control automatic specialist matchmaking criteria and travel boundaries
                        </p>
                      </div>
                    </div>

                    {/* Dispatch Radius Slider */}
                    <div
                      style={{
                        padding: 16,
                        borderRadius: 12,
                        backgroundColor: isDark ? '#0F172A' : '#F8FAFC',
                        border: isDark ? '1px solid #1E293B' : '1px solid #E2E8F0',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                        <span style={{ fontSize: '0.85rem', fontWeight: 700, color: isDark ? '#F8FAFC' : '#1E293B' }}>
                          Max Dispatch Search Radius:
                        </span>
                        <span
                          style={{
                            padding: '3px 10px',
                            borderRadius: 8,
                            backgroundColor: '#10B981',
                            color: '#FFFFFF',
                            fontWeight: 800,
                            fontSize: '0.85rem',
                          }}
                        >
                          {maxDispatchRadius} km
                        </span>
                      </div>
                      <input
                        type="range"
                        min="10"
                        max="50"
                        step="5"
                        value={maxDispatchRadius}
                        onChange={(e) => setMaxDispatchRadius(Number(e.target.value))}
                        style={{ width: '100%', accentColor: '#10B981', cursor: 'pointer' }}
                      />
                    </div>

                    {/* Match Algorithm Selection */}
                    <div>
                      <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 700, color: isDark ? '#F8FAFC' : '#1E293B', marginBottom: 8 }}>
                        Specialist Match Algorithm
                      </label>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                        {([
                          { id: 'PROXIMITY_RATING', title: 'Smart Hybrid (Proximity + 4.8★ Rating)', desc: 'Prioritizes highest rated nearby specialists with zero recent complaints' },
                          { id: 'FASTEST_ETA', title: 'Fastest Estimated Arrival (ETA First)', desc: 'Optimizes for minimum client doorstep arrival wait time' },
                          { id: 'ROUND_ROBIN', title: 'Fair Load Balancing (Round Robin)', desc: 'Evenly distributes incoming orders among all active certified partners' },
                        ] as const).map((algo) => (
                          <div
                            key={algo.id}
                            onClick={() => setMatchAlgorithm(algo.id)}
                            style={{
                              padding: '12px 14px',
                              borderRadius: 12,
                              border: matchAlgorithm === algo.id ? '1.5px solid #10B981' : (isDark ? '1px solid #1E293B' : '1px solid #E2E8F0'),
                              backgroundColor: matchAlgorithm === algo.id ? (isDark ? 'rgba(16, 185, 129, 0.12)' : '#ECFDF5') : (isDark ? '#0F172A' : '#F8FAFC'),
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                            }}
                          >
                            <div>
                              <div style={{ fontSize: '0.85rem', fontWeight: 800, color: isDark ? '#F8FAFC' : '#1E293B' }}>
                                {algo.title}
                              </div>
                              <div style={{ fontSize: '0.74rem', color: isDark ? '#94A3B8' : '#64748B' }}>
                                {algo.desc}
                              </div>
                            </div>
                            <input
                              type="radio"
                              name="matchAlgo"
                              checked={matchAlgorithm === algo.id}
                              onChange={() => setMatchAlgorithm(algo.id)}
                              style={{ accentColor: '#10B981', cursor: 'pointer' }}
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Auto-Dispatch & DigiLocker OCR */}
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
                          backgroundColor: isDark ? 'rgba(245, 158, 11, 0.15)' : '#FFFBEB',
                          color: '#F59E0B',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Zap size={20} />
                      </div>
                      <div>
                        <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 800, color: isDark ? '#F8FAFC' : '#1E293B' }}>
                          Instant Automation Toggles
                        </h3>
                        <p style={{ margin: '2px 0 0 0', fontSize: '0.78rem', color: isDark ? '#94A3B8' : '#64748B' }}>
                          Autonomous order dispatching and paperless credential verification
                        </p>
                      </div>
                    </div>

                    {/* Auto Assign Toggle */}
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
                          Automated Order Assignment
                        </div>
                        <div style={{ fontSize: '0.75rem', color: isDark ? '#94A3B8' : '#64748B', lineHeight: 1.4, marginTop: 2 }}>
                          Immediately pairs paid orders with available online specialists without waiting for manual admin dispatch approval.
                        </div>
                      </div>
                      <input
                        type="checkbox"
                        checked={autoAssignBookings}
                        onChange={(e) => setAutoAssignBookings(e.target.checked)}
                        style={{ width: 20, height: 20, accentColor: '#10B981', cursor: 'pointer' }}
                      />
                    </div>

                    {/* DigiLocker Instant OCR Toggle */}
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
                          DigiLocker & Aadhaar OCR Auto-Verification
                        </div>
                        <div style={{ fontSize: '0.75rem', color: isDark ? '#94A3B8' : '#64748B', lineHeight: 1.4, marginTop: 2 }}>
                          Instantly validates government photo IDs via national OCR gateway, allowing provisional on-duty status within 90 seconds.
                        </div>
                      </div>
                      <input
                        type="checkbox"
                        checked={instantOcrKyc}
                        onChange={(e) => setInstantOcrKyc(e.target.checked)}
                        style={{ width: 20, height: 20, accentColor: '#10B981', cursor: 'pointer' }}
                      />
                    </div>
                  </div>
                </div>
  );
};
