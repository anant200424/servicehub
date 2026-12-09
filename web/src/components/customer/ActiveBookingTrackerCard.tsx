import React from 'react';
import { Badge } from '../common/Badge.js';
import { Button } from '../common/Button.js';
import { 
  Calendar, 
  Clock, 
  MapPin, 
  Phone, 
  ShieldCheck, 
  Sparkles, 
  UserCheck, 
  Truck, 
  Wrench, 
  CheckCircle2, 
  ChevronRight,
  KeyRound
} from 'lucide-react';
import { useThemeLanguage } from '../../context/ThemeLanguageContext.js';

export interface ActiveBookingTrackerProps {
  booking: any;
  onNavigate?: (route: string, params?: any) => void;
  onOpenSupport?: () => void;
}

export const ActiveBookingTrackerCard: React.FC<ActiveBookingTrackerProps> = ({
  booking,
  onNavigate,
  onOpenSupport: _onOpenSupport,
}) => {
  const { language, theme } = useThemeLanguage();
  if (!booking) return null;

  const isDark = theme === 'dark';
  const cardBg = isDark ? '#0F172A' : '#FFFFFF';
  const borderColor = isDark ? '#1E293B' : '#E8EBF0';
  const textPrimary = isDark ? '#F8FAFC' : '#172033';
  const textSecondary = isDark ? '#94A3B8' : '#5F6878';
  const innerBg = isDark ? '#162032' : '#F8FAFC';

  const service = booking.serviceId || booking.service || {};
  const provider = booking.providerId || booking.provider || {};
  const specialistUser = provider.userId || provider.user || provider || {};
  const address = booking.addressId || booking.address || {};

  // Status progression mapping
  const steps = [
    { key: 'CONFIRMED', label: language === 'hi' ? 'Booking Confirm' : 'Confirmed', icon: CheckCircle2 },
    { key: 'ACCEPTED', label: language === 'hi' ? 'Specialist Assigned' : 'Assigned', icon: UserCheck },
    { key: 'ON_THE_WAY', label: language === 'hi' ? 'रास्ते में हैं' : 'On The Way', icon: Truck },
    { key: 'IN_PROGRESS', label: language === 'hi' ? 'Service शुरू' : 'In Progress', icon: Wrench },
    { key: 'COMPLETED', label: language === 'hi' ? 'काम पूरा हुआ' : 'Completed', icon: Sparkles },
  ];

  const getStepIndex = (status: string) => {
    switch (status) {
      case 'PENDING':
        return 0;
      case 'ACCEPTED':
        return 1;
      case 'ON_THE_WAY':
        return 2;
      case 'IN_PROGRESS':
        return 3;
      case 'COMPLETED':
        return 4;
      default:
        return 0;
    }
  };

  const currentStep = getStepIndex(booking.status);
  const progressPercent = Math.min(100, Math.max(10, (currentStep / (steps.length - 1)) * 100));

  // Determine OTP (from completionOtp or booking suffix)
  const otpCode = booking.completionOtp || (booking.bookingNumber ? booking.bookingNumber.replace(/\D/g, '').slice(-4) : '4829');

  const getStatusBadge = () => {
    switch (booking.status) {
      case 'PENDING':
        return <Badge variant="pending">{language === 'hi' ? 'Professional खोजा जा रहा है' : 'Matching Specialist'}</Badge>;
      case 'ACCEPTED':
        return <Badge variant="accepted">{language === 'hi' ? 'Professional Assigned' : 'Specialist Assigned'}</Badge>;
      case 'ON_THE_WAY':
        return <Badge variant="progress">{language === 'hi' ? 'Professional रास्ते में हैं' : 'Specialist On The Way'}</Badge>;
      case 'IN_PROGRESS':
        return <Badge variant="progress">{language === 'hi' ? 'Service शुरू हो गई है' : 'Service In Progress'}</Badge>;
      case 'COMPLETED':
        return <Badge variant="completed">{language === 'hi' ? 'Service पूरी हो गई' : 'Service Completed'}</Badge>;
      default:
        return <Badge variant="default">{booking.status}</Badge>;
    }
  };

  return (
    <div
      style={{
        backgroundColor: cardBg,
        borderRadius: 14,
        padding: '20px 24px',
        color: textPrimary,
        border: `1px solid ${borderColor}`,
        boxShadow: isDark ? '0 1px 3px rgba(0,0,0,0.4)' : '0 1px 4px rgba(0, 0, 0, 0.03)',
        position: 'relative',
        marginBottom: 24,
      }}
    >
      {/* Top Bar: Booking Ref + Status Badge */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 12,
          paddingBottom: 16,
          borderBottom: `1px solid ${borderColor}`,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span
            style={{
              fontSize: '0.75rem',
              fontWeight: 700,
              padding: '3px 8px',
              borderRadius: 6,
              backgroundColor: isDark ? 'rgba(233, 30, 99, 0.15)' : '#FFF5F8',
              color: '#E91E63',
              border: isDark ? '1px solid rgba(233, 30, 99, 0.3)' : '1px solid #FCE4EC',
              letterSpacing: '0.04em',
            }}
          >
            ACTIVE DISPATCH
          </span>
          <span style={{ fontSize: '0.875rem', color: textSecondary, fontWeight: 500 }}>
            {language === 'hi' ? 'बुकिंग ID:' : 'Ref:'} <strong style={{ color: textPrimary }}>{booking.bookingNumber}</strong>
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {getStatusBadge()}
        </div>
      </div>

      {/* Progress Timeline Stepper */}
      <div style={{ margin: '20px 0 24px 0' }}>
        <div style={{ position: 'relative', marginBottom: 12 }}>
          {/* Background Bar */}
          <div
            style={{
              position: 'absolute',
              top: 14,
              left: '5%',
              right: '5%',
              height: 4,
              backgroundColor: isDark ? '#334155' : '#E2E8F0',
              borderRadius: 2,
              zIndex: 1,
            }}
          />
          {/* Active Filled Bar */}
          <div
            style={{
              position: 'absolute',
              top: 14,
              left: '5%',
              width: `${progressPercent * 0.9}%`,
              height: 4,
              backgroundColor: '#E91E63',
              borderRadius: 2,
              zIndex: 2,
              transition: 'width 0.4s ease',
            }}
          />

          {/* Step Circles */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              position: 'relative',
              zIndex: 3,
            }}
          >
            {steps.map((step, idx) => {
              const Icon = step.icon;
              const isPastOrCurrent = idx <= currentStep;
              const isCurrent = idx === currentStep;

              return (
                <div
                  key={step.key}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 6,
                    textAlign: 'center',
                    width: 70,
                  }}
                >
                  <div
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: isCurrent
                        ? '#E91E63'
                        : isPastOrCurrent
                        ? '#E91E63'
                        : (isDark ? '#1E293B' : '#F1F5F9'),
                      border: isCurrent
                        ? '2px solid #E91E63'
                        : isPastOrCurrent
                        ? '2px solid #E91E63'
                        : `2px solid ${borderColor}`,
                      color: isPastOrCurrent ? '#FFFFFF' : textSecondary,
                      transition: 'all 0.2s ease',
                    }}
                  >
                    <Icon size={14} />
                  </div>
                  <span
                    style={{
                      fontSize: '0.72rem',
                      fontWeight: isCurrent ? 700 : 500,
                      color: isCurrent ? '#E91E63' : textSecondary,
                      lineHeight: 1.2,
                    }}
                  >
                    {step.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Booking Core Information Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: 16,
          backgroundColor: innerBg,
          borderRadius: 10,
          padding: 16,
          border: `1px solid ${borderColor}`,
        }}
      >
        {/* Service & Schedule Column */}
        <div>
          <span style={{ fontSize: '0.72rem', textTransform: 'uppercase', color: textSecondary, fontWeight: 700, letterSpacing: '0.04em' }}>
            {language === 'hi' ? 'सेवा विवरण' : 'Service Details'}
          </span>
          <h4 style={{ fontSize: '1rem', fontWeight: 700, margin: '4px 0 8px 0', color: textPrimary }}>
            {service.name || 'Professional Service'}
          </h4>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: '0.8125rem', color: textSecondary }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Calendar size={14} color="#E91E63" />
              <span>{booking.scheduledDate}</span>
              <span>•</span>
              <Clock size={14} color="#E91E63" />
              <span>{booking.scheduledTimeSlot}</span>
            </div>

            {address.street && (
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                <MapPin size={14} color="#E91E63" style={{ marginTop: 2, flexShrink: 0 }} />
                <span>
                  {address.street}, {address.city || 'Bengaluru'}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Specialist Details Column */}
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <span style={{ fontSize: '0.72rem', textTransform: 'uppercase', color: textSecondary, fontWeight: 700, letterSpacing: '0.04em' }}>
              {language === 'hi' ? 'नियुक्त विशेषज्ञ' : 'Assigned Specialist'}
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 6 }}>
              <div
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 10,
                  backgroundColor: '#E91E63',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.875rem',
                  fontWeight: 700,
                  color: '#FFFFFF',
                  flexShrink: 0,
                }}
              >
                {specialistUser.firstName?.[0] || 'S'}
              </div>
              <div>
                <h5 style={{ fontSize: '0.9rem', fontWeight: 700, margin: 0, color: textPrimary }}>
                  {specialistUser.firstName ? `${specialistUser.firstName} ${specialistUser.lastName || ''}` : provider.businessName || 'Verified Specialist'}
                </h5>
                <p style={{ margin: '2px 0 0 0', fontSize: '0.75rem', color: textSecondary }}>
                  {provider.businessName || 'Certified Partner'}
                </p>
              </div>
            </div>
          </div>

          <div style={{ marginTop: 8, fontSize: '0.75rem', color: textSecondary }}>
            <span>★ {provider.rating ? provider.rating.toFixed(1) : '4.9'} Verified Rating</span>
          </div>
        </div>

        {/* Doorstep Verification OTP Column */}
        <div
          style={{
            backgroundColor: isDark ? 'rgba(233, 30, 99, 0.08)' : '#FFF5F8',
            border: isDark ? '1px solid rgba(233, 30, 99, 0.25)' : '1px dashed #F8BBD0',
            borderRadius: 8,
            padding: '12px 16px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            textAlign: 'center',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#E91E63', marginBottom: 2 }}>
            <KeyRound size={15} />
            <span style={{ fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.04em', textTransform: 'uppercase' }}>
              Doorstep Verification OTP
            </span>
          </div>

          <div
            style={{
              fontSize: '1.75rem',
              fontWeight: 800,
              letterSpacing: '0.2em',
              color: '#E91E63',
              fontFamily: 'monospace',
              margin: '4px 0',
            }}
          >
            {otpCode}
          </div>

          <p style={{ margin: 0, fontSize: '0.72rem', color: textSecondary, lineHeight: 1.3 }}>
            {language === 'hi'
              ? 'यह OTP सेवा पूरी होने पर ही विशेषज्ञ को बताएं।'
              : 'Share this 4-digit code only upon service completion.'}
          </p>
        </div>
      </div>

      {/* Action Footer */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 12,
          marginTop: 16,
          paddingTop: 14,
          borderTop: `1px solid ${borderColor}`,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.8125rem', color: textSecondary }}>
          <ShieldCheck size={16} color="#059669" />
          <span>Covered by ServiceHub Doorstep Guarantee</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {specialistUser.phone && (
            <a
              href={`tel:${specialistUser.phone}`}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '7px 12px',
                borderRadius: 8,
                backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
                color: textPrimary,
                fontSize: '0.8125rem',
                fontWeight: 600,
                textDecoration: 'none',
                border: `1px solid ${borderColor}`,
                transition: 'background 0.15s',
              }}
            >
              <Phone size={13} /> {language === 'hi' ? 'कॉल करें' : 'Call Specialist'}
            </a>
          )}

          {onNavigate && (
            <Button
              variant="primary"
              size="sm"
              type="button"
              onClick={() => onNavigate('customer-bookings')}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
            >
              <span>{language === 'hi' ? 'बुकिंग प्रबंधित करें' : 'Manage Booking'}</span>
              <ChevronRight size={14} />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};
