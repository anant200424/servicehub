import React, { useState, useEffect } from 'react';
import { Calendar, Clock, MapPin, Check, RefreshCw, ExternalLink, Sparkles } from 'lucide-react';
import { apiRequest } from '../../../services/apiClient.js';
import { 
  formatLocalDateToYMD, 
  formatHumanFriendlyDate, 
  formatHumanFriendlyTimeSlot, 
  parseNaturalDateString,
  formatDisplayDateDMY,
} from '../../../utils/dateFormatter.js';
import { BookingWorkflowCardData } from '../chatbotTypes';

export interface InteractiveBookingCardProps {
  card: BookingWorkflowCardData;
  language: string;
  onConfirm: (payload: { actionId?: string; serviceId: string; date: string; slot: string; addressId?: string }) => void;
  onContinueFullPage: (details: { serviceId: string; date: string; slot: string; addressId?: string }) => void;
  onCancel: (actionId?: string) => void;
}

export const InteractiveBookingCard: React.FC<InteractiveBookingCardProps> = ({
  card,
  language,
  onConfirm,
  onContinueFullPage,
  onCancel,
}) => {
  const isHi = language === 'hi';
  const todayStr = formatLocalDateToYMD(new Date());
  const [selectedDate, setSelectedDate] = useState<string>(card.selectedDate || (card.availableDates?.[0]?.date || todayStr));
  const [selectedSlot, setSelectedSlot] = useState<string>(card.selectedSlot || (card.availableSlots?.[0] || '14:00 - 15:00'));
  const [selectedAddressId, setSelectedAddressId] = useState<string>(card.selectedAddressId || (card.addresses?.[0]?.id || ''));
  const [availableSlots, setAvailableSlots] = useState<string[]>(card.availableSlots || []);
  const [isLoadingSlots, setIsLoadingSlots] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Synchronize state when card props change (e.g. from chatbot NLP extraction)
  useEffect(() => {
    if (card.selectedDate && card.selectedDate !== selectedDate) {
      setSelectedDate(card.selectedDate);
    }
  }, [card.selectedDate]);

  useEffect(() => {
    if (card.selectedSlot && card.selectedSlot !== selectedSlot) {
      setSelectedSlot(card.selectedSlot);
    }
  }, [card.selectedSlot]);

  // Generate 5 quick date pills (Today, Tomorrow, +2d, +3d, +4d) with readable date info
  const quickDates = React.useMemo(() => {
    const list: Array<{ label: string; date: string }> = [];
    const now = new Date();
    for (let i = 0; i < 5; i++) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
      const iso = formatLocalDateToYMD(d);
      const dayNum = d.getDate();
      const monthStr = d.toLocaleDateString(isHi ? 'hi-IN' : 'en-US', { month: 'short' });
      let label = '';
      if (i === 0) label = isHi ? `आज (${dayNum} ${monthStr})` : `Today (${dayNum} ${monthStr})`;
      else if (i === 1) label = isHi ? `कल (${dayNum} ${monthStr})` : `Tomorrow (${dayNum} ${monthStr})`;
      else if (i === 2) label = isHi ? `परसों (${dayNum} ${monthStr})` : `Day After (${dayNum} ${monthStr})`;
      else {
        const weekdayStr = d.toLocaleDateString(isHi ? 'hi-IN' : 'en-US', { weekday: 'short' });
        label = `${weekdayStr}, ${dayNum} ${monthStr}`;
      }
      list.push({ label, date: iso });
    }
    // If the pre-selected date is outside the 5-day window, dynamically append it as an option
    if (selectedDate && !list.some((it) => it.date === selectedDate)) {
      const friendlySelected = formatHumanFriendlyDate(selectedDate, isHi ? 'hi' : 'en');
      list.push({ label: `📅 ${friendlySelected}`, date: selectedDate });
    }
    return list;
  }, [isHi, selectedDate]);

  // Dynamically load real slots when selectedDate changes
  useEffect(() => {
    if (!selectedDate) return;
    if (selectedDate === card.selectedDate && card.availableSlots?.length) {
      setAvailableSlots(card.availableSlots);
      return;
    }
    let isCancelled = false;
    setIsLoadingSlots(true);
    const fetchSlots = async () => {
      try {
        const provId = card.providerId || 'any';
        const res = await apiRequest(`/providers/${provId}/availability?date=${selectedDate}`);
        if (!isCancelled && res.success && res.data?.slots) {
          const avail = res.data.slots.filter((s: any) => s.isAvailable).map((s: any) => s.timeSlot);
          if (avail.length > 0) {
            if (card.selectedSlot && !avail.includes(card.selectedSlot)) {
              avail.push(card.selectedSlot);
            }
            setAvailableSlots(avail);
            if (!avail.includes(selectedSlot)) {
              if (card.selectedSlot && avail.includes(card.selectedSlot)) {
                setSelectedSlot(card.selectedSlot);
              } else {
                setSelectedSlot(avail[0]);
              }
            }
          } else {
            const fallbackSlots = ['09:00 - 10:00', '11:00 - 12:00', '14:00 - 15:00', '15:00 - 16:00', '16:00 - 17:00', '17:00 - 18:00'];
            if (card.selectedSlot && !fallbackSlots.includes(card.selectedSlot)) {
              fallbackSlots.push(card.selectedSlot);
            }
            setAvailableSlots(fallbackSlots);
          }
        }
      } catch {
        if (!isCancelled) {
          const fallbackSlots = ['09:00 - 10:00', '11:00 - 12:00', '14:00 - 15:00', '15:00 - 16:00', '16:00 - 17:00', '17:00 - 18:00'];
          if (card.selectedSlot && !fallbackSlots.includes(card.selectedSlot)) {
            fallbackSlots.push(card.selectedSlot);
          }
          setAvailableSlots(fallbackSlots);
        }
      } finally {
        if (!isCancelled) setIsLoadingSlots(false);
      }
    };
    fetchSlots();
    return () => { isCancelled = true; };
  }, [selectedDate, card.providerId]);

  const selectedAddress = card.addresses?.find((a) => a.id === selectedAddressId) || card.addresses?.[0];
  const isStepDateTime = card.step === 'DATE_TIME';

  return (
    <div
      style={{
        marginTop: 12,
        padding: 14,
        borderRadius: 12,
        backgroundColor: '#F8FAFC',
        border: '1.5px solid #CBD5E1',
        boxShadow: '0 4px 14px rgba(15, 23, 42, 0.06)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: isStepDateTime ? '#2563EB' : '#059669', fontWeight: 800, fontSize: '0.8125rem' }}>
          {isStepDateTime ? <Calendar size={15} /> : <Sparkles size={15} />}
          <span>
            {isStepDateTime 
              ? (isHi ? '📅 तारीख और समय स्लॉट चुनें (Schedule Appointment)' : '📅 Select Date & Time Slot')
              : (isHi ? '📋 बुकिंग सारांश एवं पुष्टि' : '📋 Booking Summary & Confirmation')}
          </span>
        </div>
        <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#475569', backgroundColor: '#EDF2F7', padding: '2px 8px', borderRadius: 9999 }}>
          ₹{card.summary?.totalAmount || card.basePrice}
        </span>
      </div>

      <div style={{ fontWeight: 800, fontSize: '0.9375rem', color: '#0F172A', marginBottom: 8 }}>
        🧹 {card.serviceName}
      </div>

      {/* Date & Time Selector */}
      <div style={{ marginBottom: 10, padding: 12, backgroundColor: '#FFFFFF', borderRadius: 8, border: '1px solid #E2E8F0' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
          <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#1E293B', display: 'flex', alignItems: 'center', gap: 5 }}>
            <Calendar size={14} color="#2563EB" />
            <span>{isHi ? 'तारीख चुनें (Select Date):' : 'Select Appointment Date:'}</span>
          </div>
          {/* Custom Date Input with Indian DD/MM/YYYY Badge */}
          <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center' }}>
            <div
              style={{
                padding: '4px 10px',
                fontSize: '0.78rem',
                fontWeight: 700,
                borderRadius: 6,
                border: '1.5px solid #93C5FD',
                backgroundColor: '#EFF6FF',
                color: '#1D4ED8',
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                cursor: 'pointer',
              }}
            >
              <Calendar size={13} color="#2563EB" />
              <span>{formatDisplayDateDMY(selectedDate)}</span>
              <span style={{ fontSize: '0.65rem', color: '#60A5FA' }}>▼</span>
            </div>
            <input
              type="date"
              id="sh-chat-date-picker-input"
              min={todayStr}
              value={selectedDate}
              onChange={(e) => {
                if (e.target.value) {
                  setSelectedDate(e.target.value);
                  card.selectedDate = e.target.value;
                }
              }}
              style={{
                position: 'absolute',
                inset: 0,
                opacity: 0,
                cursor: 'pointer',
                width: '100%',
                height: '100%',
              }}
            />
          </div>
        </div>

        {/* Selected Date Confirmation Banner */}
        <div style={{
          marginBottom: 10,
          padding: '6px 10px',
          borderRadius: 6,
          backgroundColor: '#EFF6FF',
          border: '1px solid #BFDBFE',
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          fontSize: '0.78rem',
          fontWeight: 700,
          color: '#1E40AF',
        }}>
          <span>📅 {isHi ? 'चयनित तारीख:' : 'Selected:'}</span>
          <span style={{ color: '#1D4ED8' }}>{formatHumanFriendlyDate(selectedDate, isHi ? 'hi' : 'en')}</span>
        </div>

        {/* Quick Date Pills */}
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>
          {quickDates.map((d, i) => (
            <button
              key={i}
              type="button"
              onClick={() => {
                setSelectedDate(d.date);
                card.selectedDate = d.date;
              }}
              style={{
                padding: '6px 12px',
                borderRadius: 6,
                fontSize: '0.75rem',
                fontWeight: selectedDate === d.date ? 800 : 500,
                backgroundColor: selectedDate === d.date ? '#2563EB' : '#F1F5F9',
                color: selectedDate === d.date ? '#FFFFFF' : '#334155',
                border: selectedDate === d.date ? '1px solid #1D4ED8' : '1px solid #E2E8F0',
                cursor: 'pointer',
                transition: 'all 120ms ease',
              }}
            >
              {d.label}
            </button>
          ))}
        </div>

        <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#1E293B', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 5 }}>
          <Clock size={14} color="#059669" />
          <span>{isHi ? 'उपलब्ध समय स्लॉट (Time Slot):' : 'Available Time Slots:'}</span>
          {isLoadingSlots && <span style={{ fontSize: '0.6875rem', color: '#64748B' }}>({isHi ? 'स्लॉट लोड हो रहे हैं...' : 'Loading slots...'})</span>}
        </div>

        {/* Selected Slot Confirmation Banner */}
        {selectedSlot && (
          <div style={{
            marginBottom: 8,
            padding: '5px 10px',
            borderRadius: 6,
            backgroundColor: '#ECFDF5',
            border: '1px solid #A7F3D0',
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            fontSize: '0.78rem',
            fontWeight: 700,
            color: '#047857',
          }}>
            <span>⏰ {isHi ? 'चयनित समय:' : 'Selected Time:'}</span>
            <span style={{ color: '#059669' }}>{formatHumanFriendlyTimeSlot(selectedSlot, isHi ? 'hi' : 'en')}</span>
          </div>
        )}

        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {availableSlots.map((slot, i) => (
            <button
              key={i}
              type="button"
              onClick={() => {
                setSelectedSlot(slot);
                card.selectedSlot = slot;
              }}
              style={{
                padding: '6px 10px',
                borderRadius: 6,
                fontSize: '0.74rem',
                fontWeight: selectedSlot === slot ? 800 : 500,
                backgroundColor: selectedSlot === slot ? '#059669' : '#F1F5F9',
                color: selectedSlot === slot ? '#FFFFFF' : '#334155',
                border: selectedSlot === slot ? '1px solid #047857' : '1px solid #E2E8F0',
                cursor: 'pointer',
                transition: 'all 120ms ease',
              }}
            >
              {formatHumanFriendlyTimeSlot(slot, isHi ? 'hi' : 'en')}
            </button>
          ))}
        </div>
      </div>

      {/* Address Row with Selector */}
      <div style={{ marginBottom: 10, padding: 10, backgroundColor: '#FFFFFF', borderRadius: 8, border: '1px solid #E2E8F0' }}>
        <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#1E293B', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 5 }}>
          <MapPin size={14} color="#D97706" />
          <span>{isHi ? 'सेवा का पता (Doorstep Address):' : 'Service Address:'}</span>
        </div>
        {card.addresses && card.addresses.length > 1 ? (
          <select
            value={selectedAddressId}
            onChange={(e) => setSelectedAddressId(e.target.value)}
            style={{
              width: '100%',
              padding: '6px 8px',
              fontSize: '0.75rem',
              fontWeight: 600,
              borderRadius: 6,
              border: '1.5px solid #CBD5E1',
              backgroundColor: '#FFFFFF',
              color: '#0F172A',
            }}
          >
            {card.addresses.map((a) => (
              <option key={a.id} value={a.id}>
                🏠 {a.label}: {a.street}, {a.city} {a.isDefault ? '(Default)' : ''}
              </option>
            ))}
          </select>
        ) : selectedAddress ? (
          <div style={{ fontSize: '0.78rem', color: '#0F172A', fontWeight: 600 }}>
            🏠 {selectedAddress.label}: {selectedAddress.street}, {selectedAddress.city}
          </div>
        ) : (
          <div style={{ fontSize: '0.75rem', color: '#64748B' }}>
            {isHi ? 'डिफ़ॉल्ट पता निर्धारित किया जाएगा' : 'Default doorstep address will be used'}
          </div>
        )}
        {card.providerName && (
          <div style={{ fontSize: '0.75rem', color: '#475569', marginTop: 6 }}>
            👤 <strong>{isHi ? 'सत्यापित विशेषज्ञ:' : 'Specialist:'}</strong> {card.providerName}
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <div style={{ display: 'flex', gap: 6 }}>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={async () => {
              setIsSubmitting(true);
              try {
                await onConfirm({
                  actionId: card.actionId,
                  serviceId: card.serviceId,
                  date: selectedDate,
                  slot: selectedSlot,
                  addressId: selectedAddressId,
                });
              } finally {
                setIsSubmitting(false);
              }
            }}
            style={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
              padding: '10px 14px',
              borderRadius: 8,
              border: 'none',
              backgroundColor: isSubmitting ? '#6EE7B7' : (isStepDateTime ? '#2563EB' : '#10B981'),
              color: '#FFFFFF',
              fontSize: '0.8125rem',
              fontWeight: 800,
              cursor: isSubmitting ? 'not-allowed' : 'pointer',
              boxShadow: isStepDateTime ? '0 2px 6px rgba(37, 99, 235, 0.3)' : '0 2px 6px rgba(16, 185, 129, 0.3)',
            }}
          >
            {isSubmitting ? (
              isHi ? 'प्रक्रिया जारी है...' : 'Processing...'
            ) : isStepDateTime ? (
              <>
                <Calendar size={16} /> {isHi ? '👉 इस समय पर आगे बढ़ें' : '👉 Proceed with Selected Slot'}
              </>
            ) : (
              <>
                <Check size={16} /> {isHi ? 'बुकिंग कन्फर्म करें' : 'Confirm Booking'}
              </>
            )}
          </button>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => onCancel(card.actionId)}
            style={{
              padding: '10px 14px',
              borderRadius: 8,
              border: '1px solid #CBD5E1',
              backgroundColor: '#FFFFFF',
              color: '#64748B',
              fontSize: '0.8125rem',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            {isHi ? 'रद्द करें' : 'Cancel'}
          </button>
        </div>

        {/* Continue on Full Page */}
        <button
          type="button"
          onClick={() =>
            onContinueFullPage({
              serviceId: card.serviceId,
              date: selectedDate,
              slot: selectedSlot,
              addressId: selectedAddressId,
            })
          }
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
            padding: '8px 10px',
            borderRadius: 6,
            border: '1px solid #93C5FD',
            backgroundColor: '#EFF6FF',
            color: '#1D4ED8',
            fontSize: '0.75rem',
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          <ExternalLink size={13} /> {isHi ? 'बाकी जानकारी के लिए पूरा Booking Page खोलें' : 'Continue on Full Booking Page'}
        </button>
      </div>
    </div>
  );
};
