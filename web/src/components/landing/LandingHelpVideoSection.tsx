import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Play,
  Pause,
  ChevronLeft,
  ChevronRight,
  Clock,
  Star,
  ShieldCheck,
  Zap,
  ArrowRight,
  X,
  Sparkles,
} from 'lucide-react';

export interface ServiceVideoShowcaseItem {
  id: string;
  serviceKey: string;
  tabLabel: string;
  tabLabelHi: string;
  category: string;
  categoryHi: string;
  title: string;
  titleHi: string;
  headline: string;
  headlineHi: string;
  description: string;
  descriptionHi: string;
  youtubeId: string;
  posterImage: string;
  focalPoint: string;
  videoDuration: string;
  badge: string;
  badgeHi: string;
  startingPrice: string;
  duration: string;
  rating: number;
  reviewsCount: string;
  warranty: string;
  warrantyHi: string;
  dispatchTime: string;
  dispatchTimeHi: string;
  targetCategory: string;
}

export const SHOWCASE_SERVICES: ServiceVideoShowcaseItem[] = [
  {
    id: 'srv-ac-foamjet',
    serviceKey: 'ac-repair',
    tabLabel: 'AC Repair',
    tabLabelHi: 'एसी रिपेयर',
    category: 'AC & Cooling Essentials',
    categoryHi: 'एसी व कूलिंग सर्विस',
    title: 'Offer services',
    titleHi: 'सर्विस ऑफर',
    headline: 'PowerJet AC Deep Servicing & Repair',
    headlineHi: 'पावरजेट एसी डीप सर्विसिंग व रिपेयर',
    description:
      'High-pressure 2-in-1 foamjet coil wash, indoor sanitization, and gas leak diagnostics for 2X deeper cooling restoration.',
    descriptionHi:
      'हाई-प्रेशर फोम जेट वॉश, इनडोर कॉइल सैनिटाइजेशन और गैस लीकेज डायग्नोस्टिक्स के साथ 2X बेहतर कूलिंग पाएं।',
    youtubeId: 'EJFBx4beN3U', // Official UC Foamjet AC Servicing Commercial
    posterImage: 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301717/servicehub/static/services/ac-repair.jpg',
    focalPoint: 'center 20%',
    videoDuration: '0:45',
    badge: 'Popular • 4.9★',
    badgeHi: 'लोकप्रिय • 4.9★',
    startingPrice: '₹499',
    duration: '60 mins',
    rating: 4.92,
    reviewsCount: '540+ reviews',
    warranty: '30-Day Cooling Warranty',
    warrantyHi: '30-दिन कूलिंग वारंटी',
    dispatchTime: '60-min arrival',
    dispatchTimeHi: '60-मिनट में आगमन',
    targetCategory: 'ac-repair',
  },
  {
    id: 'srv-salon-grooming',
    serviceKey: 'salon',
    tabLabel: 'Salon at Home',
    tabLabelHi: 'सैलून एट होम',
    category: 'Salon & Grooming at Home',
    categoryHi: 'घर बैठे सैलून व ग्रूमिंग',
    title: 'Offer services',
    titleHi: 'सर्विस ऑफर',
    headline: 'Doorstep Haircut & Luxury Grooming',
    headlineHi: 'डोरस्टेप हेयरकट और लक्जरी ग्रूमिंग',
    description:
      'Top-tier haircuts, precision beard shaping, and rejuvenating facials with 100% single-use hygienic kits in your home.',
    descriptionHi:
      'प्रोफेशनल हेयरकट, स्किन-फ्रेंडली बियर्ड शेपिंग और फेशियल 100% सिंगल-यूज़ किट्स के साथ आपके घर पर।',
    youtubeId: 'BENmAwUev0Q', // Official UC Salon at Home Commercial
    posterImage: 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301722/servicehub/static/services/beauty.jpg',
    focalPoint: 'center 18%',
    videoDuration: '0:35',
    badge: 'Trending • 4.9★',
    badgeHi: 'ट्रेंडिंग • 4.9★',
    startingPrice: '₹299',
    duration: '45 mins',
    rating: 4.89,
    reviewsCount: '820+ reviews',
    warranty: '100% Sanitized Tools',
    warrantyHi: '100% सैनिटाइज्ड टूल्स',
    dispatchTime: 'Flexible slots',
    dispatchTimeHi: 'सुविधाजनक समय',
    targetCategory: 'beauty',
  },
  {
    id: 'srv-plumbing-fix',
    serviceKey: 'plumbing',
    tabLabel: 'Plumbing',
    tabLabelHi: 'प्लंबिंग सर्विस',
    category: 'Emergency & Master Plumbing',
    categoryHi: 'इमरजेंसी प्लंबिंग व लीकेज',
    title: 'Offer services',
    titleHi: 'सर्विस ऑफर',
    headline: 'Doorstep Plumbing & Pipe Leak Repairs',
    headlineHi: 'डोरस्टेप प्लंबिंग और लीकेज रिपेयर',
    description:
      'Instant faucet repairs, persistent drain unclogging, and sanitary fittings by certified, background-verified plumbers.',
    descriptionHi:
      'नल लीकेज, ड्रेनेज ब्लॉकेज, पाइप फिटिंग और सेनेटरी रिपेयर की 60 मिनट में गारंटीड डोरस्टेप सर्विस।',
    youtubeId: 'W4n3A0OLBtU', // Official Doorstep Service Partner Commercial
    posterImage: 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301753/servicehub/static/services/plumbing.jpg',
    focalPoint: 'center 15%',
    videoDuration: '0:30',
    badge: 'Express 60-Min',
    badgeHi: '60-मिनट एक्सप्रेस',
    startingPrice: '₹199',
    duration: '45 mins',
    rating: 4.87,
    reviewsCount: '410+ reviews',
    warranty: '30-Day Rework Warranty',
    warrantyHi: '30-दिन रीवर्क वारंटी',
    dispatchTime: '60-min arrival',
    dispatchTimeHi: '60-मिनट में आगमन',
    targetCategory: 'plumbing',
  },
  {
    id: 'srv-deep-cleaning',
    serviceKey: 'cleaning',
    tabLabel: 'Deep Cleaning',
    tabLabelHi: 'डीप क्लीनिंग',
    category: 'Deep Cleaning & Sanitization',
    categoryHi: 'डीप क्लीनिंग व सैनिटाइजेशन',
    title: 'Offer services',
    titleHi: 'सर्विस ऑफर',
    headline: 'Full Home & Bathroom Deep Cleaning',
    headlineHi: 'फुल होम व बाथरूम डीप क्लीनिंग',
    description:
      'Industrial machine scrubbing, tile limescale descaling, and hospital-grade sanitization for spotless hygienic living spaces.',
    descriptionHi:
      'मशीन फ्लोर स्क्रबिंग, टाइल डि-स्केलिंग, किचन ग्रीस रिमूवल और हॉस्पिटल-ग्रेड सैनिटाइजेशन।',
    youtubeId: '12Q0WaY8HOM', // Official UC Bathroom & Deep Cleaning Commercial
    posterImage: 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301742/servicehub/static/services/cleaning.jpg',
    focalPoint: 'center 10%',
    videoDuration: '0:45',
    badge: 'Hospital-Grade',
    badgeHi: 'हॉस्पिटल-ग्रेड',
    startingPrice: '₹1,499',
    duration: '3-4 hrs',
    rating: 4.94,
    reviewsCount: '690+ reviews',
    warranty: '100% Stain Rework Promise',
    warrantyHi: '100% रीवर्क प्रॉमिस',
    dispatchTime: 'Same-day slots',
    dispatchTimeHi: 'सेम-डे बुकिंग',
    targetCategory: 'cleaning',
  },
  {
    id: 'srv-electrician-fix',
    serviceKey: 'electrical',
    tabLabel: 'Electrician',
    tabLabelHi: 'इलेक्ट्रिकल',
    category: 'Electrical Safety & Diagnostics',
    categoryHi: 'इलेक्ट्रिकल सुरक्षा व फिटिंग',
    title: 'Offer services',
    titleHi: 'सर्विस ऑफर',
    headline: 'Certified Electrician & Circuit Diagnostics',
    headlineHi: 'सत्यापित इलेक्ट्रीशियन व सर्किट रिपेयर',
    description:
      'Rapid short-circuit tracing, continuous MCB tripping fixes, and surge-protected electrical load calibrations.',
    descriptionHi:
      'शॉर्ट सर्किट डायग्नोस्टिक्स, एमसीबी ट्रिपिंग रिपेयर, पंखा और स्विचबोर्ड इंस्टॉलेशन व शॉकप्रूफ वायरिंग।',
    youtubeId: 'A61eNdxpap4', // Official UC Electrician Doorstep Commercial
    posterImage: 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301746/servicehub/static/services/electrical.jpg',
    focalPoint: 'center 12%',
    videoDuration: '0:40',
    badge: 'Certified Pros',
    badgeHi: 'सत्यापित विशेषज्ञ',
    startingPrice: '₹149',
    duration: '30 mins',
    rating: 4.91,
    reviewsCount: '510+ reviews',
    warranty: '30-Day Safe Execution Warranty',
    warrantyHi: '30-दिन सुरक्षा वारंटी',
    dispatchTime: '60-min arrival',
    dispatchTimeHi: '60-मिनट में आगमन',
    targetCategory: 'electrical',
  },
  {
    id: 'srv-appliance-care',
    serviceKey: 'appliance',
    tabLabel: 'Appliance Care',
    tabLabelHi: 'अप्लायंस रिपेयर',
    category: 'Appliance Diagnostics & Repair',
    categoryHi: 'होम अप्लायंसेज रिपेयर',
    title: 'Offer services',
    titleHi: 'सर्विस ऑफर',
    headline: 'Refrigerator & Washing Machine Diagnostics',
    headlineHi: 'फ्रिज और वॉशिंग मशीन रिपेयर',
    description:
      'Genuine OEM spare parts, compressor motor testing, PCB board repair, and complete operational warranty.',
    descriptionHi:
      'ओरिजिनल स्पेयर पार्ट्स, कंप्रेसर डायग्नोस्टिक्स, ड्रम मोटर और पीसीबी रिपेयर 30 दिनों की वारंटी के साथ।',
    youtubeId: 'kU3y54ybZqA', // Official UC Standards Film
    posterImage: 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301721/servicehub/static/services/appliance.jpg',
    focalPoint: 'center 38%',
    videoDuration: '0:50',
    badge: 'OEM Spares',
    badgeHi: 'ओरिजिनल पार्ट्स',
    startingPrice: '₹349',
    duration: '60 mins',
    rating: 4.86,
    reviewsCount: '390+ reviews',
    warranty: '30-Day Spare Parts Warranty',
    warrantyHi: '30-दिन स्पेयर पार्ट्स वारंटी',
    dispatchTime: '60-min arrival',
    dispatchTimeHi: '60-मिनट में आगमन',
    targetCategory: 'appliance-repair',
  },
];

export interface LandingHelpVideoSectionProps {
  language: string;
  onNavigate: (route: string, params?: any) => void;
  onOpenHelpModal?: () => void;
}

export const LandingHelpVideoSection: React.FC<LandingHelpVideoSectionProps> = ({
  language,
  onNavigate,
  onOpenHelpModal: _onOpenHelpModal,
}) => {
  const isHindi = language === 'hi';
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAutoplay, setIsAutoplay] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const [activeModalVideo, setActiveModalVideo] = useState<ServiceVideoShowcaseItem | null>(null);

  // Touch swipe handling
  const touchStartX = useRef<number | null>(null);

  const nextSlide = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % SHOWCASE_SERVICES.length);
  }, []);

  const prevSlide = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + SHOWCASE_SERVICES.length) % SHOWCASE_SERVICES.length);
  }, []);

  // Snappy autoplay ticker (3.2 seconds for energetic, responsive sliding)
  useEffect(() => {
    if (!isAutoplay || isHovered || activeModalVideo !== null) return;
    const timer = setInterval(() => {
      nextSlide();
    }, 3200);
    return () => clearInterval(timer);
  }, [isAutoplay, isHovered, activeModalVideo, nextSlide]);

  // Modal ESC key listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && activeModalVideo !== null) {
        setActiveModalVideo(null);
      } else if (e.key === 'ArrowRight' && activeModalVideo === null) {
        nextSlide();
      } else if (e.key === 'ArrowLeft' && activeModalVideo === null) {
        prevSlide();
      }
    };
    if (activeModalVideo !== null) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeModalVideo, nextSlide, prevSlide]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const touchEndX = e.changedTouches[0].clientX;
    const diff = touchStartX.current - touchEndX;
    if (Math.abs(diff) > 50) {
      if (diff > 0) {
        nextSlide();
      } else {
        prevSlide();
      }
    }
    touchStartX.current = null;
  };

  const currentItem = SHOWCASE_SERVICES[currentIndex];
  const prevItem = SHOWCASE_SERVICES[(currentIndex - 1 + SHOWCASE_SERVICES.length) % SHOWCASE_SERVICES.length];
  const nextItem = SHOWCASE_SERVICES[(currentIndex + 1) % SHOWCASE_SERVICES.length];

  const handleOpenVideo = (item: ServiceVideoShowcaseItem) => {
    setActiveModalVideo(item);
  };

  const handleBookService = (item: ServiceVideoShowcaseItem) => {
    if (activeModalVideo) setActiveModalVideo(null);
    onNavigate('services', { category: item.targetCategory });
  };

  return (
    <>
      {/* Component Styles for Smooth Transitions & Play Button Pulse */}
      <style>{`
        @keyframes shPlayPulse {
          0% {
            box-shadow: 0 0 0 0 rgba(225, 29, 72, 0.6);
          }
          70% {
            box-shadow: 0 0 0 18px rgba(225, 29, 72, 0);
          }
          100% {
            box-shadow: 0 0 0 0 rgba(225, 29, 72, 0);
          }
        }
        .sh-video-slider-card {
          transition: transform 0.4s cubic-bezier(0.2, 0.9, 0.3, 1), opacity 0.4s ease;
        }
        .sh-play-trigger:hover .sh-play-icon {
          transform: scale(1.1);
          box-shadow: 0 10px 28px rgba(225, 29, 72, 0.55);
        }
        .sh-play-trigger:hover img {
          transform: scale(1.03);
        }
        .sh-pill-dot {
          height: 7px;
          border-radius: 999px;
          transition: all 0.28s cubic-bezier(0.4, 0, 0.2, 1);
          cursor: pointer;
          border: none;
          padding: 0;
        }
        @media (min-width: 1140px) {
          .sh-peek-card-left, .sh-peek-card-right {
            display: flex !important;
          }
        }
        @media (max-width: 1139px) {
          .sh-peek-card-left, .sh-peek-card-right {
            display: none !important;
          }
        }
        .sh-peek-card-left:hover, .sh-peek-card-right:hover {
          opacity: 0.75 !important;
          transform: scale(0.95) !important;
        }
        @media (max-width: 640px) {
          .sh-video-bottom-bar {
            flex-direction: column !important;
            align-items: stretch !important;
            gap: 12px !important;
          }
          .sh-video-card-actions {
            width: 100% !important;
            display: grid !important;
            grid-template-columns: 1fr 1.2fr !important;
            gap: 8px !important;
          }
          .sh-video-card-actions button {
            justify-content: center !important;
            padding: 9px 10px !important;
            font-size: 0.8rem !important;
            white-space: nowrap !important;
          }
          .sh-video-card-metrics {
            width: 100% !important;
            justify-content: space-between !important;
          }
        }
      `}</style>

      <section
        className="sh-container"
        id="service-commercials-showcase"
        style={{
          marginTop: 'clamp(44px, 5vw, 64px)',
          width: '100%',
          position: 'relative',
        }}
        aria-labelledby="sh-commercial-slider-title"
      >
        {/* Section Header */}
        <div style={{ textAlign: 'center', maxWidth: 680, margin: '0 auto 24px auto' }}>
          <span className="sh-section-tag-pill">
            <Sparkles size={12} style={{ display: 'inline', marginRight: 6, verticalAlign: -1 }} />
            {isHindi ? 'लाइव सर्विस डेमो व विज्ञापन' : 'Live Service Commercials & Demos'}
          </span>
          <h2
            id="sh-commercial-slider-title"
            style={{
              fontSize: 'clamp(1.6rem, 2.5vw, 2.15rem)',
              fontWeight: 800,
              margin: '6px 0 8px 0',
              color: 'var(--sh-text-primary, #0F172A)',
              lineHeight: 1.22,
              letterSpacing: '-0.02em',
            }}
          >
            {isHindi
              ? 'देखें कैसे काम करती हैं हमारी पेशेवर डोरस्टेप सेवाएं'
              : 'Experience Doorstep Services Before You Book'}
          </h2>
          <p
            style={{
              color: 'var(--sh-text-secondary, #475569)',
              fontSize: '0.92rem',
              lineHeight: 1.5,
              margin: 0,
            }}
          >
            {isHindi
              ? 'एसी पावरजेट फोम वॉश, डोरस्टेप सैलून, लीकेज रिपेयर और डीप क्लीनिंग के प्रामाणिक वीडियो विज्ञापन देखें।'
              : 'Watch authentic demonstrations of our 2-in-1 FoamJet AC cleaning, doorstep salon, deep cleaning, and expert repairs.'}
          </p>
        </div>

        {/* =========================================================================
            CINEMATIC MULTI-CARD SLIDER
            Center card featured with 16:9 unobstructed video framing, side cards peeking
            ========================================================================= */}
        <div
          style={{
            position: 'relative',
            width: '100%',
            overflow: 'hidden',
            borderRadius: 24,
            padding: '4px 0',
          }}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          {/* Main 3-Card Carousel Viewport */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              position: 'relative',
              width: '100%',
              minHeight: 480,
              gap: 16,
            }}
          >
            {/* PREVIOUS PEEK CARD (Visible on Desktop) */}
            <div
              onClick={prevSlide}
              className="sh-peek-card-left"
              style={{
                width: 175,
                minWidth: 175,
                height: 460,
                borderRadius: 20,
                background: 'linear-gradient(145deg, #1C1917 0%, #292524 55%, #181513 100%)',
                color: '#F8FAFC',
                opacity: 0.42,
                transform: 'scale(0.93)',
                cursor: 'pointer',
                overflow: 'hidden',
                position: 'relative',
                display: 'none',
                flexDirection: 'column',
                justifyContent: 'space-between',
                padding: '16px 14px',
                boxShadow: '0 14px 30px rgba(0, 0, 0, 0.28)',
                transition: 'all 0.35s ease',
              }}
              title={isHindi ? 'पिछला विज्ञापन' : 'Previous Commercial'}
            >
              <div>
                <span
                  style={{
                    fontSize: '0.65rem',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    color: '#FDA4AF',
                    display: 'block',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {isHindi ? prevItem.tabLabelHi : prevItem.tabLabel}
                </span>
                <h4
                  style={{
                    fontSize: '0.95rem',
                    fontWeight: 800,
                    margin: '6px 0 0 0',
                    color: '#FFFFFF',
                    lineHeight: 1.25,
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                  }}
                >
                  {isHindi ? prevItem.headlineHi : prevItem.headline}
                </h4>
              </div>

              <div
                style={{
                  width: '100%',
                  height: 200,
                  borderRadius: 12,
                  overflow: 'hidden',
                  margin: '12px 0',
                  position: 'relative',
                }}
              >
                <img
                  src={prevItem.posterImage}
                  alt="Previous"
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    objectPosition: prevItem.focalPoint,
                    filter: 'brightness(0.7)',
                  }}
                />
                <div
                  style={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    width: 38,
                    height: 38,
                    borderRadius: '50%',
                    background: 'rgba(255, 255, 255, 0.25)',
                    backdropFilter: 'blur(6px)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Play size={15} color="#FFFFFF" fill="#FFFFFF" style={{ marginLeft: 2 }} />
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '0.78rem', color: '#D6D3D1', fontWeight: 700 }}>
                  {prevItem.startingPrice}
                </span>
                <div
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: '50%',
                    background: 'rgba(255, 255, 255, 0.15)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <ArrowRight size={13} color="#FFFFFF" />
                </div>
              </div>
            </div>

            {/* ACTIVE PROMINENT CARD */}
            <div
              className="sh-video-slider-card"
              style={{
                width: '100%',
                maxWidth: 860,
                background: 'linear-gradient(145deg, #1C1917 0%, #292524 55%, #181513 100%)',
                color: '#F8FAFC',
                borderRadius: 22,
                boxShadow: '0 20px 45px -10px rgba(15, 23, 42, 0.45), 0 0 0 1px rgba(255, 255, 255, 0.08)',
                padding: 'clamp(18px, 2.4vw, 26px)',
                position: 'relative',
                display: 'flex',
                flexDirection: 'column',
                gap: 16,
                zIndex: 2,
                flex: '1',
              }}
            >
              {/* Card Header: Category pill, Rating & Assurance Badge */}
              <div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: 10,
                    marginBottom: 10,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <span
                      style={{
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        letterSpacing: '0.06em',
                        color: '#FDA4AF',
                        background: 'rgba(225, 29, 72, 0.16)',
                        border: '1px solid rgba(225, 29, 72, 0.3)',
                        padding: '3px 10px',
                        borderRadius: 999,
                      }}
                    >
                      {isHindi ? currentItem.categoryHi : currentItem.category}
                    </span>
                    <span
                      style={{
                        fontSize: '0.72rem',
                        fontWeight: 600,
                        color: '#FDE047',
                        background: 'rgba(253, 224, 71, 0.12)',
                        border: '1px solid rgba(253, 224, 71, 0.25)',
                        padding: '3px 9px',
                        borderRadius: 999,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 4,
                      }}
                    >
                      <Star size={11} fill="#FDE047" strokeWidth={0} />
                      {currentItem.rating} ({currentItem.reviewsCount})
                    </span>
                  </div>

                  {/* Top-Right Assurance Badge */}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 5,
                      fontSize: '0.74rem',
                      color: '#A7F3D0',
                      background: 'rgba(16, 185, 129, 0.12)',
                      border: '1px solid rgba(16, 185, 129, 0.25)',
                      padding: '3px 10px',
                      borderRadius: 999,
                    }}
                  >
                    <ShieldCheck size={13} />
                    <span>{isHindi ? currentItem.warrantyHi : currentItem.warranty}</span>
                  </div>
                </div>

                {/* Primary Card Title & Subtitle */}
                <h3
                  style={{
                    fontSize: 'clamp(1.3rem, 2vw, 1.85rem)',
                    fontWeight: 800,
                    margin: 0,
                    color: '#FFFFFF',
                    letterSpacing: '-0.02em',
                    lineHeight: 1.22,
                  }}
                >
                  {isHindi ? currentItem.headlineHi : currentItem.headline}
                </h3>
                <p
                  style={{
                    fontSize: 'clamp(0.84rem, 0.95vw, 0.92rem)',
                    color: '#CBD5E1',
                    lineHeight: 1.48,
                    margin: '6px 0 0 0',
                    maxWidth: 720,
                  }}
                >
                  {isHindi ? currentItem.descriptionHi : currentItem.description}
                </p>
              </div>

              {/* =====================================================================
                  CENTER: 16:9 CINEMATIC VIDEO PREVIEW (Faces perfectly framed, no clutter)
                  ===================================================================== */}
              <div
                className="sh-play-trigger"
                onClick={() => handleOpenVideo(currentItem)}
                style={{
                  position: 'relative',
                  width: '100%',
                  aspectRatio: '16 / 9',
                  maxHeight: 380,
                  minHeight: 220,
                  borderRadius: 16,
                  overflow: 'hidden',
                  cursor: 'pointer',
                  backgroundColor: '#0C0A09',
                  boxShadow: '0 16px 36px rgba(0, 0, 0, 0.45), inset 0 0 0 1px rgba(255, 255, 255, 0.12)',
                }}
                role="button"
                tabIndex={0}
                aria-label={`Play commercial for ${currentItem.headline}`}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleOpenVideo(currentItem);
                  }
                }}
              >
                {/* Poster Image with Custom Focal Point (Prevents face cut-off) */}
                <img
                  src={currentItem.posterImage}
                  alt={currentItem.headline}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    objectPosition: currentItem.focalPoint,
                    filter: 'brightness(0.92) contrast(1.04)',
                    transition: 'transform 0.5s cubic-bezier(0.2, 0.8, 0.2, 1)',
                  }}
                />

                {/* Subtle Gradient Overlays for Cinematic Contrast */}
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    background:
                      'linear-gradient(to top, rgba(12, 10, 9, 0.72) 0%, rgba(12, 10, 9, 0.1) 45%, rgba(12, 10, 9, 0.3) 100%)',
                    pointerEvents: 'none',
                  }}
                />

                {/* Bottom-Right Duration / Quality Chip */}
                <div
                  style={{
                    position: 'absolute',
                    bottom: 12,
                    right: 12,
                    background: 'rgba(15, 23, 42, 0.85)',
                    backdropFilter: 'blur(8px)',
                    color: '#F8FAFC',
                    padding: '3px 9px',
                    borderRadius: 8,
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    border: '1px solid rgba(255, 255, 255, 0.2)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 5,
                    pointerEvents: 'none',
                  }}
                >
                  <span style={{ color: '#FDA4AF' }}>●</span>
                  <span>HD • {currentItem.videoDuration}</span>
                </div>

                {/* CENTER: LARGE PLAY BUTTON WITH RADIANT PULSE RING */}
                <div
                  style={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 10,
                    pointerEvents: 'none',
                  }}
                >
                  <div
                    className="sh-play-icon"
                    style={{
                      width: 58,
                      height: 58,
                      borderRadius: '50%',
                      background: 'linear-gradient(135deg, #E11D48 0%, #BE123C 100%)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: '0 8px 24px rgba(225, 29, 72, 0.55)',
                      animation: 'shPlayPulse 2s infinite',
                      transition: 'transform 0.25s ease, box-shadow 0.25s ease',
                      border: '2px solid rgba(255, 255, 255, 0.9)',
                    }}
                  >
                    <Play size={24} color="#FFFFFF" fill="#FFFFFF" style={{ marginLeft: 3 }} />
                  </div>
                  <span
                    style={{
                      background: 'rgba(0, 0, 0, 0.75)',
                      backdropFilter: 'blur(10px)',
                      color: '#FFFFFF',
                      fontSize: '0.76rem',
                      fontWeight: 700,
                      padding: '4px 14px',
                      borderRadius: 999,
                      border: '1px solid rgba(255, 255, 255, 0.2)',
                      letterSpacing: '0.02em',
                    }}
                  >
                    {isHindi ? '▶ 45s विज्ञापन देखें' : '▶ Watch Commercial'}
                  </span>
                </div>
              </div>

              {/* =====================================================================
                  CARD BOTTOM BAR: Clean Pricing & Express Tag + Clear CTAs
                  ===================================================================== */}
              <div
                className="sh-video-bottom-bar"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: 14,
                  borderTop: '1px solid rgba(255, 255, 255, 0.1)',
                  paddingTop: 16,
                }}
              >
                {/* Left: Clear Service Value Summary */}
                <div className="sh-video-card-metrics" style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 5 }}>
                    <span style={{ fontSize: '0.75rem', color: '#94A3B8', fontWeight: 500 }}>
                      {isHindi ? 'शुरुआती' : 'From'}
                    </span>
                    <span
                      style={{
                        fontSize: '1.25rem',
                        fontWeight: 800,
                        color: '#FFFFFF',
                        letterSpacing: '-0.02em',
                      }}
                    >
                      {currentItem.startingPrice}
                    </span>
                  </div>
                  <span style={{ color: 'rgba(255, 255, 255, 0.2)' }}>•</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 5, color: '#E2E8F0', fontSize: '0.84rem' }}>
                    <Clock size={14} color="#FDA4AF" />
                    <span>{currentItem.duration}</span>
                  </div>
                  <span style={{ color: 'rgba(255, 255, 255, 0.2)' }}>•</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 5, color: '#A7F3D0', fontSize: '0.84rem' }}>
                    <Zap size={14} color="#6EE7B7" />
                    <span>{isHindi ? currentItem.dispatchTimeHi : currentItem.dispatchTime}</span>
                  </div>
                </div>

                {/* Right: Direct Actions */}
                <div className="sh-video-card-actions" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <button
                    onClick={() => handleOpenVideo(currentItem)}
                    style={{
                      background: 'rgba(255, 255, 255, 0.08)',
                      border: '1px solid rgba(255, 255, 255, 0.2)',
                      color: '#FFFFFF',
                      padding: '9px 16px',
                      borderRadius: 10,
                      fontSize: '0.84rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                      transition: 'all 0.18s ease',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = 'rgba(255, 255, 255, 0.18)';
                      e.currentTarget.style.transform = 'translateY(-1px)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)';
                      e.currentTarget.style.transform = 'translateY(0)';
                    }}
                  >
                    <Play size={13} fill="#FFFFFF" />
                    <span>{isHindi ? 'वीडियो देखें' : 'Watch Video'}</span>
                  </button>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleBookService(currentItem);
                    }}
                    style={{
                      background: 'var(--sh-primary, #E11D48)',
                      color: '#FFFFFF',
                      border: 'none',
                      padding: '9px 18px',
                      borderRadius: 10,
                      fontSize: '0.86rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                      boxShadow: '0 4px 14px rgba(225, 29, 72, 0.4)',
                      transition: 'transform 0.18s ease, background 0.18s ease',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = '#BE123C';
                      e.currentTarget.style.transform = 'translateY(-1px)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = 'var(--sh-primary, #E11D48)';
                      e.currentTarget.style.transform = 'translateY(0)';
                    }}
                  >
                    <span>{isHindi ? 'यह सेवा बुक करें' : 'Book This Service'}</span>
                    <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            </div>

            {/* NEXT PEEK CARD (Visible on Desktop) */}
            <div
              onClick={nextSlide}
              className="sh-peek-card-right"
              style={{
                width: 175,
                minWidth: 175,
                height: 460,
                borderRadius: 20,
                background: 'linear-gradient(145deg, #1C1917 0%, #292524 55%, #181513 100%)',
                color: '#F8FAFC',
                opacity: 0.42,
                transform: 'scale(0.93)',
                cursor: 'pointer',
                overflow: 'hidden',
                position: 'relative',
                display: 'none',
                flexDirection: 'column',
                justifyContent: 'space-between',
                padding: '16px 14px',
                boxShadow: '0 14px 30px rgba(0, 0, 0, 0.28)',
                transition: 'all 0.35s ease',
              }}
              title={isHindi ? 'अगला विज्ञापन' : 'Next Commercial'}
            >
              <div>
                <span
                  style={{
                    fontSize: '0.65rem',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    color: '#FDA4AF',
                    display: 'block',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {isHindi ? nextItem.tabLabelHi : nextItem.tabLabel}
                </span>
                <h4
                  style={{
                    fontSize: '0.95rem',
                    fontWeight: 800,
                    margin: '6px 0 0 0',
                    color: '#FFFFFF',
                    lineHeight: 1.25,
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                  }}
                >
                  {isHindi ? nextItem.headlineHi : nextItem.headline}
                </h4>
              </div>

              <div
                style={{
                  width: '100%',
                  height: 200,
                  borderRadius: 12,
                  overflow: 'hidden',
                  margin: '12px 0',
                  position: 'relative',
                }}
              >
                <img
                  src={nextItem.posterImage}
                  alt="Next"
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    objectPosition: nextItem.focalPoint,
                    filter: 'brightness(0.7)',
                  }}
                />
                <div
                  style={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    width: 38,
                    height: 38,
                    borderRadius: '50%',
                    background: 'rgba(255, 255, 255, 0.25)',
                    backdropFilter: 'blur(6px)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Play size={15} color="#FFFFFF" fill="#FFFFFF" style={{ marginLeft: 2 }} />
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '0.78rem', color: '#D6D3D1', fontWeight: 700 }}>
                  {nextItem.startingPrice}
                </span>
                <div
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: '50%',
                    background: 'rgba(255, 255, 255, 0.15)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <ArrowRight size={13} color="#FFFFFF" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* =========================================================================
            BOTTOM CONTROL BAR: CATEGORY PILLS + NAVIGATION CLUSTER + AUTOPLAY TOGGLE
            ========================================================================= */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            maxWidth: 860,
            margin: '18px auto 0 auto',
            padding: '0 4px',
            flexWrap: 'wrap',
            gap: 12,
          }}
        >
          {/* Left: Professional Service Category Quick-Select Chips */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              overflowX: 'auto',
              paddingBottom: 2,
              scrollbarWidth: 'none',
            }}
          >
            {SHOWCASE_SERVICES.map((item, idx) => {
              const isActive = idx === currentIndex;
              return (
                <button
                  key={item.id}
                  onClick={() => setCurrentIndex(idx)}
                  style={{
                    background: isActive ? 'var(--sh-primary, #E11D48)' : 'var(--sh-bg-surface, #FFFFFF)',
                    color: isActive ? '#FFFFFF' : 'var(--sh-text-secondary, #475569)',
                    border: isActive
                      ? '1px solid var(--sh-primary, #E11D48)'
                      : '1px solid var(--sh-border, #E2E8F0)',
                    padding: '6px 14px',
                    borderRadius: 999,
                    fontSize: '0.8rem',
                    fontWeight: isActive ? 700 : 500,
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    transition: 'all 0.18s ease',
                    boxShadow: isActive ? '0 3px 10px rgba(225, 29, 72, 0.25)' : 'none',
                  }}
                >
                  {isHindi ? item.tabLabelHi : item.tabLabel}
                </button>
              );
            })}
          </div>

          {/* Center: Symmetrical Navigation Cluster (Prev Arrow + Dots + Next Arrow) */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              background: '#FFFFFF',
              padding: '6px 14px',
              borderRadius: 999,
              boxShadow: '0 2px 8px rgba(15, 23, 42, 0.06)',
              border: '1px solid var(--sh-border, #E2E8F0)',
            }}
          >
            {/* Prev Arrow */}
            <button
              onClick={prevSlide}
              aria-label="Previous service"
              style={{
                background: 'transparent',
                border: 'none',
                color: '#475569',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '2px',
                borderRadius: '50%',
                transition: 'all 0.15s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = '#E11D48';
                e.currentTarget.style.transform = 'scale(1.15)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = '#475569';
                e.currentTarget.style.transform = 'scale(1)';
              }}
            >
              <ChevronLeft size={16} />
            </button>

            {/* Pagination Dots */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              {SHOWCASE_SERVICES.map((item, idx) => {
                const isActive = idx === currentIndex;
                return (
                  <button
                    key={item.id}
                    className="sh-pill-dot"
                    onClick={() => setCurrentIndex(idx)}
                    aria-label={`Jump to service ${idx + 1}`}
                    style={{
                      width: isActive ? 22 : 6,
                      background: isActive ? 'var(--sh-primary, #E11D48)' : '#CBD5E1',
                    }}
                  />
                );
              })}
            </div>

            {/* Next Arrow */}
            <button
              onClick={nextSlide}
              aria-label="Next service"
              style={{
                background: 'transparent',
                border: 'none',
                color: '#475569',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '2px',
                borderRadius: '50%',
                transition: 'all 0.15s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = '#E11D48';
                e.currentTarget.style.transform = 'scale(1.15)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = '#475569';
                e.currentTarget.style.transform = 'scale(1)';
              }}
            >
              <ChevronRight size={16} />
            </button>
          </div>

          {/* Right: Autoplay Toggle Button */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span
              style={{
                fontSize: '0.74rem',
                color: 'var(--sh-text-muted, #94A3B8)',
                fontWeight: 600,
              }}
            >
              {isAutoplay
                ? isHindi
                  ? 'ऑटो-स्लाइड'
                  : 'Autoplay'
                : isHindi
                ? 'रुकी'
                : 'Paused'}
            </span>
            <button
              onClick={() => setIsAutoplay((prev) => !prev)}
              title={isAutoplay ? 'Pause auto-slider' : 'Play auto-slider'}
              aria-label={isAutoplay ? 'Pause auto-slider' : 'Play auto-slider'}
              style={{
                width: 32,
                height: 32,
                borderRadius: '50%',
                background: isAutoplay ? 'var(--sh-primary-light, #FFF1F2)' : '#F1F5F9',
                border: isAutoplay
                  ? '1px solid var(--sh-primary-border, #FECDD3)'
                  : '1px solid #E2E8F0',
                color: isAutoplay ? 'var(--sh-primary, #E11D48)' : '#475569',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                transition: 'all 0.18s ease',
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.transform = 'scale(1.1)';
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.transform = 'scale(1)';
              }}
            >
              {isAutoplay ? <Pause size={13} /> : <Play size={13} style={{ marginLeft: 2 }} />}
            </button>
          </div>
        </div>
      </section>

      {/* =========================================================================
          HIGH-DEFINITION CINEMA VIDEO PLAYER MODAL
          Plays authentic commercial on click with ESC shortcut & direct booking CTA
          ========================================================================= */}
      {activeModalVideo && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={isHindi ? activeModalVideo.headlineHi : activeModalVideo.headline}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 99999,
            backgroundColor: 'rgba(15, 23, 42, 0.85)',
            backdropFilter: 'blur(12px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 20,
            animation: 'fadeIn 0.2s ease-out',
          }}
          onClick={() => setActiveModalVideo(null)}
        >
          <div
            style={{
              position: 'relative',
              width: '100%',
              maxWidth: 920,
              backgroundColor: '#0F172A',
              borderRadius: 20,
              overflow: 'hidden',
              boxShadow: '0 25px 60px -15px rgba(0, 0, 0, 0.7), 0 0 0 1px rgba(255, 255, 255, 0.1)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header Bar */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '16px 22px',
                borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
                backgroundColor: '#1E293B',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                <span
                  style={{
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    color: '#FDA4AF',
                    background: 'rgba(225, 29, 72, 0.2)',
                    padding: '3px 10px',
                    borderRadius: 999,
                    flexShrink: 0,
                  }}
                >
                  {isHindi ? activeModalVideo.categoryHi : activeModalVideo.category}
                </span>
                <h3
                  style={{
                    fontSize: '1.05rem',
                    fontWeight: 700,
                    color: '#F8FAFC',
                    margin: 0,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {isHindi ? activeModalVideo.headlineHi : activeModalVideo.headline}
                </h3>
              </div>

              <button
                onClick={() => setActiveModalVideo(null)}
                style={{
                  background: 'rgba(255, 255, 255, 0.1)',
                  border: 'none',
                  color: '#CBD5E1',
                  cursor: 'pointer',
                  width: 34,
                  height: 34,
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'background 0.16s ease, color 0.16s ease',
                  flexShrink: 0,
                  marginLeft: 12,
                }}
                aria-label="Close video player"
              >
                <X size={18} />
              </button>
            </div>

            {/* 16:9 Aspect Ratio Video Player Container */}
            <div
              style={{
                position: 'relative',
                width: '100%',
                paddingTop: '56.25%', // 16:9 Aspect Ratio
                backgroundColor: '#000000',
              }}
            >
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${activeModalVideo.youtubeId}?autoplay=1&rel=0&modestbranding=1`}
                title={isHindi ? activeModalVideo.headlineHi : activeModalVideo.headline}
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '100%',
                  height: '100%',
                  border: 'none',
                }}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            </div>

            {/* Modal Bottom Bar with Service Details and Direct Booking */}
            <div
              style={{
                padding: '18px 24px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 14,
                backgroundColor: '#1E293B',
                borderTop: '1px solid rgba(255, 255, 255, 0.08)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
                <span
                  style={{
                    color: '#F8FAFC',
                    fontWeight: 700,
                    fontSize: '1rem',
                  }}
                >
                  {activeModalVideo.startingPrice}
                </span>
                <span style={{ color: '#64748B' }}>•</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#94A3B8', fontSize: '0.85rem' }}>
                  <Clock size={14} color="#FDA4AF" />
                  <span>{activeModalVideo.duration}</span>
                </div>
                <span style={{ color: '#64748B' }}>•</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#A7F3D0', fontSize: '0.85rem' }}>
                  <ShieldCheck size={14} />
                  <span>{isHindi ? activeModalVideo.warrantyHi : activeModalVideo.warranty}</span>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span style={{ fontSize: '0.78rem', color: '#64748B' }}>
                  Press <kbd style={{ padding: '2px 6px', background: '#0F172A', borderRadius: 4, color: '#CBD5E1' }}>ESC</kbd> to close
                </span>
                <button
                  onClick={() => handleBookService(activeModalVideo)}
                  style={{
                    background: 'var(--sh-primary, #E11D48)',
                    color: '#FFFFFF',
                    border: 'none',
                    padding: '8px 18px',
                    borderRadius: 10,
                    fontSize: '0.86rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    boxShadow: '0 4px 12px rgba(225, 29, 72, 0.3)',
                  }}
                >
                  <span>{isHindi ? 'अभी बुक करें' : 'Book This Service'}</span>
                  <ArrowRight size={14} />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
