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
  onOpenSupport,
}) => {
  const { language } = useThemeLanguage();
  if (!booking) return null;

  const service = booking.serviceId || booking.service || {};
  const provider = booking.providerId || booking.provider || {};
  const specialistUser = provider.userId || provider.user || provider || {};
  const address = booking.addressId || booking.address || {};

  // Status progression mapping
  const steps = [
    { key: 'CONFIRMED', label: language === 'hi' ? 'Booking Confirm' : 'Confirmed', icon: CheckCircle2 },
    { key: 'ACCEPTED', label: language === 'hi' ? 'Professional Assigned' : 'Assigned', icon: UserCheck },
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
        background: 'linear-gradient(135deg, #0F172A 0%, #1E293B 100%)',
        borderRadius: 20,
        padding: '24px 28px',
        color: '#FFFFFF',
        boxShadow: '0 20px 40px -15px rgba(15, 23, 42, 0.4), 0 0 0 1px rgba(255, 255, 255, 0.1)',
        position: 'relative',
        overflow: 'hidden',
        marginBottom: 32,
      }}
    >
      {/* Subtle Background Glow */}
      <div
        style={{
          position: 'absolute',
          top: -60,
          right: -60,
          width: 200,
          height: 200,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(225, 29, 72, 0.25) 0%, transparent 70%)',
          pointerEvents: 'none',
        }}
      />

      {/* Top Bar: Live Pulse + Booking Ref + Status Badge */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 12,
          paddingBottom: 20,
          borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              background: 'rgba(225, 29, 72, 0.15)',
              border: '1px solid rgba(225, 29, 72, 0.3)',
              padding: '6px 12px',
              borderRadius: 20,
            }}
          >
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                backgroundColor: '#E11D48',
                boxShadow: '0 0 8px #E11D48',
                animation: 'pulse 1.5s infinite',
              }}
            />
            <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: '#FDA4AF', letterSpacing: '0.04em' }}>
              {language === 'hi' ? 'LIVE BOOKING TRACKER' : 'LIVE APPOINTMENT TRACKER'}
            </span>
          </div>
          <span style={{ fontSize: '0.875rem', color: '#94A3B8', fontWeight: 500 }}>
            {language === 'hi' ? 'Booking No:' : 'Ref:'} <strong style={{ color: '#F1F5F9' }}>{booking.bookingNumber}</strong>
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {getStatusBadge()}
        </div>
      </div>

      {/* Progress Timeline Stepper */}
      <div style={{ margin: '24px 0 28px 0' }}>
        <div style={{ position: 'relative', marginBottom: 12 }}>
          {/* Background Bar */}
          <div
            style={{
              position: 'absolute',
              top: 14,
              left: '5%',
              right: '5%',
              height: 4,
              backgroundColor: 'rgba(255, 255, 255, 0.12)',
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
              background: 'linear-gradient(90deg, #E11D48 0%, #F43F5E 100%)',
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
                    gap: 8,
                    textAlign: 'center',
                    width: 70,
                  }}
                >
                  <div
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: isCurrent
                        ? '#E11D48'
                        : isPastOrCurrent
                        ? '#1E293B'
                        : '#0F172A',
                      border: isCurrent
                        ? '3px solid #FDA4AF'
                        : isPastOrCurrent
                        ? '2px solid #E11D48'
                        : '2px solid rgba(255, 255, 255, 0.2)',
                      color: isPastOrCurrent ? '#FFFFFF' : '#64748B',
                      boxShadow: isCurrent ? '0 0 16px rgba(225, 29, 72, 0.6)' : 'none',
                      transition: 'all 0.3s ease',
                    }}
                  >
                    <Icon size={16} />
                  </div>
                  <span
                    style={{
                      fontSize: '0.75rem',
                      fontWeight: isCurrent ? 700 : 500,
                      color: isCurrent ? '#FDA4AF' : isPastOrCurrent ? '#E2E8F0' : '#64748B',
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
          gap: 20,
          background: 'rgba(255, 255, 255, 0.04)',
          borderRadius: 16,
          padding: 20,
          border: '1px solid rgba(255, 255, 255, 0.08)',
        }}
      >
        {/* Service & Schedule Column */}
        <div>
          <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: '#94A3B8', fontWeight: 600, letterSpacing: '0.05em' }}>
            {language === 'hi' ? 'Book की गई Service' : 'Booked Service'}
          </span>
          <h4 style={{ fontSize: '1.125rem', fontWeight: 700, margin: '4px 0 12px 0', color: '#FFFFFF' }}>
            {service.name || (language === 'hi' ? 'Professional Service' : 'Professional Service')}
          </h4>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: '0.875rem', color: '#CBD5E1' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Calendar size={15} color="#FDA4AF" />
              <span>{booking.scheduledDate}</span>
              <span style={{ color: '#64748B' }}>•</span>
              <Clock size={15} color="#FDA4AF" />
              <span>{booking.scheduledTimeSlot}</span>
            </div>

            {address.street && (
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                <MapPin size={15} color="#FDA4AF" style={{ marginTop: 2, flexShrink: 0 }} />
                <span style={{ fontSize: '0.8125rem', color: '#94A3B8' }}>
                  {address.street}, {address.city || 'Bengaluru'}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Specialist Details Column */}
        <div
          style={{
            borderLeft: '1px solid rgba(255, 255, 255, 0.08)',
            paddingLeft: 20,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: '#94A3B8', fontWeight: 600, letterSpacing: '0.05em' }}>
              {language === 'hi' ? 'नियुक्त Professional' : 'Assigned Specialist'}
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 6 }}>
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #E11D48 0%, #BE123C 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1rem',
                  fontWeight: 700,
                  color: '#FFFFFF',
                  border: '2px solid rgba(255, 255, 255, 0.2)',
                  flexShrink: 0,
                }}
              >
                {specialistUser.firstName?.[0] || 'S'}
              </div>
              <div>
                <h5 style={{ fontSize: '0.9375rem', fontWeight: 700, margin: 0, color: '#FFFFFF' }}>
                  {specialistUser.firstName ? `${specialistUser.firstName} ${specialistUser.lastName || ''}` : provider.businessName || (language === 'hi' ? 'Verified Professional' : 'Verified Specialist')}
                </h5>
                <p style={{ margin: '2px 0 0 0', fontSize: '0.8125rem', color: '#94A3B8' }}>
                  {provider.businessName || 'Certified ServiceHub Partner'}
                </p>
              </div>
            </div>
          </div>

          <div style={{ marginTop: 12 }}>
            <span style={{ fontSize: '0.75rem', color: '#94A3B8' }}>{language === 'hi' ? 'Verified अनुभव: ' : 'Verified Experience: '}</span>
            <strong style={{ fontSize: '0.8125rem', color: '#F1F5F9' }}>{provider.experienceYears || 5}+ {language === 'hi' ? 'साल' : 'Years'}</strong>
            <span style={{ color: '#64748B', margin: '0 6px' }}>•</span>
            <span style={{ fontSize: '0.8125rem', color: '#FBBF24', fontWeight: 700 }}>
              ★ {provider.rating ? provider.rating.toFixed(1) : '4.9'}
            </span>
          </div>
        </div>

        {/* Doorstep Verification OTP & Security Badge Column */}
        <div
          style={{
            background: 'linear-gradient(135deg, rgba(225, 29, 72, 0.12) 0%, rgba(15, 23, 42, 0.4) 100%)',
            border: '1px solid rgba(244, 63, 94, 0.3)',
            borderRadius: 12,
            padding: '14px 18px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            textAlign: 'center',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#FDA4AF', marginBottom: 4 }}>
            <KeyRound size={16} />
            <span style={{ fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
              Doorstep Verification OTP
            </span>
          </div>

          <div
            style={{
              fontSize: '2rem',
              fontWeight: 800,
              letterSpacing: '0.25em',
              color: '#FFFFFF',
              fontFamily: 'monospace',
              background: 'rgba(0, 0, 0, 0.4)',
              padding: '4px 18px',
              borderRadius: 8,
              border: '1px dashed rgba(253, 164, 175, 0.5)',
              margin: '6px 0',
            }}
          >
            {otpCode}
          </div>

          <p style={{ margin: 0, fontSize: '0.75rem', color: '#94A3B8', lineHeight: 1.3 }}>
            {language === 'hi'
              ? 'यह 4 अंकों का OTP तभी बताएं जब काम संतोषजनक रूप से पूरा हो जाए।'
              : 'Share this 4-digit security code only when the service is completed to your satisfaction.'}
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
          marginTop: 20,
          paddingTop: 16,
          borderTop: '1px solid rgba(255, 255, 255, 0.08)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.8125rem', color: '#94A3B8' }}>
          <ShieldCheck size={16} color="#10B981" />
          <span>{language === 'hi' ? 'ServiceHub की ₹10,000 Doorstep Guarantee से सुरक्षित' : 'Covered by ServiceHub ₹10,000 Doorstep Guarantee'}</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {specialistUser.phone && (
            <a
              href={`tel:${specialistUser.phone}`}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '8px 14px',
                borderRadius: 8,
                background: 'rgba(255, 255, 255, 0.08)',
                color: '#FFFFFF',
                fontSize: '0.8125rem',
                fontWeight: 600,
                textDecoration: 'none',
                border: '1px solid rgba(255, 255, 255, 0.15)',
                transition: 'background 0.2s',
              }}
            >
              <Phone size={14} /> {language === 'hi' ? 'Professional को Call करें' : 'Call Specialist'}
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
              <span>{language === 'hi' ? 'Booking Manage करें' : 'Manage Booking'}</span>
              <ChevronRight size={15} />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};
