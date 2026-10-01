import React from 'react';
import { Skeleton } from '../common/Skeleton.js';
import { EnterpriseCalendarPicker } from '../customer/EnterpriseCalendarPicker.js';

export interface BookingStepScheduleProps {
  language: string;
  selectedDate: string;
  setSelectedDate: (date: string) => void;
  selectedSlot: string;
  setSelectedSlot: (slot: string) => void;
  isSlotLoading: boolean;
  slots: any[];
}

export const BookingStepSchedule: React.FC<BookingStepScheduleProps> = ({
  language,
  selectedDate,
  setSelectedDate,
  selectedSlot,
  setSelectedSlot,
  isSlotLoading,
  slots,
}) => {
  return (
    <div className="sh-card">
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 18 }}>
        <div
          style={{
            width: 32,
            height: 32,
            borderRadius: 'var(--sh-radius-full)',
            backgroundColor: 'var(--sh-primary-light)',
            color: 'var(--sh-primary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 700,
            fontSize: '0.875rem',
          }}
        >
          1
        </div>
        <h2 style={{ fontSize: '1.125rem', fontWeight: 700 }}>
          {language === 'hi' ? 'Date और Time चुनें' : 'Choose Appointment Date & Slot'}
        </h2>
      </div>

      {/* Enterprise Calendar Date Picker */}
      <EnterpriseCalendarPicker
        selectedDate={selectedDate}
        onSelectDate={(date) => setSelectedDate(date)}
      />

      {/* Slot Selector */}
      <div>
        <label className="sh-label" style={{ marginBottom: 8, display: 'block' }}>
          {language === 'hi' ? 'उपलब्ध Time Slots' : 'Available Hourly Slots'}
        </label>

        {isSlotLoading ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <Skeleton key={n} height="40px" />
            ))}
          </div>
        ) : slots.length === 0 ? (
          <p style={{ color: 'var(--sh-text-muted)', fontSize: '0.875rem' }}>
            {language === 'hi'
              ? 'इस दिन कोई Slot उपलब्ध नहीं है। कृपया दूसरा दिन चुनें।'
              : 'No available slots for this date. Please select another day.'}
          </p>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: 10 }}>
            {slots.map((s) => {
              const isSelected = selectedSlot === s.timeSlot;
              return (
                <button
                  key={s.timeSlot}
                  type="button"
                  disabled={!s.isAvailable}
                  onClick={() => setSelectedSlot(s.timeSlot)}
                  style={{
                    padding: '10px 12px',
                    borderRadius: 'var(--sh-radius-md)',
                    border: `1px solid ${isSelected ? 'var(--sh-primary)' : 'var(--sh-border)'}`,
                    backgroundColor: isSelected
                      ? 'var(--sh-primary)'
                      : !s.isAvailable
                      ? 'var(--sh-bg-subtle)'
                      : 'var(--sh-bg-surface)',
                    color: isSelected
                      ? '#FFFFFF'
                      : !s.isAvailable
                      ? 'var(--sh-text-muted)'
                      : 'var(--sh-text-primary)',
                    cursor: s.isAvailable ? 'pointer' : 'not-allowed',
                    fontSize: '0.8125rem',
                    fontWeight: 600,
                    transition: 'var(--sh-transition)',
                  }}
                >
                  {s.timeSlot}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
