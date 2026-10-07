import React from 'react';
import { Save } from 'lucide-react';
import { Button } from '../../common/Button.js';

export interface ProviderCalendarTabProps {
  isDark: boolean;
  language: string;
  schedule: any[];
  setSchedule: React.Dispatch<React.SetStateAction<any[]>>;
  handleSaveSchedule: () => Promise<void> | void;
  isUpdating: boolean;
}

export const ProviderCalendarTab: React.FC<ProviderCalendarTabProps> = ({
  isDark,
  language,
  schedule,
  setSchedule,
  handleSaveSchedule,
  isUpdating,
}) => {
  const cardBg = isDark ? '#0F172A' : '#FFFFFF';
  const subtleBg = isDark ? '#060B13' : '#F8FAFC';
  const inputBg = isDark ? '#1E293B' : '#F8FAFC';
  const borderColor = isDark ? '#1E293B' : '#E2E8F0';
  const textPrimary = isDark ? '#F1F5F9' : '#0F172A';
  const textSecondary = isDark ? '#94A3B8' : '#64748B';

  const getDayName = (d: number) =>
    ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][d] || `Day ${d}`;

  return (
          
            <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
              <div
                style={{
                  backgroundColor: cardBg,
                  borderRadius: 14,
                  border: `1px solid ${borderColor}`,
                  padding: '22px 24px',
                  boxShadow: isDark ? '0 1px 3px rgba(0,0,0,0.4)' : '0 1px 3px rgba(15, 23, 42, 0.04)',
                }}
              >
                <div style={{ marginBottom: 20 }}>
                  <h3 style={{ fontSize: '1.2rem', fontWeight: 800, margin: '0 0 6px 0', color: textPrimary }}>
                    Weekly Working Shifts & Doorstep Slots
                  </h3>
                  <p style={{ fontSize: '0.84rem', color: textSecondary, margin: 0 }}>
                    Configure the days and times when clients can book your specialist salon and grooming visits.
                  </p>
                </div>

                <form onSubmit={handleSaveSchedule}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                    {schedule.map((item, index) => (
                      <div
                        key={item.dayOfWeek}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '14px 18px',
                          borderRadius: 14,
                          border: item.isActive ? `1px solid ${borderColor}` : (isDark ? '1px dashed #334155' : '1px dashed #CBD5E1'),
                          backgroundColor: item.isActive ? cardBg : subtleBg,
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 14, minWidth: 160 }}>
                          <input
                            type="checkbox"
                            checked={item.isActive}
                            onChange={(e) => {
                              const updated = [...schedule];
                              updated[index].isActive = e.target.checked;
                              setSchedule(updated);
                            }}
                            id={`day-${item.dayOfWeek}`}
                            style={{ width: 18, height: 18, accentColor: '#E11D48', cursor: 'pointer' }}
                          />
                          <label
                            htmlFor={`day-${item.dayOfWeek}`}
                            style={{
                              fontSize: '0.92rem',
                              fontWeight: item.isActive ? 700 : 500,
                              color: item.isActive ? textPrimary : textSecondary,
                              cursor: 'pointer',
                            }}
                          >
                            {getDayName(item.dayOfWeek)}
                          </label>
                        </div>

                        {item.isActive ? (
                          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                              <span style={{ fontSize: '0.78rem', color: textSecondary }}>Start:</span>
                              <input
                                type="time"
                                value={item.startTime}
                                onChange={(e) => {
                                  const updated = [...schedule];
                                  updated[index].startTime = e.target.value;
                                  setSchedule(updated);
                                }}
                                style={{
                                  padding: '6px 10px',
                                  borderRadius: 8,
                                  border: `1px solid ${borderColor}`,
                                  backgroundColor: inputBg,
                                  color: textPrimary,
                                  fontSize: '0.84rem',
                                  fontWeight: 600,
                                }}
                              />
                            </div>

                            <span style={{ color: textSecondary }}>to</span>

                            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                              <span style={{ fontSize: '0.78rem', color: textSecondary }}>End:</span>
                              <input
                                type="time"
                                value={item.endTime}
                                onChange={(e) => {
                                  const updated = [...schedule];
                                  updated[index].endTime = e.target.value;
                                  setSchedule(updated);
                                }}
                                style={{
                                  padding: '6px 10px',
                                  borderRadius: 8,
                                  border: `1px solid ${borderColor}`,
                                  backgroundColor: inputBg,
                                  color: textPrimary,
                                  fontSize: '0.84rem',
                                  fontWeight: 600,
                                }}
                              />
                            </div>
                          </div>
                        ) : (
                          <span style={{ fontSize: '0.8125rem', color: textSecondary, fontStyle: 'italic' }}>
                            Marked as Day Off
                          </span>
                        )}
                      </div>
                    ))}
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 24 }}>
                    <Button type="submit" variant="primary" isLoading={isUpdating}>
                      <Save size={16} />
                      <span>Save Availability Schedule</span>
                    </Button>
                  </div>
                </form>
              </div>
            </div>
  );
};

export default ProviderCalendarTab;
