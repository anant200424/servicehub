import React, { useState, useEffect } from 'react';
import { Clock, ShieldCheck, Star, MapPin, ArrowLeft, Calendar, UserCheck } from 'lucide-react';
import { Button } from '../../components/common/Button.js';
import { Skeleton } from '../../components/common/Skeleton.js';
import { EmptyState } from '../../components/common/EmptyState.js';
import { ErrorState } from '../../components/common/ErrorState.js';
import { apiRequest } from '../../services/apiClient.js';
import { useThemeLanguage } from '../../context/ThemeLanguageContext.js';
import { useAuth } from '../../context/AuthContext.js';
import { AuthRequiredBookingModal } from '../../components/common/AuthRequiredBookingModal.js';
import { getSelectedLocation } from '../../services/searchService.js';

interface ServiceDetailPageProps {
  serviceId: string;
  onNavigate: (route: string, params?: any) => void;
}

export const ServiceDetailPage: React.FC<ServiceDetailPageProps> = ({
  serviceId,
  onNavigate,
}) => {
  const { language, t } = useThemeLanguage();
  const { user, isAuthenticated } = useAuth();
  const [data, setData] = useState<{ service: any; providers: any[] } | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  const fetchService = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await apiRequest(`/services/${serviceId}`);
      if (res.success && res.data) {
        setData(res.data);
      } else {
        setError(res.error?.message || 'Failed to load service details.');
      }
    } catch (err: any) {
      setError(err.message || 'Network error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchService();
  }, [serviceId]);

  if (isLoading) {
    return (
      <div className="sh-container" style={{ paddingTop: 40, paddingBottom: 60 }}>
        <Skeleton height="360px" borderRadius="var(--sh-radius-lg)" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="sh-container" style={{ paddingTop: 40, paddingBottom: 60 }}>
        <ErrorState message={error || 'Service not found'} onRetry={fetchService} />
      </div>
    );
  }

  const handleInitiateBooking = (providerId?: string) => {
    if (isAuthenticated && user?.role === 'CUSTOMER') {
      onNavigate('booking-flow', {
        serviceId: service.id || service._id,
        providerId,
        location: getSelectedLocation(),
      });
    } else {
      setIsAuthModalOpen(true);
    }
  };

  const { service, providers } = data;

  return (
    <div className="sh-container" style={{ paddingTop: 32, paddingBottom: 64 }}>
      {/* Back Button */}
      <button
        onClick={() => onNavigate('services')}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
          background: 'none',
          border: 'none',
          color: 'var(--sh-text-secondary)',
          fontWeight: 600,
          cursor: 'pointer',
          marginBottom: 20,
          fontSize: '0.875rem',
        }}
      >
        <ArrowLeft size={16} /> {language === 'hi' ? 'पीछे जाएं' : 'Back to Catalog'}
      </button>

      {/* Service Hero Banner Card */}
      <div
        className="sh-card sh-service-hero-grid"
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 36,
          padding: 32,
          marginBottom: 48,
          alignItems: 'center',
        }}
      >
        <div style={{ height: 320, borderRadius: 'var(--sh-radius-md)', overflow: 'hidden' }}>
          <img
            src={service.imageUrl || 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_1200/v1798301801/servicehub/catalog/photo-1581578731548-c64695cc6952.jpg'}
            alt={service.name}
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_1200/v1798301801/servicehub/catalog/photo-1581578731548-c64695cc6952.jpg';
            }}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        </div>

        <div>
          {service.categoryId?.name && (
            <span className="sh-badge sh-badge-rose" style={{ marginBottom: 12 }}>
              {service.categoryId.name}
            </span>
          )}
          <h1 style={{ fontSize: '2rem', marginBottom: 12 }}>{service.name}</h1>
          <p style={{ color: 'var(--sh-text-secondary)', fontSize: '1rem', lineHeight: 1.6, marginBottom: 24 }}>
            {service.description}
          </p>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 20,
              padding: '16px 20px',
              backgroundColor: 'var(--sh-bg-canvas)',
              borderRadius: 'var(--sh-radius-md)',
              marginBottom: 24,
            }}
          >
            <div style={{ display: 'flex', gap: 24, alignItems: 'center' }}>
              <div>
                <span style={{ fontSize: '0.75rem', color: 'var(--sh-text-muted)', display: 'block' }}>
                  {t('service_detail.duration', 'Duration')}
                </span>
                <span style={{ fontSize: '1.0625rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Clock size={16} color="var(--sh-primary)" /> {service.durationMinutes} {language === 'hi' ? 'मिनट' : 'Minutes'}
                </span>
              </div>

              <div style={{ width: 1, height: 30, backgroundColor: 'var(--sh-border)' }} />

              <div>
                <span style={{ fontSize: '0.75rem', color: 'var(--sh-text-muted)', display: 'block' }}>
                  {t('service_detail.price', 'Base Price')}
                </span>
                <span style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--sh-primary)' }}>
                  ₹{service.basePrice}
                </span>
              </div>
            </div>

            <Button
              variant="primary"
              size="md"
              iconLeft={<Calendar size={16} />}
              onClick={() => handleInitiateBooking()}
              style={{ fontWeight: 700, padding: '10px 20px' }}
            >
              {language === 'hi' ? 'अभी Book करें' : 'Book Service Now'}
            </Button>
          </div>


          <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: '0.8125rem', color: 'var(--sh-text-secondary)' }}>
            <ShieldCheck size={16} color="var(--sh-success)" /> {language === 'hi' ? 'Verified Professionals द्वारा सुरक्षित Service' : 'Vetted & background checked professionals'}
          </div>
        </div>
      </div>

      {/* Available Providers Section */}
      <div>
        <div style={{ marginBottom: 24 }}>
          <h2 style={{ fontSize: '1.5rem', marginBottom: 6 }}>
            {language === 'hi' ? 'इस Service के लिए Verified Professionals' : 'Verified Providers Offering This Service'}
          </h2>
          <p style={{ color: 'var(--sh-text-secondary)', fontSize: '0.9375rem' }}>
            {language === 'hi'
              ? 'Professional की Profile, Rating और Reviews देखकर अपनी पसंद का Professional चुनें।'
              : 'Select your preferred specialist based on ratings, reviews, and proximity.'}
          </p>
        </div>

        {providers.length === 0 ? (
          <EmptyState
            title={t('empty.no_pros', 'No professionals available')}
            description={language === 'hi' ? 'इस समय कोई Professional उपलब्ध नहीं है।' : 'We are currently onboarding top-rated specialists for this category in your area.'}
          />
        ) : (
          <div className="sh-grid-2">
            {providers.map((prv) => (
              <div
                key={prv.id || prv._id}
                className="sh-card sh-card-interactive"
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  padding: 24,
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 16 }}>
                    <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
                      <div
                        style={{
                          width: 52,
                          height: 52,
                          borderRadius: 'var(--sh-radius-full)',
                          backgroundColor: 'var(--sh-primary-light)',
                          color: 'var(--sh-primary)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontWeight: 700,
                          fontSize: '1.25rem',
                          overflow: 'hidden',
                        }}
                      >
                        {prv.userId?.avatarUrl ? (
                          <img src={prv.userId.avatarUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        ) : (
                          prv.businessName[0]
                        )}
                      </div>

                      <div>
                        <h3 style={{ fontSize: '1.125rem', fontWeight: 700, marginBottom: 4 }}>
                          {prv.businessName}
                        </h3>
                        <p style={{ fontSize: '0.8125rem', color: 'var(--sh-text-muted)' }}>
                          {prv.userId?.firstName} {prv.userId?.lastName} • {prv.experienceYears} {language === 'hi' ? 'साल अनुभव' : 'yrs exp'}
                        </p>
                      </div>
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 4,
                        backgroundColor: '#FFFBEB',
                        color: '#B45309',
                        padding: '4px 10px',
                        borderRadius: 'var(--sh-radius-full)',
                        fontSize: '0.8125rem',
                        fontWeight: 700,
                        border: '1px solid #FDE68A',
                      }}
                    >
                      <Star size={14} fill="#F59E0B" color="#F59E0B" /> {prv.rating.toFixed(1)} ({prv.reviewCount})
                    </div>
                  </div>

                  <p style={{ fontSize: '0.875rem', color: 'var(--sh-text-secondary)', marginBottom: 18, lineHeight: 1.5 }}>
                    {prv.bio}
                  </p>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: '0.8125rem', color: 'var(--sh-text-muted)', marginBottom: 20 }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <MapPin size={14} /> {prv.city || 'Bengaluru'} (Within {prv.serviceAreaRadiusKm} km)
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <UserCheck size={14} color="var(--sh-success)" /> Verified Professional
                    </span>
                  </div>
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    borderTop: '1px solid var(--sh-border)',
                    paddingTop: 16,
                  }}
                >
                  <div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--sh-text-muted)', display: 'block' }}>
                      {t('service_detail.price', 'Service Rate')}
                    </span>
                    <span style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--sh-primary)' }}>
                      ₹{service.basePrice}
                    </span>
                  </div>

                  <Button
                    variant="primary"
                    size="sm"
                    iconLeft={<Calendar size={16} />}
                    onClick={() => handleInitiateBooking(prv.id || prv._id)}
                  >
                    {t('service_detail.book_now', 'अभी Book करें')}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Guest Auth Required Booking Modal */}
      <AuthRequiredBookingModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        service={{
          id: service.id || service._id,
          name: service.name,
          basePrice: service.basePrice,
          category: service.categoryId?.name,
        }}
        selectedLocation={getSelectedLocation()}
        onNavigate={onNavigate}
      />
    </div>
  );
};

