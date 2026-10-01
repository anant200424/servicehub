import React from 'react';
import { CustomerGreetingBanner } from '../overview/CustomerGreetingBanner';
import { CustomerKpiGrid } from '../overview/CustomerKpiGrid';
import { CustomerSpendVelocityConsole } from '../overview/CustomerSpendVelocityConsole';
import { CustomerUpcomingAndPromoSection } from '../overview/CustomerUpcomingAndPromoSection';
import { CustomerFrequentSpecialistsSection } from '../overview/CustomerFrequentSpecialistsSection';
import { CustomerWarrantyVaultSection } from '../overview/CustomerWarrantyVaultSection';

export interface CustomerDashboardHomeTabProps {
  isDark: boolean;
  language: string;
  profileName: string;
  user: any;
  walletBalance: number;
  bookings: any[];
  favoriteIds: string[];
  cardBg: string;
  subtleBg: string;
  borderColor: string;
  textPrimary: string;
  textSecondary: string;
  setActiveNav: (nav: any) => void;
  setIsAddMoneyOpen: (open: boolean) => void;
  handleOpenPayment: (booking: any) => void;
  showToast: (msg: string, type: 'success' | 'error' | 'info') => void;
}

export const CustomerDashboardHomeTab: React.FC<CustomerDashboardHomeTabProps> = ({
  isDark,
  language,
  profileName,
  user,
  walletBalance,
  bookings,
  favoriteIds,
  cardBg,
  subtleBg,
  borderColor,
  textPrimary,
  textSecondary,
  setActiveNav,
  setIsAddMoneyOpen,
  handleOpenPayment,
  showToast,
}) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* 1. Executive Greeting Banner */}
      <CustomerGreetingBanner
        isDark={isDark}
        language={language}
        profileName={profileName}
        user={user}
        walletBalance={walletBalance}
        setActiveNav={setActiveNav}
        setIsAddMoneyOpen={setIsAddMoneyOpen}
      />

      {/* 2. 4 Enterprise KPI Metric Cards Grid */}
      <CustomerKpiGrid
        isDark={isDark}
        language={language}
        bookings={bookings}
        favoriteIds={favoriteIds}
        walletBalance={walletBalance}
        setActiveNav={setActiveNav}
        setIsAddMoneyOpen={setIsAddMoneyOpen}
      />

      {/* 3. Service Spend & Velocity Analytics Console */}
      <CustomerSpendVelocityConsole
        isDark={isDark}
        language={language}
        setActiveNav={setActiveNav}
      />

      {/* 4. Upcoming Bookings & Welcome Promo Split Grid */}
      <CustomerUpcomingAndPromoSection
        isDark={isDark}
        cardBg={cardBg}
        subtleBg={subtleBg}
        borderColor={borderColor}
        textPrimary={textPrimary}
        textSecondary={textSecondary}
        bookings={bookings}
        setActiveNav={setActiveNav}
        handleOpenPayment={handleOpenPayment}
      />

      {/* 5. Frequent Specialists (1-Tap Rebook) */}
      <CustomerFrequentSpecialistsSection
        isDark={isDark}
        cardBg={cardBg}
        subtleBg={subtleBg}
        borderColor={borderColor}
        textPrimary={textPrimary}
        textSecondary={textSecondary}
        language={language}
        setActiveNav={setActiveNav}
        showToast={showToast}
      />

      {/* 6. Active Warranties & Protection Vault */}
      <CustomerWarrantyVaultSection
        isDark={isDark}
        subtleBg={subtleBg}
        borderColor={borderColor}
        textPrimary={textPrimary}
        textSecondary={textSecondary}
      />
    </div>
  );
};
