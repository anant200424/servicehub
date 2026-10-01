import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  LogOut,
  MapPin,
  Clock,
  Star,
  ShieldCheck,
  Shield,
  CreditCard,
  Home,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../components/common/ToastContext';
import { useThemeLanguage } from '../../context/ThemeLanguageContext';
import { Modal } from '../../components/common/Modal';
import { Button } from '../../components/common/Button';
import { apiRequest } from '../../services/apiClient';
import { InteractivePaymentModal } from '../../components/payment/InteractivePaymentModal';
import { BookingFlowPage } from './BookingFlowPage';
import { UserProfileModal } from '../../components/common/UserProfileModal';
import { ServiceDiscoveryMap } from '../../components/map/ServiceDiscoveryMap';

// Layout Subcomponents
import { CustomerSidebar, NavTabType } from '../../components/customer/layout/CustomerSidebar';
import { CustomerHeader } from '../../components/customer/layout/CustomerHeader';

// Modal Subcomponents
import { CustomerDashboardModals } from '../../components/customer/modals/CustomerDashboardModals';

// Modular Customer Tab Components
import { CustomerDashboardHomeTab } from '../../components/customer/tabs/CustomerDashboardHomeTab';
import { CustomerBookingsTab } from '../../components/customer/tabs/CustomerBookingsTab';
import { CustomerServicesTab } from '../../components/customer/tabs/CustomerServicesTab';
import { CustomerFavoritesTab } from '../../components/customer/tabs/CustomerFavoritesTab';
import { CustomerMessagesTab } from '../../components/customer/tabs/CustomerMessagesTab';
import { CustomerNotificationsTab } from '../../components/customer/tabs/CustomerNotificationsTab';
import { CustomerProfileTab } from '../../components/customer/tabs/CustomerProfileTab';
import { CustomerSecurityTab } from '../../components/customer/tabs/CustomerSecurityTab';
import { CustomerSettingsTab } from '../../components/customer/tabs/CustomerSettingsTab';
import { ENTERPRISE_SERVICES } from '../../data/customerServicesData';

interface CustomerDashboardPageProps {
  onNavigate: (route: string, params?: any) => void;
  initialTab?: NavTabType;
  initialServiceId?: string;
  initialProviderId?: string;
  initialDate?: string;
  initialSlot?: string;
  initialAddressId?: string;
}

export const CustomerDashboardPage: React.FC<CustomerDashboardPageProps> = ({
  onNavigate,
  initialTab = 'dashboard',
  initialServiceId,
  initialProviderId,
  initialDate,
  initialSlot,
  initialAddressId,
}) => {
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const { language, toggleLanguage, theme, toggleTheme } = useThemeLanguage();
  const isDark = theme === 'dark';
  const cardBg = isDark ? '#162032' : '#FFFFFF';
  const subtleBg = isDark ? '#0F172A' : '#F8FAFC';
  const borderColor = isDark ? '#1E293B' : '#EEF2F6';
  const textPrimary = isDark ? '#F8FAFC' : '#1E293B';
  const textSecondary = isDark ? '#94A3B8' : '#64748B';
  const inputBg = isDark ? '#0F172A' : '#FFFFFF';

  // Navigation & Checkout State
  const [activeNav, setActiveNav] = useState<NavTabType>(initialTab);
  const [checkoutServiceId, setCheckoutServiceId] = useState<string | null>(initialServiceId || null);
  const [checkoutProviderId, setCheckoutProviderId] = useState<string | null>(initialProviderId || null);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);

  useEffect(() => {
    if (initialTab) setActiveNav(initialTab);
    if (initialServiceId) setCheckoutServiceId(initialServiceId);
  }, [initialTab, initialServiceId]);

  const [searchFilter, setSearchFilter] = useState('');
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  // Payment Modal State
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [selectedBookingForPayment, setSelectedBookingForPayment] = useState<any>(null);
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);

  // Add Money Modal State
  const [isAddMoneyOpen, setIsAddMoneyOpen] = useState(false);
  const [addMoneyAmount, setAddMoneyAmount] = useState('1000');
  const [walletBalance, setWalletBalance] = useState(2450);

  // Bookings & Transactions State
  const [bookingStatusFilter, setBookingStatusFilter] = useState<string>('ALL');
  const [bookings, setBookings] = useState<any[]>([
    {
      id: 'BK-2026-89412',
      serviceName: 'Premium Haircut & Beard Sculpting',
      category: 'Salon & Spa',
      image: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=400&q=80',
      providerName: 'Vikram Sethi',
      providerPhone: '+91 98765 43210',
      date: '2026-10-02',
      timeSlot: '02:30 PM - 03:30 PM',
      address: 'Flat 402, Rosewood Apartments, Indiranagar, Bengaluru - 560038',
      amount: 699,
      status: 'CONFIRMED',
      paymentStatus: 'PAID',
      otp: '4892',
    },
    {
      id: 'BK-2026-89304',
      serviceName: 'Master AC Deep Jet Cleaning & Coolant Refill',
      category: 'AC & Appliances',
      image: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=400&q=80',
      providerName: 'Rajesh Kumar',
      providerPhone: '+91 91234 56789',
      date: '2026-09-30',
      timeSlot: '11:00 AM - 12:30 PM',
      address: 'Flat 402, Rosewood Apartments, Indiranagar, Bengaluru - 560038',
      amount: 1499,
      status: 'IN_PROGRESS',
      paymentStatus: 'PAID',
      otp: '7231',
    },
    {
      id: 'BK-2026-89110',
      serviceName: 'Whole House Deep Cleaning & Sanitization',
      category: 'Cleaning',
      image: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=400&q=80',
      providerName: 'CleanPro Enterprise',
      providerPhone: '+91 99887 76655',
      date: '2026-09-24',
      timeSlot: '09:00 AM - 01:00 PM',
      address: 'Tower B, 7th Floor, RMZ Infinity Tech Park, Bengaluru - 560016',
      amount: 3499,
      status: 'COMPLETED',
      paymentStatus: 'PAID',
      otp: '9184',
    },
  ]);

  const [transactions, setTransactions] = useState<any[]>([
    {
      id: 'TXN-90412',
      bookingId: 'BK-2026-89412',
      serviceName: 'Premium Haircut & Beard Sculpting',
      amount: 699,
      paymentMethod: 'ESCROW_WALLET',
      status: 'SUCCESS',
      createdAt: '2026-09-29T10:15:00Z',
    },
    {
      id: 'TXN-90304',
      bookingId: 'BK-2026-89304',
      serviceName: 'Master AC Deep Jet Cleaning',
      amount: 1499,
      paymentMethod: 'UPI',
      status: 'SUCCESS',
      createdAt: '2026-09-28T14:22:00Z',
    },
  ]);
  const [isLoadingTransactions, setIsLoadingTransactions] = useState(false);

  const fetchTransactions = async () => {
    setIsLoadingTransactions(true);
    try {
      const res = await apiRequest('/payments/history');
      if (res.success && res.data) {
        setTransactions(res.data);
      }
    } catch {
      // keep fallback
    } finally {
      setIsLoadingTransactions(false);
    }
  };

  // Services Catalog State - Initialized with full Enterprise Catalog (16 items)
  const [servicesList, setServicesList] = useState<any[]>(ENTERPRISE_SERVICES);

  // Favorites State - Default to verified favorites
  const [favoriteIds, setFavoriteIds] = useState<string[]>([
    '6abcaea37e2f8b511ac005ce',
    '6abcaea37e2f8b511ac005c6',
  ]);
  const toggleFavorite = (serviceId: string) => {
    setFavoriteIds((prev) => {
      const exists = prev.includes(serviceId);
      if (exists) {
        showToast('Removed from favorites', 'info');
        return prev.filter((id) => id !== serviceId);
      } else {
        showToast('Added to your favorite services!', 'success');
        return [...prev, serviceId];
      }
    });
  };

  // Provider Preview Modal State
  const [selectedProviderPreview, setSelectedProviderPreview] = useState<any | null>(null);
  const [isProviderPreviewOpen, setIsProviderPreviewOpen] = useState(false);

  // Profile & Address State
  const initialProfileName = user?.firstName ? `${user.firstName} ${user.lastName || ''}`.trim() : 'Alex Morgan';
  const [profileName] = useState(initialProfileName);
  const [savedAddresses, setSavedAddresses] = useState<any[]>([
    {
      id: 'addr-1',
      tag: 'Home',
      street: 'Flat 402, Rosewood Apartments, 12th Main',
      city: 'Indiranagar, Bengaluru',
      pincode: '560038',
      isDefault: true,
    },
    {
      id: 'addr-2',
      tag: 'Office',
      street: 'Tower B, 7th Floor, RMZ Infinity Tech Park',
      city: 'Old Madras Road, Bengaluru',
      pincode: '560016',
      isDefault: false,
    },
  ]);

  // Address Modal State for Shell
  const [isAddAddressOpen, setIsAddAddressOpen] = useState(false);
  const [newAddrTag, setNewAddrTag] = useState('Home');
  const [newAddrStreet, setNewAddrStreet] = useState('');
  const [newAddrCity, setNewAddrCity] = useState('');
  const [newAddrPincode, setNewAddrPincode] = useState('');

  // Notifications State
  const [notifications, setNotifications] = useState<any[]>([
    {
      id: 'notif-1',
      title: 'Technician Assigned',
      desc: 'Vikram Sethi has been assigned to your salon booking',
      time: '10 mins ago',
      category: 'BOOKING',
      unread: true,
    },
    {
      id: 'notif-2',
      title: 'Special Festive 20% Discount',
      desc: 'Use code FESTIVE20 for 20% off on all deep cleaning services',
      time: '2 hours ago',
      category: 'PROMO',
      unread: true,
    },
  ]);

  // Fetch real services if available and merge with enterprise catalog
  useEffect(() => {
    async function loadCatalog() {
      try {
        const res = await apiRequest('/services');
        if (res.success && res.data && Array.isArray(res.data) && res.data.length > 0) {
          const normalizedBackend = res.data.map((srv: any) => ({
            id: srv._id || srv.id,
            _id: srv._id || srv.id,
            name: srv.name,
            slug: srv.slug || srv.name.toLowerCase().replace(/\s+/g, '-'),
            category: srv.category || srv.categoryId?.name || 'Home Services',
            categorySlug: srv.categorySlug || srv.categoryId?.slug || 'home-services',
            price: srv.price ?? srv.basePrice ?? 699,
            basePrice: srv.basePrice ?? srv.price ?? 699,
            duration: srv.duration || (srv.durationMinutes ? `${srv.durationMinutes} mins` : '60 mins'),
            durationMinutes: srv.durationMinutes || 60,
            rating: srv.rating || 4.9,
            reviews: srv.reviews || 240,
            description: srv.description || 'Verified enterprise doorstep service with certified technicians.',
            image: srv.imageUrl || srv.image || '/services/cleaning.jpg',
            imageUrl: srv.imageUrl || srv.image || '/services/cleaning.jpg',
            featured: srv.featured ?? true,
          }));

          // Merge backend services with Enterprise Services catalog so all 16 services remain accessible
          const combined: any[] = [...normalizedBackend];
          ENTERPRISE_SERVICES.forEach((entSrv) => {
            const exists = combined.some(
              (c) =>
                c.id === entSrv.id ||
                c.name.toLowerCase() === entSrv.name.toLowerCase() ||
                (c.slug && entSrv.slug && c.slug === entSrv.slug)
            );
            if (!exists) {
              combined.push(entSrv);
            }
          });
          setServicesList(combined);
        }
      } catch (err) {
        console.error('Error fetching live services:', err);
      }
    }
    loadCatalog();
  }, []);

  const handleOpenPayment = (booking: any) => {
    setSelectedBookingForPayment(booking);
    setIsPaymentModalOpen(true);
  };

  const handlePaymentSuccess = () => {
    if (selectedBookingForPayment) {
      setBookings((prev) =>
        prev.map((b) =>
          b.id === selectedBookingForPayment.id
            ? { ...b, paymentStatus: 'PAID', status: 'CONFIRMED' }
            : b
        )
      );
    }
    setIsPaymentModalOpen(false);
    showToast('Payment received! Booking verified & technician dispatched.', 'success');
  };

  const handleAddMoney = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(addMoneyAmount);
    if (!amt || amt <= 0) {
      showToast('Please enter a valid deposit amount', 'error');
      return;
    }
    setWalletBalance((prev) => prev + amt);
    setIsAddMoneyOpen(false);
    showToast(`Successfully added ₹${amt.toLocaleString('en-IN')} to your ServiceHub Wallet!`, 'success');
  };

  const handleAddAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAddrStreet.trim() || !newAddrCity.trim() || !newAddrPincode.trim()) {
      showToast('Please complete all address fields', 'error');
      return;
    }
    const newAddr = {
      id: `addr-${Date.now()}`,
      tag: newAddrTag,
      street: newAddrStreet,
      city: newAddrCity,
      pincode: newAddrPincode,
      isDefault: false,
    };
    setSavedAddresses((prev) => [...prev, newAddr]);
    setIsAddAddressOpen(false);
    setNewAddrStreet('');
    setNewAddrCity('');
    setNewAddrPincode('');
    showToast('New doorstep address registered successfully!', 'success');
  };

  const handleLogout = async () => {
    try {
      await logout();
      onNavigate('home');
      showToast('Logged out securely', 'info');
    } catch {
      onNavigate('home');
    }
  };

  const activeBooking = bookings.find((b) => ['PENDING', 'ACCEPTED', 'CONFIRMED', 'IN_PROGRESS'].includes(b.status)) || bookings[0];

  return (
    <div className="sh-dashboard-layout" style={{ display: 'flex', height: '100vh', width: '100%', overflow: 'hidden', backgroundColor: isDark ? '#060B13' : '#FFF5F7' }}>
      {/* 1. Sidebar Navigation (Desktop + Mobile Drawer) */}
      <CustomerSidebar
        language={language}
        isDark={isDark}
        activeNav={activeNav}
        setActiveNav={setActiveNav}
        isSidebarCollapsed={isSidebarCollapsed}
        isMobileDrawerOpen={isMobileDrawerOpen}
        setIsMobileDrawerOpen={setIsMobileDrawerOpen}
        pendingBookingsCount={bookings.filter((b) => ['PENDING', 'ACCEPTED', 'CONFIRMED', 'IN_PROGRESS'].includes(b.status)).length}
        favoritesCount={favoriteIds.length}
        user={user}
        profileName={profileName}
        onOpenLogoutModal={() => setIsLogoutModalOpen(true)}
      />

      {/* 2. Main Viewport Container */}
      <div className={`sh-dashboard-main ${isSidebarCollapsed ? 'is-collapsed' : ''}`} style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100vh', overflowY: 'auto', minWidth: 0 }}>
        {/* Top Header Bar */}
        <CustomerHeader
          language={language}
          toggleLanguage={toggleLanguage}
          theme={theme}
          toggleTheme={toggleTheme}
          isDark={isDark}
          activeNav={activeNav}
          setActiveNav={setActiveNav}
          isSidebarCollapsed={isSidebarCollapsed}
          setIsSidebarCollapsed={setIsSidebarCollapsed}
          setIsMobileDrawerOpen={setIsMobileDrawerOpen}
          searchFilter={searchFilter}
          setSearchFilter={setSearchFilter}
          user={user}
          profileName={profileName}
          isProfileMenuOpen={isProfileMenuOpen}
          setIsProfileMenuOpen={setIsProfileMenuOpen}
          setIsProfileModalOpen={setIsProfileModalOpen}
          setIsLogoutModalOpen={setIsLogoutModalOpen}
        />

        {/* Dynamic Main Workspace Router */}
        <main className="sh-dashboard-content-pad" style={{ flex: 1, padding: '14px 18px 36px 18px', maxWidth: '100%', boxSizing: 'border-box' }}>
          {/* TAB 1: EXECUTIVE DASHBOARD OVERVIEW */}
          {activeNav === 'dashboard' && (
            <CustomerDashboardHomeTab
              isDark={isDark}
              language={language}
              profileName={profileName}
              user={user}
              walletBalance={walletBalance}
              bookings={bookings}
              favoriteIds={favoriteIds}
              cardBg={cardBg}
              subtleBg={subtleBg}
              borderColor={borderColor}
              textPrimary={textPrimary}
              textSecondary={textSecondary}
              setActiveNav={setActiveNav}
              setIsAddMoneyOpen={setIsAddMoneyOpen}
              handleOpenPayment={handleOpenPayment}
              showToast={showToast}
            />
          )}

          {/* TAB 2: MY BOOKINGS WORKFLOW */}
          {activeNav === 'bookings' && (
            <CustomerBookingsTab
              language={language}
              isDark={isDark}
              textPrimary={textPrimary}
              textSecondary={textSecondary}
              cardBg={cardBg}
              subtleBg={subtleBg}
              borderColor={borderColor}
              user={user}
              bookings={bookings}
              activeBooking={activeBooking}
              bookingStatusFilter={bookingStatusFilter}
              setBookingStatusFilter={setBookingStatusFilter}
              setActiveNav={setActiveNav}
              handleOpenPayment={handleOpenPayment}
              transactions={transactions}
              fetchTransactions={fetchTransactions}
              isLoadingTransactions={isLoadingTransactions}
              showToast={showToast}
            />
          )}

          {/* TAB 3: EXPLORE SERVICES & SPECIALISTS */}
          {activeNav === 'services' && (
            <CustomerServicesTab
              theme={theme}
              language={language}
              servicesList={servicesList}
              favoriteIds={favoriteIds}
              toggleFavorite={toggleFavorite}
              setActiveNav={setActiveNav}
              setCheckoutServiceId={setCheckoutServiceId}
              setCheckoutProviderId={setCheckoutProviderId}
              setSelectedProviderPreview={setSelectedProviderPreview}
              setIsProviderPreviewOpen={setIsProviderPreviewOpen}
            />
          )}

          {/* TAB 3.1: RADAR MAP */}
          {activeNav === 'map' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
                <div>
                  <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: theme === 'dark' ? '#F8FAFC' : '#1E293B', margin: 0 }}>
                    {language === 'hi' ? '🗺️ लाइव विशेषज्ञ डिस्कवरी रडार (Real-Time Map)' : '🗺️ Live Specialist Discovery Radar'}
                  </h2>
                  <span style={{ fontSize: '0.8125rem', color: '#64748B' }}>
                    {language === 'hi'
                      ? 'अपने क्षेत्र में 100% सत्यापित, ऑनलाइन और उपलब्ध तकनीशियनों को वास्तविक समय में खोजें'
                      : 'Discover 100% verified, online, and active technicians in your area via real-time GPS'}
                  </span>
                </div>

                <button
                  onClick={() => setActiveNav('services')}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '9px 16px',
                    borderRadius: 10,
                    border: theme === 'dark' ? '1px solid #334155' : '1px solid #CBD5E1',
                    backgroundColor: theme === 'dark' ? '#1E293B' : '#FFFFFF',
                    color: theme === 'dark' ? '#F8FAFC' : '#1E293B',
                    fontWeight: 700,
                    fontSize: '0.82rem',
                    cursor: 'pointer',
                  }}
                >
                  <ArrowLeft size={15} />
                  <span>{language === 'hi' ? 'सेवा कैटलॉग ग्रिड' : 'Back to Service Catalog'}</span>
                </button>
              </div>

              <ServiceDiscoveryMap
                onSelectProviderForBooking={(providerId, _serviceName) => {
                  setCheckoutProviderId(providerId);
                  setActiveNav('checkout');
                }}
              />
            </div>
          )}

          {/* TAB 3.5: INLINE ENTERPRISE BOOKING & SECURE CHECKOUT */}
          {activeNav === 'checkout' && (
            <div style={{ width: '100%', maxWidth: 1040, margin: '0 auto' }}>
              <BookingFlowPage
                serviceId={checkoutServiceId || undefined}
                providerId={checkoutProviderId || initialProviderId || undefined}
                initialDate={initialDate}
                initialSlot={initialSlot}
                initialAddressId={initialAddressId}
                onNavigate={(route, params) => {
                  if (route === 'customer-bookings' || route === 'bookings' || route === 'my-bookings') {
                    setActiveNav('bookings');
                  } else if (route === 'services') {
                    setActiveNav('services');
                  } else if (route === 'dashboard') {
                    setActiveNav('dashboard');
                  } else {
                    onNavigate(route, params);
                  }
                }}
              />
            </div>
          )}

          {/* TAB 4: FAVORITE SERVICES */}
          {activeNav === 'favorites' && (
            <CustomerFavoritesTab
              language={language}
              textPrimary={textPrimary}
              textSecondary={textSecondary}
              cardBg={cardBg}
              subtleBg={subtleBg}
              borderColor={borderColor}
              favoriteIds={favoriteIds}
              serviceCatalog={servicesList}
              toggleFavorite={toggleFavorite}
              setActiveNav={setActiveNav}
              setCheckoutServiceId={setCheckoutServiceId}
            />
          )}

          {/* TAB 5: SPECIALIST & SUPPORT MESSAGES */}
          {activeNav === 'messages' && (
            <CustomerMessagesTab
              cardBg={cardBg}
              subtleBg={subtleBg}
              borderColor={borderColor}
              inputBg={inputBg}
              textPrimary={textPrimary}
              textSecondary={textSecondary}
              isDark={isDark}
            />
          )}

          {/* TAB 6: NOTIFICATIONS MATRIX */}
          {activeNav === 'notifications' && (
            <CustomerNotificationsTab
              language={language}
              isDark={isDark}
              textPrimary={textPrimary}
              textSecondary={textSecondary}
              cardBg={cardBg}
              subtleBg={subtleBg}
              borderColor={borderColor}
              notifications={notifications}
              setNotifications={setNotifications}
              showToast={showToast}
            />
          )}

          {/* TAB 7: ENTERPRISE PROFILE & ADDRESSES */}
          {activeNav === 'profile' && (
            <CustomerProfileTab
              language={language}
              isDark={isDark}
              textPrimary={textPrimary}
              textSecondary={textSecondary}
              cardBg={cardBg}
              subtleBg={subtleBg}
              borderColor={borderColor}
              savedAddresses={savedAddresses}
              setSavedAddresses={setSavedAddresses}
              setIsProfileModalOpen={setIsProfileModalOpen}
              showToast={showToast}
            />
          )}

          {/* TAB 8: SECURITY & PASSWORD RESILIENCE */}
          {activeNav === 'security' && (
            <CustomerSecurityTab
              language={language}
              isDark={isDark}
              textPrimary={textPrimary}
              textSecondary={textSecondary}
              cardBg={cardBg}
              subtleBg={subtleBg}
              borderColor={borderColor}
              inputBg={inputBg}
              showToast={showToast}
            />
          )}

          {/* TAB 9: SETTINGS & PREFERENCES */}
          {activeNav === 'settings' && (
            <CustomerSettingsTab
              language={language}
              toggleLanguage={toggleLanguage}
              theme={theme}
              toggleTheme={toggleTheme}
              user={user}
              savedAddresses={savedAddresses}
              walletBalance={walletBalance}
              isDark={isDark}
              textPrimary={textPrimary}
              textSecondary={textSecondary}
              cardBg={cardBg}
              subtleBg={subtleBg}
              borderColor={borderColor}
              showToast={showToast}
            />
          )}
        </main>
      </div>

      {/* Enterprise Modular Modals Container */}
      <CustomerDashboardModals
        isPaymentModalOpen={isPaymentModalOpen}
        setIsPaymentModalOpen={setIsPaymentModalOpen}
        selectedBookingForPayment={selectedBookingForPayment}
        handlePaymentSuccess={handlePaymentSuccess}
        isAddMoneyOpen={isAddMoneyOpen}
        setIsAddMoneyOpen={setIsAddMoneyOpen}
        addMoneyAmount={addMoneyAmount}
        setAddMoneyAmount={setAddMoneyAmount}
        handleAddMoney={handleAddMoney}
        isAddAddressOpen={isAddAddressOpen}
        setIsAddAddressOpen={setIsAddAddressOpen}
        newAddrTag={newAddrTag}
        setNewAddrTag={setNewAddrTag}
        newAddrStreet={newAddrStreet}
        setNewAddrStreet={setNewAddrStreet}
        newAddrCity={newAddrCity}
        setNewAddrCity={setNewAddrCity}
        newAddrPincode={newAddrPincode}
        setNewAddrPincode={setNewAddrPincode}
        handleAddAddress={handleAddAddress}
        isProviderPreviewOpen={isProviderPreviewOpen}
        setIsProviderPreviewOpen={setIsProviderPreviewOpen}
        selectedProviderPreview={selectedProviderPreview}
        checkoutServiceId={checkoutServiceId}
        servicesList={servicesList}
        onBookWithProvider={(providerId: string) => {
          setCheckoutProviderId(providerId);
          setActiveNav('checkout');
        }}
        isProfileModalOpen={isProfileModalOpen}
        setIsProfileModalOpen={setIsProfileModalOpen}
        isLogoutModalOpen={isLogoutModalOpen}
        setIsLogoutModalOpen={setIsLogoutModalOpen}
        handleLogout={handleLogout}
        language={language}
        theme={theme}
        isDark={isDark}
        cardBg={cardBg}
        borderColor={borderColor}
        textPrimary={textPrimary}
        textSecondary={textSecondary}
        inputBg={inputBg}
        subtleBg={subtleBg}
      />
    </div>
  );
};

export default CustomerDashboardPage;
