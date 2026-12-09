import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext.js';
import { ToastProvider } from './components/common/ToastContext.js';
import { ThemeLanguageProvider } from './context/ThemeLanguageContext.js';
import { Navbar } from './components/layout/Navbar.js';
import { Footer } from './components/layout/Footer.js';

// Pages
import { LandingPage } from './pages/public/LandingPage.js';
import { ServiceCatalogPage } from './pages/public/ServiceCatalogPage.js';
import { ServiceDetailPage } from './pages/public/ServiceDetailPage.js';
import { LoginPage } from './pages/auth/LoginPage.js';
import { RegisterPage } from './pages/auth/RegisterPage.js';
import { BookingFlowPage } from './pages/customer/BookingFlowPage.js';
import { MyBookingsPage } from './pages/customer/MyBookingsPage.js';
import { SavedAddressesPage } from './pages/customer/SavedAddressesPage.js';
import { NotificationsPage } from './pages/customer/NotificationsPage.js';
import { CustomerDashboardPage } from './pages/customer/CustomerDashboardPage.js';
import { ProviderDashboardPage } from './pages/provider/ProviderDashboardPage.js';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage.js';
import { ChatbotWidget } from './components/chatbot/ChatbotWidget.js';
import { ErrorBoundary } from './components/common/ErrorBoundary.js';

const parseRouteAndParams = (hashOrPath: string) => {
  const clean = hashOrPath.replace(/^#\/?/, '').replace(/^\//, '').replace(/\/$/, '');
  const [routePart, queryPart] = clean.split('?');
  const params: Record<string, string> = {};

  if (queryPart) {
    const sp = new URLSearchParams(queryPart);
    sp.forEach((val, key) => {
      params[key] = val;
    });
    // Map standard query aliases
    if (params.q && !params.search) params.search = params.q;
    if (params.loc && !params.location) params.location = params.loc;
  }

  let finalRoute = routePart || 'landing';
  if (finalRoute === 'customer/dashboard' || finalRoute === 'customer') finalRoute = 'customer-dashboard';
  if (finalRoute === 'provider/dashboard' || finalRoute === 'provider') finalRoute = 'provider-dashboard';
  if (finalRoute === 'admin/dashboard' || finalRoute === 'admin') finalRoute = 'admin-dashboard';
  if (finalRoute === 'admin/operations' || finalRoute === 'admin-operations' || finalRoute === 'operations') finalRoute = 'admin-operations';
  if (finalRoute === 'admin/bookings' || finalRoute === 'admin-bookings') finalRoute = 'admin-bookings';
  if (finalRoute === 'admin/users' || finalRoute === 'admin-users') finalRoute = 'admin-users';
  if (finalRoute === 'admin/providers' || finalRoute === 'admin-providers') finalRoute = 'admin-providers';
  if (finalRoute === 'admin/alerts' || finalRoute === 'admin-alerts' || finalRoute === 'alerts') finalRoute = 'admin-alerts';
  if (finalRoute === 'admin/refunds' || finalRoute === 'admin-refunds' || finalRoute === 'refunds' || finalRoute === 'disputes') finalRoute = 'admin-refunds';
  if (finalRoute === 'admin/performance' || finalRoute === 'admin-performance' || finalRoute === 'performance') finalRoute = 'admin-performance';
  if (finalRoute === 'admin/analytics' || finalRoute === 'admin-analytics' || finalRoute === 'analytics') finalRoute = 'admin-analytics';
  if (finalRoute === 'provider/performance' || finalRoute === 'provider-performance') finalRoute = 'provider-performance';
  if (finalRoute === 'services/search' || finalRoute === 'search') finalRoute = 'services';

  return { route: finalRoute, params };
};

const getInitialState = () => {
  if (window.location.hash) {
    return parseRouteAndParams(window.location.hash);
  }
  if (window.location.pathname && window.location.pathname !== '/') {
    return parseRouteAndParams(window.location.pathname + window.location.search);
  }
  return { route: 'landing', params: {} };
};

const AppContent: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  const initial = getInitialState();
  const [currentRoute, setCurrentRoute] = useState<string>(initial.route);
  const [routeParams, setRouteParams] = useState<any>(initial.params);
  const [isDocked, setIsDocked] = useState<boolean>(() => {
    try {
      return localStorage.getItem('sh_copilot_docked') === 'true';
    } catch {
      return false;
    }
  });

  const handleSetDocked = (docked: boolean) => {
    setIsDocked(docked);
    try {
      localStorage.setItem('sh_copilot_docked', String(docked));
    } catch {}
  };

  const handleToggleDocked = () => {
    handleSetDocked(!isDocked);
  };

  const handleNavigate = (route: string, params: any = {}) => {
    let cleanRoute = route;
    if (cleanRoute === 'services/search' || cleanRoute === 'search') cleanRoute = 'services';
    setCurrentRoute(cleanRoute);
    setRouteParams(params);
    try {
      if (cleanRoute === 'services' && (params.search || params.location)) {
        const qp = new URLSearchParams();
        if (params.search) qp.set('q', params.search);
        if (params.location) qp.set('location', params.location);
        window.location.hash = `services?${qp.toString()}`;
      } else {
        window.location.hash = cleanRoute;
      }
    } catch {}
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  React.useEffect(() => {
    window.__navigate = handleNavigate;
    const handleHash = () => {
      const parsed = parseRouteAndParams(window.location.hash);
      setCurrentRoute(parsed.route);
      if (Object.keys(parsed.params).length > 0) {
        setRouteParams(parsed.params);
      }
    };
    window.addEventListener('hashchange', handleHash);
    return () => window.removeEventListener('hashchange', handleHash);
  }, []);

  const renderCurrentPage = () => {
    switch (currentRoute) {
      case 'landing':
      case 'how-it-works':
      case 'about':
        return <LandingPage onNavigate={handleNavigate} initialSection={currentRoute} />;

      case 'services':
      case 'services/search':
      case 'search':
        return (
          <ServiceCatalogPage
            onNavigate={handleNavigate}
            initialCategory={routeParams.category}
            initialSearch={routeParams.search || routeParams.q}
            initialLocation={routeParams.location || routeParams.loc}
          />
        );

      case 'service-detail':
        return (
          <ServiceDetailPage
            serviceId={routeParams.id || routeParams.serviceId}
            onNavigate={handleNavigate}
          />
        );

      case 'booking-flow':
      case 'book':
        if (isAuthenticated && user?.role === 'CUSTOMER') {
          return (
            <CustomerDashboardPage
              onNavigate={handleNavigate}
              initialTab="checkout"
              initialServiceId={routeParams?.serviceId || routeParams?.id}
              initialProviderId={routeParams?.providerId}
              initialDate={routeParams?.scheduledDate || routeParams?.date}
              initialSlot={routeParams?.scheduledTimeSlot || routeParams?.slot}
              initialAddressId={routeParams?.addressId}
            />
          );
        }
        return (
          <BookingFlowPage
            serviceId={routeParams?.serviceId || routeParams?.id}
            providerId={routeParams?.providerId}
            initialDate={routeParams?.scheduledDate || routeParams?.date}
            initialSlot={routeParams?.scheduledTimeSlot || routeParams?.slot}
            initialAddressId={routeParams?.addressId}
            initialStep={routeParams?.step}
            onNavigate={handleNavigate}
          />
        );

      // Customer Routes & Sub-views
      case 'customer-dashboard':
      case 'dashboard':
        if (!isAuthenticated) return <LoginPage onNavigate={handleNavigate} />;
        return <CustomerDashboardPage onNavigate={handleNavigate} initialTab={routeParams.tab || 'dashboard'} />;

      case 'customer-bookings':
      case 'my-bookings':
      case 'bookings':
        if (!isAuthenticated) return <LoginPage onNavigate={handleNavigate} />;
        return <CustomerDashboardPage onNavigate={handleNavigate} initialTab="bookings" />;

      case 'customer-addresses':
      case 'customer-profile':
      case 'profile':
      case 'addresses':
        if (!isAuthenticated) return <LoginPage onNavigate={handleNavigate} />;
        return <CustomerDashboardPage onNavigate={handleNavigate} initialTab="profile" />;

      case 'customer-notifications':
      case 'notifications':
        if (!isAuthenticated) return <LoginPage onNavigate={handleNavigate} />;
        return <CustomerDashboardPage onNavigate={handleNavigate} initialTab="notifications" />;

      case 'customer-favorites':
      case 'favorites':
        if (!isAuthenticated) return <LoginPage onNavigate={handleNavigate} />;
        return <CustomerDashboardPage onNavigate={handleNavigate} initialTab="favorites" />;

      case 'customer-messages':
      case 'messages':
        if (!isAuthenticated) return <LoginPage onNavigate={handleNavigate} />;
        return <CustomerDashboardPage onNavigate={handleNavigate} initialTab="messages" />;

      case 'customer-security':
      case 'security':
        if (!isAuthenticated) return <LoginPage onNavigate={handleNavigate} />;
        return <CustomerDashboardPage onNavigate={handleNavigate} initialTab="security" />;

      case 'customer-settings':
      case 'settings':
        if (!isAuthenticated) return <LoginPage onNavigate={handleNavigate} />;
        return <CustomerDashboardPage onNavigate={handleNavigate} initialTab="settings" />;

      // Provider Routes & Sub-views
      case 'provider-dashboard':
      case 'provider':
      case 'provider-jobs':
        if (!isAuthenticated || user?.role !== 'PROVIDER') {
          return <LoginPage onNavigate={handleNavigate} />;
        }
        return <ProviderDashboardPage onNavigate={handleNavigate} initialTab="JOBS" />;

      case 'provider-earnings':
        if (!isAuthenticated || user?.role !== 'PROVIDER') return <LoginPage onNavigate={handleNavigate} />;
        return <ProviderDashboardPage onNavigate={handleNavigate} initialTab="EARNINGS" />;

      case 'provider-calendar':
        if (!isAuthenticated || user?.role !== 'PROVIDER') return <LoginPage onNavigate={handleNavigate} />;
        return <ProviderDashboardPage onNavigate={handleNavigate} initialTab="CALENDAR" />;

      case 'provider-services':
        if (!isAuthenticated || user?.role !== 'PROVIDER') return <LoginPage onNavigate={handleNavigate} />;
        return <ProviderDashboardPage onNavigate={handleNavigate} initialTab="SERVICES" />;

      case 'provider-reviews':
        if (!isAuthenticated || user?.role !== 'PROVIDER') return <LoginPage onNavigate={handleNavigate} />;
        return <ProviderDashboardPage onNavigate={handleNavigate} initialTab="REVIEWS" />;

      case 'provider-profile':
        if (!isAuthenticated || user?.role !== 'PROVIDER') return <LoginPage onNavigate={handleNavigate} />;
        return <ProviderDashboardPage onNavigate={handleNavigate} initialTab="PROFILE" />;

      case 'provider-performance':
        if (!isAuthenticated || user?.role !== 'PROVIDER') return <LoginPage onNavigate={handleNavigate} />;
        return <ProviderDashboardPage onNavigate={handleNavigate} initialTab="PERFORMANCE" />;

      // Admin Routes & Sub-views
      case 'admin-dashboard':
      case 'admin':
      case 'admin-metrics':
        if (!isAuthenticated || (user?.role !== 'ADMIN' && user?.role !== 'SUPER_ADMIN')) {
          return <LoginPage onNavigate={handleNavigate} />;
        }
        return <AdminDashboardPage onNavigate={handleNavigate} initialTab="METRICS" />;

      case 'admin-operations':
      case 'operations':
        if (!isAuthenticated || (user?.role !== 'ADMIN' && user?.role !== 'SUPER_ADMIN')) return <LoginPage onNavigate={handleNavigate} />;
        return <AdminDashboardPage onNavigate={handleNavigate} initialTab="OPERATIONS" />;

      case 'admin-analytics':
      case 'analytics':
        if (!isAuthenticated || (user?.role !== 'ADMIN' && user?.role !== 'SUPER_ADMIN')) return <LoginPage onNavigate={handleNavigate} />;
        return <AdminDashboardPage onNavigate={handleNavigate} initialTab="ANALYTICS" />;

      case 'admin-bookings':
        if (!isAuthenticated || (user?.role !== 'ADMIN' && user?.role !== 'SUPER_ADMIN')) return <LoginPage onNavigate={handleNavigate} />;
        return <AdminDashboardPage onNavigate={handleNavigate} initialTab="BOOKINGS" />;

      case 'admin-users':
        if (!isAuthenticated || (user?.role !== 'ADMIN' && user?.role !== 'SUPER_ADMIN')) return <LoginPage onNavigate={handleNavigate} />;
        return <AdminDashboardPage onNavigate={handleNavigate} initialTab="USERS" />;

      case 'admin-providers':
        if (!isAuthenticated || (user?.role !== 'ADMIN' && user?.role !== 'SUPER_ADMIN')) return <LoginPage onNavigate={handleNavigate} />;
        return <AdminDashboardPage onNavigate={handleNavigate} initialTab="PROVIDERS" />;

      case 'admin-catalog':
        if (!isAuthenticated || (user?.role !== 'ADMIN' && user?.role !== 'SUPER_ADMIN')) return <LoginPage onNavigate={handleNavigate} />;
        return <AdminDashboardPage onNavigate={handleNavigate} initialTab="CATALOG" />;

      case 'admin-audit':
        if (!isAuthenticated || (user?.role !== 'ADMIN' && user?.role !== 'SUPER_ADMIN')) return <LoginPage onNavigate={handleNavigate} />;
        return <AdminDashboardPage onNavigate={handleNavigate} initialTab="AUDIT" />;

      case 'admin-alerts':
        if (!isAuthenticated || (user?.role !== 'ADMIN' && user?.role !== 'SUPER_ADMIN')) return <LoginPage onNavigate={handleNavigate} />;
        return <AdminDashboardPage onNavigate={handleNavigate} initialTab="ALERTS" />;

      case 'admin-support':
      case 'support':
        if (!isAuthenticated || (user?.role !== 'ADMIN' && user?.role !== 'SUPER_ADMIN')) return <LoginPage onNavigate={handleNavigate} />;
        return <AdminDashboardPage onNavigate={handleNavigate} initialTab="SUPPORT" />;

      case 'admin-refunds':
      case 'refunds':
      case 'disputes':
        if (!isAuthenticated || (user?.role !== 'ADMIN' && user?.role !== 'SUPER_ADMIN')) return <LoginPage onNavigate={handleNavigate} />;
        return <AdminDashboardPage onNavigate={handleNavigate} initialTab="REFUNDS" />;

      case 'admin-performance':
      case 'performance':
        if (!isAuthenticated || (user?.role !== 'ADMIN' && user?.role !== 'SUPER_ADMIN')) return <LoginPage onNavigate={handleNavigate} />;
        return <AdminDashboardPage onNavigate={handleNavigate} initialTab="PERFORMANCE" />;

      case 'login':
        return <LoginPage onNavigate={handleNavigate} />;

      case 'signup':
      case 'register':
        return <RegisterPage onNavigate={handleNavigate} />;

      default:
        // Defensive routing: If an authenticated user enters any unknown route, keep them in their portal instead of landing page
        if (isAuthenticated && user) {
          if (user.role === 'ADMIN' || user.role === 'SUPER_ADMIN') {
            return <AdminDashboardPage onNavigate={handleNavigate} />;
          }
          if (user.role === 'PROVIDER') {
            return <ProviderDashboardPage onNavigate={handleNavigate} />;
          }
          return <CustomerDashboardPage onNavigate={handleNavigate} initialTab="dashboard" />;
        }
        return <LandingPage onNavigate={handleNavigate} />;
    }
  };

  const isStandaloneDashboard = [
    'customer-dashboard',
    'customer-bookings',
    'customer-addresses',
    'customer-notifications',
    'customer-favorites',
    'customer-messages',
    'customer-profile',
    'customer-security',
    'customer-settings',
    'my-bookings',
    'bookings',
    'profile',
    'notifications',
    'messages',
    'favorites',
    'admin-dashboard',
    'admin',
    'admin-metrics',
    'admin-bookings',
    'admin-users',
    'admin-providers',
    'admin-catalog',
    'admin-audit',
    'admin-analytics',
    'provider-dashboard',
    'provider',
    'provider-jobs',
    'provider-earnings',
    'provider-calendar',
    'provider-services',
    'provider-reviews',
    'provider-profile',
  ].includes(currentRoute) ||
    currentRoute.startsWith('customer-') ||
    currentRoute.startsWith('provider-') ||
    currentRoute.startsWith('admin-') ||
    ((currentRoute === 'booking-flow' || currentRoute === 'book') && isAuthenticated && user?.role === 'CUSTOMER');

  const isAuthRoute = currentRoute === 'login' || currentRoute === 'register' || currentRoute === 'signup';

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: isStandaloneDashboard ? '100vh' : 'auto',
        minHeight: '100vh',
        width: isDocked ? 'calc(100% - 420px)' : '100%',
        marginRight: isDocked ? '420px' : '0',
        transition: 'width 0.3s cubic-bezier(0.16, 1, 0.3, 1), margin-right 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
        maxWidth: isDocked ? 'calc(100vw - 420px)' : '100vw',
        overflowX: isDocked ? 'hidden' : 'clip',
        overflowY: isStandaloneDashboard ? 'hidden' : 'visible',
      }}
    >
      {!isStandaloneDashboard && !isAuthRoute && <Navbar onNavigate={handleNavigate} currentRoute={currentRoute} />}
      <main
        style={{
          flex: 1,
          width: '100%',
          maxWidth: '100%',
          height: isStandaloneDashboard ? '100vh' : 'auto',
          maxHeight: isStandaloneDashboard ? '100vh' : 'none',
          overflowX: isStandaloneDashboard ? 'hidden' : 'clip',
          overflowY: isStandaloneDashboard ? 'hidden' : 'visible',
          paddingTop: (!isStandaloneDashboard && !isAuthRoute) ? 100 : 0,
        }}
      >
        {renderCurrentPage()}
      </main>
      {!isStandaloneDashboard && !isAuthRoute && <Footer onNavigate={handleNavigate} />}
      <ChatbotWidget
        onNavigate={handleNavigate}
        isDocked={isDocked}
        onToggleDocked={handleToggleDocked}
        onSetDocked={handleSetDocked}
      />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <ErrorBoundary>
      <ThemeLanguageProvider>
        <ToastProvider>
          <AuthProvider>
            <AppContent />
          </AuthProvider>
        </ToastProvider>
      </ThemeLanguageProvider>
    </ErrorBoundary>
  );
};

export default App;
