import React, { useState } from 'react';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Clock,
  Sparkles,
  Info,
} from 'lucide-react';

interface EnterpriseCalendarPickerProps {
  selectedDate: string; // YYYY-MM-DD
  onSelectDate: (dateStr: string) => void;
  minDate?: string; // YYYY-MM-DD (defaults to today)
}

export const EnterpriseCalendarPicker: React.FC<EnterpriseCalendarPickerProps> = ({
  selectedDate,
  onSelectDate,
  minDate,
}) => {
  // Format today's date safely in local time as YYYY-MM-DD
  const today = new Date();
  const todayYear = today.getFullYear();
  const todayMonth = today.getMonth(); // 0-indexed
  const todayDate = today.getDate();
  const todayStr = `${todayYear}-${String(todayMonth + 1).padStart(2, '0')}-${String(todayDate).padStart(2, '0')}`;

  const effectiveMinDate = minDate || todayStr;

  // View state for navigating months
  const initialViewYear = selectedDate ? parseInt(selectedDate.split('-')[0], 10) : todayYear;
  const initialViewMonth = selectedDate ? parseInt(selectedDate.split('-')[1], 10) - 1 : todayMonth;

  const [viewYear, setViewYear] = useState<number>(initialViewYear || todayYear);
  const [viewMonth, setViewMonth] = useState<number>(initialViewMonth ?? todayMonth);

  // Month navigation guards
  const isViewingCurrentOrPastMonth =
    viewYear < todayYear || (viewYear === todayYear && viewMonth <= todayMonth);

  const handlePrevMonth = () => {
    if (isViewingCurrentOrPastMonth) return;
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    // Restrict up to 6 months ahead for booking realism
    const maxFutureMonths = 6;
    const monthsDiff = (viewYear - todayYear) * 12 + (viewMonth - todayMonth);
    if (monthsDiff >= maxFutureMonths) return;

    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  // Calendar calculations
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];
  const dayNamesShort = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay(); // 0 is Sunday

  // Days array for current month view
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  // Helper to format date string
  const formatDateKey = (year: number, month: number, day: number): string => {
    return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  };

  // Quick Preset Shortcuts
  const getShortcutDate = (dayOffset: number): string => {
    const d = new Date();
    d.setDate(d.getDate() + dayOffset);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };

  const todayShortcut = getShortcutDate(0);
  const tomorrowShortcut = getShortcutDate(1);
  const dayAfterShortcut = getShortcutDate(2);

  // Calculate upcoming weekend (Saturday)
  const getUpcomingWeekend = (): string => {
    const d = new Date();
    const currentDay = d.getDay();
    const daysUntilSaturday = (6 - currentDay + 7) % 7 || 7;
    d.setDate(d.getDate() + daysUntilSaturday);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };
  const weekendShortcut = getUpcomingWeekend();

  const handleShortcutClick = (dateStr: string) => {
    onSelectDate(dateStr);
    const [y, m] = dateStr.split('-').map(Number);
    if (y && m) {
      setViewYear(y);
      setViewMonth(m - 1);
    }
  };

  // Human-friendly description of selected date
  const getHumanFriendlyDate = (dateStr: string): string => {
    if (!dateStr) return 'No date selected';
    const [y, m, d] = dateStr.split('-').map(Number);
    if (!y || !m || !d) return dateStr;
    const dateObj = new Date(y, m - 1, d);
    return dateObj.toLocaleDateString('en-US', {
      weekday: 'long',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const getRelativeDayBadge = (dateStr: string): string => {
    if (dateStr === todayShortcut) return '⚡ Today';
    if (dateStr === tomorrowShortcut) return '⚡ Tomorrow';
    if (dateStr === dayAfterShortcut) return '⚡ In 2 Days';
    if (dateStr === weekendShortcut) return '⚡ Upcoming Weekend';
    return '📅 Future Appointment';
  };

  return (
    <div
      style={{
        borderRadius: 16,
        border: '1px solid var(--sh-border)',
        backgroundColor: 'var(--sh-bg-surface)',
        padding: '20px 22px',
        boxShadow: 'var(--sh-shadow-sm)',
        marginBottom: 20,
      }}
    >
      {/* Header with Title and Legend */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
          marginBottom: 16,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              width: 38,
              height: 38,
              borderRadius: 10,
              backgroundColor: 'var(--sh-primary-light)',
              color: 'var(--sh-primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <CalendarIcon size={20} />
          </div>
          <div>
            <div style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--sh-text-primary)' }}>
              Select Appointment Date <span style={{ color: 'var(--sh-primary)' }}>*</span>
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--sh-text-muted)' }}>
              Choose today or any future date. Past dates are strictly restricted.
            </div>
          </div>
        </div>

        {/* Quick Month Navigation */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            backgroundColor: 'var(--sh-bg-subtle)',
            padding: '4px 10px',
            borderRadius: 12,
            border: '1px solid var(--sh-border)',
          }}
        >
          <button
            type="button"
            onClick={handlePrevMonth}
            disabled={isViewingCurrentOrPastMonth}
            title={isViewingCurrentOrPastMonth ? 'Cannot view past months' : 'Previous Month'}
            style={{
              width: 32,
              height: 32,
              borderRadius: 8,
              border: 'none',
              backgroundColor: isViewingCurrentOrPastMonth ? 'transparent' : 'var(--sh-bg-surface)',
              color: isViewingCurrentOrPastMonth ? 'var(--sh-text-muted)' : 'var(--sh-text-primary)',
              cursor: isViewingCurrentOrPastMonth ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              opacity: isViewingCurrentOrPastMonth ? 0.35 : 1,
              transition: 'var(--sh-transition)',
              boxShadow: isViewingCurrentOrPastMonth ? 'none' : '0 1px 2px rgba(0,0,0,0.05)',
            }}
          >
            <ChevronLeft size={18} />
          </button>

          <span
            style={{
              fontSize: '0.875rem',
              fontWeight: 700,
              color: 'var(--sh-text-primary)',
              minWidth: 130,
              textAlign: 'center',
            }}
          >
            {monthNames[viewMonth]} {viewYear}
          </span>

          <button
            type="button"
            onClick={handleNextMonth}
            title="Next Month"
            style={{
              width: 32,
              height: 32,
              borderRadius: 8,
              border: 'none',
              backgroundColor: 'var(--sh-bg-surface)',
              color: 'var(--sh-text-primary)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'var(--sh-transition)',
              boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
            }}
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      {/* Quick 1-Click Shortcut Chips */}
      <div style={{ marginBottom: 16 }}>
        <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--sh-text-muted)', marginBottom: 8 }}>
          QUICK BOOKING PRESETS:
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {[
            { label: 'Today', date: todayShortcut, icon: '⚡' },
            { label: 'Tomorrow', date: tomorrowShortcut, icon: '🌟' },
            { label: 'Day After', date: dayAfterShortcut, icon: '📅' },
            { label: 'This Weekend', date: weekendShortcut, icon: '🏖️' },
          ].map((chip) => {
            const isChipSelected = selectedDate === chip.date;
            return (
              <button
                key={chip.label}
                type="button"
                onClick={() => handleShortcutClick(chip.date)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '6px 14px',
                  borderRadius: 20,
                  fontSize: '0.78rem',
                  fontWeight: isChipSelected ? 700 : 600,
                  border: `1px solid ${isChipSelected ? 'var(--sh-primary)' : 'var(--sh-border)'}`,
                  backgroundColor: isChipSelected ? 'var(--sh-primary)' : 'var(--sh-bg-subtle)',
                  color: isChipSelected ? '#FFFFFF' : 'var(--sh-text-primary)',
                  cursor: 'pointer',
                  transition: 'all 0.18s ease',
                  boxShadow: isChipSelected ? '0 2px 8px rgba(233, 30, 99, 0.22)' : 'none',
                }}
              >
                <span>{chip.icon}</span>
                <span>{chip.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Enterprise Month Calendar Grid */}
      <div
        style={{
          border: '1px solid var(--sh-border)',
          borderRadius: 14,
          padding: '14px',
          backgroundColor: 'var(--sh-bg-subtle)',
        }}
      >
        {/* Day-of-Week Headers */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(7, 1fr)',
            gap: 6,
            textAlign: 'center',
            marginBottom: 8,
          }}
        >
          {dayNamesShort.map((dayName, idx) => (
            <div
              key={dayName}
              style={{
                fontSize: '0.75rem',
                fontWeight: 700,
                color: idx === 0 || idx === 6 ? 'var(--sh-primary)' : 'var(--sh-text-muted)',
                padding: '4px 0',
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
              }}
            >
              {dayName}
            </div>
          ))}
        </div>

        {/* Days Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(7, 1fr)',
            gap: 6,
          }}
        >
          {/* Empty offset padding for days preceding the 1st of the month */}
          {Array.from({ length: firstDayOfWeek }).map((_, idx) => (
            <div key={`empty-${idx}`} style={{ height: 42 }} />
          ))}

          {/* Month Days */}
          {days.map((dayNum) => {
            const dateKey = formatDateKey(viewYear, viewMonth, dayNum);
            const isPast = dateKey < effectiveMinDate;
            const isToday = dateKey === todayStr;
            const isSelected = dateKey === selectedDate;

            return (
              <button
                key={dateKey}
                type="button"
                disabled={isPast}
                onClick={() => onSelectDate(dateKey)}
                title={
                  isPast
                    ? 'Past dates cannot be scheduled'
                    : isToday
                    ? "Today's Date"
                    : `Book for ${dateKey}`
                }
                style={{
                  height: 42,
                  borderRadius: 10,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: isSelected
                    ? '2px solid var(--sh-primary)'
                    : isToday
                    ? '1.5px solid var(--sh-primary-border)'
                    : '1px solid transparent',
                  backgroundColor: isSelected
                    ? 'var(--sh-primary)'
                    : isPast
                    ? 'transparent'
                    : 'var(--sh-bg-surface)',
                  color: isSelected
                    ? '#FFFFFF'
                    : isPast
                    ? 'var(--sh-text-muted)'
                    : 'var(--sh-text-primary)',
                  cursor: isPast ? 'not-allowed' : 'pointer',
                  opacity: isPast ? 0.28 : 1,
                  fontWeight: isSelected ? 800 : isToday ? 700 : 500,
                  fontSize: '0.875rem',
                  position: 'relative',
                  transition: 'all 0.15s ease',
                  boxShadow: isSelected
                    ? '0 3px 10px rgba(233, 30, 99, 0.25)'
                    : 'none',
                }}
              >
                <span>{dayNum}</span>
                {isToday && !isSelected && (
                  <span
                    style={{
                      width: 4,
                      height: 4,
                      borderRadius: '50%',
                      backgroundColor: 'var(--sh-primary)',
                      position: 'absolute',
                      bottom: 4,
                    }}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Direct Native Date Input Fallback & Fast Jump */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 10,
          marginTop: 14,
          paddingTop: 12,
          borderTop: '1px dashed var(--sh-border)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.78rem', color: 'var(--sh-text-muted)' }}>
          <Info size={14} />
          <span>Or jump to custom future date:</span>
        </div>

        <input
          type="date"
          min={effectiveMinDate}
          value={selectedDate}
          onChange={(e) => {
            const val = e.target.value;
            if (val && val >= effectiveMinDate) {
              onSelectDate(val);
              const [y, m] = val.split('-').map(Number);
              if (y && m) {
                setViewYear(y);
                setViewMonth(m - 1);
              }
            }
          }}
          style={{
            padding: '6px 12px',
            borderRadius: 8,
            border: '1px solid var(--sh-border)',
            backgroundColor: 'var(--sh-bg-surface)',
            color: 'var(--sh-text-primary)',
            fontSize: '0.8125rem',
            fontFamily: 'inherit',
            cursor: 'pointer',
            outline: 'none',
          }}
        />
      </div>

      {/* Selected Appointment Date Confirmation Banner */}
      {selectedDate ? (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 12,
            padding: '12px 16px',
            borderRadius: 12,
            backgroundColor: 'var(--sh-primary-light)',
            border: '1px solid var(--sh-primary-border)',
            marginTop: 14,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: '50%',
                backgroundColor: 'var(--sh-primary)',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <CheckCircle2 size={18} />
            </div>
            <div>
              <div style={{ fontSize: '0.875rem', fontWeight: 800, color: 'var(--sh-primary)' }}>
                {getHumanFriendlyDate(selectedDate)}
              </div>
              <div style={{ fontSize: '0.72rem', color: 'var(--sh-text-secondary)', marginTop: 2 }}>
                {getRelativeDayBadge(selectedDate)} • Certified Specialist Available
              </div>
            </div>
          </div>

          <div
            style={{
              padding: '4px 10px',
              borderRadius: 20,
              backgroundColor: '#FFFFFF',
              border: '1px solid var(--sh-primary-border)',
              fontSize: '0.75rem',
              fontWeight: 700,
              color: 'var(--sh-primary)',
              display: 'flex',
              alignItems: 'center',
              gap: 4,
            }}
          >
            <Sparkles size={13} />
            <span>Date Selected & Verified</span>
          </div>
        </div>
      ) : (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '10px 14px',
            borderRadius: 10,
            backgroundColor: 'var(--sh-danger-bg)',
            border: '1px solid var(--sh-danger-border)',
            color: 'var(--sh-danger)',
            fontSize: '0.8rem',
            fontWeight: 600,
            marginTop: 14,
          }}
        >
          <span>⚠️</span>
          <span>Please select an appointment date from the calendar to proceed with booking.</span>
        </div>
      )}
    </div>
  );
};
