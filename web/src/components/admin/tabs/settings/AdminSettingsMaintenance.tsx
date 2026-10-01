import React from 'react';
import { Server, RefreshCw } from 'lucide-react';
import { Button } from '../../../common/Button.js';
import { useToast } from '../../../common/ToastContext.js';

export interface AdminSettingsMaintenanceProps {
  isDark: boolean;
  language: string;
  isMaintenanceMode: boolean;
  setIsMaintenanceMode: (v: boolean) => void;
  isFlushingCache: boolean;
  handleFlushCache: () => void;
}

export const AdminSettingsMaintenance: React.FC<AdminSettingsMaintenanceProps> = ({
  isDark,
  language,
  isMaintenanceMode,
  setIsMaintenanceMode,
  isFlushingCache,
  handleFlushCache,
}) => {
  const { showToast } = useToast();
  return (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(460px, 1fr))', gap: 20 }}>
                  <div
                    style={{
                      backgroundColor: isDark ? '#162032' : '#FFFFFF',
                      borderRadius: 18,
                      padding: 24,
                      border: isDark ? '1px solid #1E293B' : '1px solid #EEF2F6',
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
                          backgroundColor: isDark ? 'rgba(139, 92, 246, 0.15)' : '#F5F3FF',
                          color: '#8B5CF6',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Server size={20} />
                      </div>
                      <div>
                        <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 800, color: isDark ? '#F8FAFC' : '#1E293B' }}>
                          Platform Maintenance & Edge Nodes
                        </h3>
                        <p style={{ margin: '2px 0 0 0', fontSize: '0.78rem', color: isDark ? '#94A3B8' : '#64748B' }}>
                          Controlled maintenance downtime gates and edge cache invalidation
                        </p>
                      </div>
                    </div>

                    <div
                      style={{
                        padding: 16,
                        borderRadius: 14,
                        backgroundColor: isMaintenanceMode ? (isDark ? 'rgba(239, 68, 68, 0.15)' : '#FEF2F2') : (isDark ? '#0F172A' : '#F8FAFC'),
                        border: isMaintenanceMode ? '1px solid #EF4444' : (isDark ? '1px solid #1E293B' : '1px solid #EEF2F6'),
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}
                    >
                      <div style={{ flex: 1, paddingRight: 16 }}>
                        <div style={{ fontSize: '0.875rem', fontWeight: 800, color: isMaintenanceMode ? '#EF4444' : (isDark ? '#F8FAFC' : '#1E293B') }}>
                          Platform Maintenance Mode (Maintenance Gate)
                        </div>
                        <div style={{ fontSize: '0.75rem', color: isDark ? '#94A3B8' : '#64748B', lineHeight: 1.4, marginTop: 2 }}>
                          When active, client and specialist applications show a scheduled upgrade banner. Administrator dashboards continue operating normally.
                        </div>
                      </div>
                      <input
                        type="checkbox"
                        checked={isMaintenanceMode}
                        onChange={(e) => {
                          setIsMaintenanceMode(e.target.checked);
                          showToast(
                            e.target.checked
                              ? '⚠️ Platform Maintenance Mode Activated'
                              : '✓ Platform returned to normal live traffic',
                            e.target.checked ? 'error' : 'success'
                          );
                        }}
                        style={{ width: 20, height: 20, accentColor: '#EF4444', cursor: 'pointer' }}
                      />
                    </div>

                    <div
                      style={{
                        padding: 16,
                        borderRadius: 14,
                        backgroundColor: isDark ? '#0F172A' : '#F8FAFC',
                        border: isDark ? '1px solid #1E293B' : '1px solid #EEF2F6',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}
                    >
                      <div>
                        <div style={{ fontSize: '0.875rem', fontWeight: 800, color: isDark ? '#F8FAFC' : '#1E293B' }}>
                          Edge Memory & Query Cache (Redis)
                        </div>
                        <div style={{ fontSize: '0.75rem', color: isDark ? '#94A3B8' : '#64748B', marginTop: 2 }}>
                          Memory utilized: <strong>48.2 MB / 512 MB</strong> (12 clusters active)
                        </div>
                      </div>
                      <Button
                        variant="secondary"
                        size="sm"
                        isLoading={isFlushingCache}
                        onClick={handleFlushCache}
                        iconLeft={<RefreshCw size={14} />}
                      >
                        Flush Cache
                      </Button>
                    </div>
                  </div>
                </div>
  );
};
