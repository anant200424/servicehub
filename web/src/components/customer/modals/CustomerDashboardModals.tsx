import React from 'react';
import { InteractivePaymentModal } from '../../payment/InteractivePaymentModal.js';
import { CustomerAddMoneyModal } from './CustomerAddMoneyModal.js';
import { CustomerAddAddressModal } from './CustomerAddAddressModal.js';
import { CustomerProviderPreviewModal } from './CustomerProviderPreviewModal.js';
import { UserProfileModal } from '../../common/UserProfileModal.js';
import { CustomerLogoutModal } from './CustomerLogoutModal.js';

export interface CustomerDashboardModalsProps {
  // Payment Modal
  isPaymentModalOpen: boolean;
  setIsPaymentModalOpen: (open: boolean) => void;
  selectedBookingForPayment: any;
  handlePaymentSuccess: (bookingId: string, method: string) => void;

  // Add Money Modal
  isAddMoneyOpen: boolean;
  setIsAddMoneyOpen: (open: boolean) => void;
  addMoneyAmount: string;
  setAddMoneyAmount: (amount: string) => void;
  handleAddMoney: (e: React.FormEvent) => void;

  // Add Address Modal
  isAddAddressOpen: boolean;
  setIsAddAddressOpen: (open: boolean) => void;
  newAddrTag: string;
  setNewAddrTag: (val: string) => void;
  newAddrStreet: string;
  setNewAddrStreet: (val: string) => void;
  newAddrCity: string;
  setNewAddrCity: (val: string) => void;
  newAddrPincode: string;
  setNewAddrPincode: (val: string) => void;
  handleAddAddress: (e: React.FormEvent) => void;

  // Provider Preview Modal
  isProviderPreviewOpen: boolean;
  setIsProviderPreviewOpen: (open: boolean) => void;
  selectedProviderPreview: any;
  checkoutServiceId: string | null;
  servicesList: any[];
  onBookWithProvider: (providerId: string) => void;

  // Profile Modal
  isProfileModalOpen: boolean;
  setIsProfileModalOpen: (open: boolean) => void;

  // Logout Modal
  isLogoutModalOpen: boolean;
  setIsLogoutModalOpen: (open: boolean) => void;
  handleLogout: () => void;

  // Theme & Language Tokens
  language: string;
  theme: string;
  isDark: boolean;
  cardBg: string;
  borderColor: string;
  textPrimary: string;
  textSecondary: string;
  inputBg: string;
  subtleBg: string;
}

export const CustomerDashboardModals: React.FC<CustomerDashboardModalsProps> = ({
  isPaymentModalOpen,
  setIsPaymentModalOpen,
  selectedBookingForPayment,
  handlePaymentSuccess,
  isAddMoneyOpen,
  setIsAddMoneyOpen,
  addMoneyAmount,
  setAddMoneyAmount,
  handleAddMoney,
  isAddAddressOpen,
  setIsAddAddressOpen,
  newAddrTag,
  setNewAddrTag,
  newAddrStreet,
  setNewAddrStreet,
  newAddrCity,
  setNewAddrCity,
  newAddrPincode,
  setNewAddrPincode,
  handleAddAddress,
  isProviderPreviewOpen,
  setIsProviderPreviewOpen,
  selectedProviderPreview,
  checkoutServiceId,
  servicesList,
  onBookWithProvider,
  isProfileModalOpen,
  setIsProfileModalOpen,
  isLogoutModalOpen,
  setIsLogoutModalOpen,
  handleLogout,
  language,
  theme,
  isDark,
  cardBg,
  borderColor,
  textPrimary,
  textSecondary,
  inputBg,
  subtleBg,
}) => {
  return (
    <>
      {/* Interactive Card/UPI Payment Modal */}
      <InteractivePaymentModal
        isOpen={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
        booking={selectedBookingForPayment}
        onPaymentSuccess={handlePaymentSuccess}
      />

      {/* Add Money to Wallet Modal */}
      <CustomerAddMoneyModal
        isOpen={isAddMoneyOpen}
        onClose={() => setIsAddMoneyOpen(false)}
        addMoneyAmount={addMoneyAmount}
        setAddMoneyAmount={setAddMoneyAmount}
        onAddMoney={handleAddMoney}
        cardBg={cardBg}
        borderColor={borderColor}
        textPrimary={textPrimary}
        textSecondary={textSecondary}
        inputBg={inputBg}
        subtleBg={subtleBg}
        isDark={isDark}
      />

      {/* Add New Address Modal */}
      <CustomerAddAddressModal
        isOpen={isAddAddressOpen}
        onClose={() => setIsAddAddressOpen(false)}
        newAddrTag={newAddrTag}
        setNewAddrTag={setNewAddrTag}
        newAddrStreet={newAddrStreet}
        setNewAddrStreet={setNewAddrStreet}
        newAddrCity={newAddrCity}
        setNewAddrCity={setNewAddrCity}
        newAddrPincode={newAddrPincode}
        setNewAddrPincode={setNewAddrPincode}
        onAddAddress={handleAddAddress}
        cardBg={cardBg}
        borderColor={borderColor}
        textPrimary={textPrimary}
        textSecondary={textSecondary}
        inputBg={inputBg}
        subtleBg={subtleBg}
        isDark={isDark}
      />

      {/* Provider Showcase Preview Modal */}
      <CustomerProviderPreviewModal
        isOpen={isProviderPreviewOpen}
        onClose={() => setIsProviderPreviewOpen(false)}
        language={language}
        theme={theme}
        selectedProviderPreview={selectedProviderPreview}
        checkoutServiceId={checkoutServiceId}
        servicesList={servicesList}
        onBookWithProvider={onBookWithProvider}
      />

      {/* Enterprise Profile & Photo Modal */}
      <UserProfileModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
        isDark={isDark}
        customTitle="Client Enterprise Profile & Security Settings"
      />

      {/* Logout Confirmation Modal */}
      <CustomerLogoutModal
        isOpen={isLogoutModalOpen}
        onClose={() => setIsLogoutModalOpen(false)}
        language={language}
        onConfirmLogout={handleLogout}
      />
    </>
  );
};

export default CustomerDashboardModals;
