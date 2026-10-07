import React, { useState, useEffect, useRef } from 'react';
import { apiRequest } from '../../services/apiClient.js';
import { HelpSupportModal } from '../../components/common/HelpSupportModal.js';
import { ServiceDetailModal } from '../../components/common/ServiceDetailModal.js';
import { useAuth } from '../../context/AuthContext.js';
import { useThemeLanguage } from '../../context/ThemeLanguageContext.js';
import {
  normalizeLocation,
  validateSearchQuery,
  getSelectedLocation,
  subscribeToLocationChanges,
  getSearchSuggestions,
  SearchSuggestion,
} from '../../services/searchService.js';

import { LandingHeroSection } from '../../components/landing/LandingHeroSection.js';
import { LandingPopularServices } from '../../components/landing/LandingPopularServices.js';
import { LandingHowItWorks } from '../../components/landing/LandingHowItWorks.js';
import { LandingWhyChooseUs } from '../../components/landing/LandingWhyChooseUs.js';
import { LandingHelpVideoSection } from '../../components/landing/LandingHelpVideoSection.js';
import { LandingTestimonials } from '../../components/landing/LandingTestimonials.js';
import { LandingFaqSection } from '../../components/landing/LandingFaqSection.js';
import { LandingBottomCta } from '../../components/landing/LandingBottomCta.js';
import { LandingTrustModal, TrustModalTab } from '../../components/landing/LandingTrustModal.js';


interface LandingPageProps {
  onNavigate: (route: string, params?: any) => void;
  initialSection?: string;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onNavigate, initialSection }) => {
  const { user, isAuthenticated } = useAuth();
  const { language } = useThemeLanguage();

  const defaultFallbackServices = [
    { id: 'srv-plumb-1', name: 'Leak Detection & Pipe Repair', category: 'Plumbing', categoryId: { name: 'Plumbing', slug: 'plumbing' }, description: 'Fast doorstep pipeline leak repair and drainage fix', basePrice: 499, rating: 4.8 },
    { id: 'srv-hair-1', name: 'Classic Haircut & Styling', category: 'Salon & Grooming', categoryId: { name: 'Salon & Grooming', slug: 'salon' }, description: 'Professional haircut, beard trim and hair care', basePrice: 299, rating: 4.9 },
    { id: 'srv-elec-1', name: 'Switchboard & Socket Repair', category: 'Electrician', categoryId: { name: 'Electrician', slug: 'electrician' }, description: 'Certified home electrical troubleshooting and switch installation', basePrice: 349, rating: 4.7 },
    { id: 'srv-clean-1', name: 'Full Home Deep Cleaning', category: 'Cleaning', categoryId: { name: 'Cleaning', slug: 'cleaning' }, description: 'Complete sanitization, kitchen and bathroom deep clean', basePrice: 1299, rating: 4.9 },
    { id: 'srv-ac-1', name: 'AC Jet Service & Filter Wash', category: 'AC & Appliances', categoryId: { name: 'AC & Appliances', slug: 'ac-repair' }, description: 'Split & window AC power jet servicing and gas refill', basePrice: 599, rating: 4.8 },
  ];
  const [_popularServices, setPopularServices] = useState<any[]>(defaultFallbackServices);
  const [searchQuery, setSearchQuery] = useState('');
  const [locationQuery, setLocationQuery] = useState<string>(getSelectedLocation);
  const [heroSuggestions, setHeroSuggestions] = useState<SearchSuggestion[]>([]);
  const [isHelpModalOpen, setIsHelpModalOpen] = useState(false);
  const [selectedDetailService, setSelectedDetailService] = useState<any>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [activeTrustModalTab, setActiveTrustModalTab] = useState<TrustModalTab>(null);
  const [testimonialIndex, setTestimonialIndex] = useState(0);

  // Search autocomplete & keyboard navigation state
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [isHeroCityOpen, setIsHeroCityOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const searchWrapperRef = useRef<HTMLDivElement>(null);
  const heroCityRef = useRef<HTMLDivElement>(null);

  // Sync location with global context
  useEffect(() => {
    return subscribeToLocationChanges((loc) => {
      setLocationQuery(loc);
    });
  }, []);

  // Fetch live suggestions using shared searchService
  useEffect(() => {
    let isCancelled = false;
    const timer = setTimeout(async () => {
      if (isSearchFocused) {
        try {
          const list = await getSearchSuggestions(searchQuery, locationQuery);
          if (!isCancelled) {
            setHeroSuggestions(list);
            setHighlightedIndex(-1);
          }
        } catch {
          if (!isCancelled) setHeroSuggestions([]);
        }
      }
    }, 180);

    return () => {
      isCancelled = true;
      clearTimeout(timer);
    };
  }, [searchQuery, locationQuery, isSearchFocused]);

  // Scroll to section when requested via route (e.g. how-it-works, about)
  useEffect(() => {
    if (initialSection === 'how-it-works') {
      setTimeout(() => {
        const el = document.getElementById('how-it-works-section');
        if (el) {
          const top = el.getBoundingClientRect().top + window.scrollY - 80;
          window.scrollTo({ top, behavior: 'smooth' });
        }
      }, 100);
    } else if (initialSection === 'about') {
      setTimeout(() => {
        const el = document.getElementById('about-why-us-section');
        if (el) {
          const top = el.getBoundingClientRect().top + window.scrollY - 80;
          window.scrollTo({ top, behavior: 'smooth' });
        }
      }, 100);
    }
  }, [initialSection]);

  // Section observer to broadcast active section to Navbar for red underline indicator
  useEffect(() => {
    const handleScroll = () => {
      const scrollPos = window.scrollY + 120;
      const hiwEl = document.getElementById('how-it-works-section');
      const aboutEl = document.getElementById('about-why-us-section');

      if (aboutEl && scrollPos >= aboutEl.offsetTop) {
        window.dispatchEvent(new CustomEvent('sh-active-section', { detail: 'about' }));
      } else if (hiwEl && scrollPos >= hiwEl.offsetTop) {
        window.dispatchEvent(new CustomEvent('sh-active-section', { detail: 'how-it-works' }));
      } else {
        window.dispatchEvent(new CustomEvent('sh-active-section', { detail: '' }));
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (searchWrapperRef.current && !searchWrapperRef.current.contains(event.target as Node)) {
        setIsSearchFocused(false);
      }
      if (heroCityRef.current && !heroCityRef.current.contains(event.target as Node)) {
        setIsHeroCityOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    async function loadData() {
      try {
        const srvRes = await apiRequest('/services?limit=6');
        if (srvRes.success && srvRes.data) {
          setPopularServices(srvRes.data);
        }
      } catch {
        // Non-blocking
      }
    }
    loadData();
  }, [isAuthenticated, user]);

  const handleSelectSuggestion = (item: SearchSuggestion) => {
    setIsSearchFocused(false);
    onNavigate('service-detail', { id: item.id });
  };

  const handleSearchKeyDown = (e: React.KeyboardEvent) => {
    if (!isSearchFocused || heroSuggestions.length === 0) return;
    const visibleCount = Math.min(heroSuggestions.length, 6);
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev < visibleCount - 1 ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev > 0 ? prev - 1 : visibleCount - 1));
    } else if (e.key === 'Enter') {
      if (highlightedIndex >= 0 && highlightedIndex < visibleCount) {
        e.preventDefault();
        const selected = heroSuggestions[highlightedIndex];
        if (selected) {
          handleSelectSuggestion(selected);
        }
      }
    } else if (e.key === 'Escape') {
      setIsSearchFocused(false);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSearchFocused(false);
    const { normalizedQuery } = validateSearchQuery(searchQuery);
    const normalizedLoc = normalizeLocation(locationQuery);

    window.dispatchEvent(
      new CustomEvent('sh-search-query', {
        detail: {
          search: normalizedQuery,
          location: normalizedLoc,
        },
      })
    );

    onNavigate('services', {
      search: normalizedQuery,
      location: normalizedLoc,
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column' }}>
      {/* 1. Hero Section */}
      <LandingHeroSection
        language={language}
        onNavigate={onNavigate}
        setActiveTrustModalTab={setActiveTrustModalTab}
        locationQuery={locationQuery}
        setLocationQuery={setLocationQuery}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        isSearchFocused={isSearchFocused}
        setIsSearchFocused={setIsSearchFocused}
        heroSuggestions={heroSuggestions}
        highlightedIndex={highlightedIndex}
        isHeroCityOpen={isHeroCityOpen}
        setIsHeroCityOpen={setIsHeroCityOpen}
        handleSearchSubmit={handleSearchSubmit}
        handleSelectSuggestion={handleSelectSuggestion}
        handleSearchKeyDown={handleSearchKeyDown}
        searchWrapperRef={searchWrapperRef}
        heroCityRef={heroCityRef}
      />

      {/* 2. Popular Services */}
      <LandingPopularServices
        language={language}
        onNavigate={onNavigate}
      />

      {/* 2.5 Assurance Strip & 3. How It Works */}
      <LandingHowItWorks
        language={language}
      />

      {/* 4. Why Choose ServiceHub */}
      <LandingWhyChooseUs
        language={language}
        onNavigate={onNavigate}
      />

      {/* 4.5 Enterprise Help & Video Guide Section */}
      <LandingHelpVideoSection
        language={language}
        onNavigate={onNavigate}
        onOpenHelpModal={() => setIsHelpModalOpen(true)}
      />

      {/* 5. Customer Testimonials */}
      <LandingTestimonials
        language={language}
        onNavigate={onNavigate}
        testimonialIndex={testimonialIndex}
        setTestimonialIndex={setTestimonialIndex}
      />

      {/* 5.5 Frequently Asked Questions */}
      <LandingFaqSection
        language={language}
        onNavigate={onNavigate}
        onOpenHelpModal={() => setIsHelpModalOpen(true)}
      />

      {/* 6. Bottom CTA Banner */}
      <LandingBottomCta
        language={language}
        onNavigate={onNavigate}
      />

      {/* Help & Support Modal */}
      <HelpSupportModal
        isOpen={isHelpModalOpen}
        onClose={() => setIsHelpModalOpen(false)}
        onNavigate={onNavigate}
      />

      {/* Interactive Service Detail & Execution Breakdown Modal */}
      <ServiceDetailModal
        isOpen={isDetailModalOpen}
        onClose={() => {
          setIsDetailModalOpen(false);
          setSelectedDetailService(null);
        }}
        service={selectedDetailService}
        onBookNow={(serviceId) => {
          setIsDetailModalOpen(false);
          onNavigate('service-detail', { id: serviceId });
        }}
      />

      {/* Interactive Enterprise Trust & Standards Modal */}
      <LandingTrustModal
        activeTrustModalTab={activeTrustModalTab}
        setActiveTrustModalTab={setActiveTrustModalTab}
        language={language}
        onNavigate={onNavigate}
      />
    </div>
  );
};
