import React from 'react';
import { ProviderAddSkillModal } from './ProviderAddSkillModal.js';
import { ProviderCompleteJobOtpModal } from './ProviderCompleteJobOtpModal.js';
import { ProviderEligibilityModal } from './ProviderEligibilityModal.js';
import { UserProfileModal } from '../../common/UserProfileModal.js';

export interface ProviderDashboardModalsProps {
  isDark: boolean;
  language: string;

  isAddSkillModalOpen: boolean;
  setIsAddSkillModalOpen: (open: boolean) => void;
  newSkillName: string;
  setNewSkillName: (name: string) => void;
  newSkillCategory: string;
  setNewSkillCategory: (cat: string) => void;
  newSkillPrice: number;
  setNewSkillPrice: (price: number) => void;
  newSkillDuration: string;
  setNewSkillDuration: (dur: string) => void;
  newSkillDescription: string;
  setNewSkillDescription: (desc: string) => void;
  newSkillInclusions: string;
  setNewSkillInclusions: (inc: string) => void;
  newSkillIsActive: boolean;
  setNewSkillIsActive: (active: boolean) => void;
  isUpdating: boolean;
  handleCreateSkill: (e: React.FormEvent) => void;

  isOtpModalOpen: boolean;
  setIsOtpModalOpen: (open: boolean) => void;
  selectedBookingForComplete: any;
  enteredOtp: string;
  setEnteredOtp: (otp: string) => void;
  otpError: string | null;
  setOtpError: (err: string | null) => void;
  handleVerifyOtpAndComplete: (e?: React.FormEvent) => Promise<void> | void;

  isEligibilityModalOpen: boolean;
  setIsEligibilityModalOpen: (open: boolean) => void;
  eligibilityReasons: string[];
  setActiveTab: (tab: any) => void;

  isProviderProfileModalOpen: boolean;
  setIsProviderProfileModalOpen: (open: boolean) => void;
}

export const ProviderDashboardModals: React.FC<ProviderDashboardModalsProps> = ({
  isDark,
  language,

  isAddSkillModalOpen,
  setIsAddSkillModalOpen,
  newSkillName,
  setNewSkillName,
  newSkillCategory,
  setNewSkillCategory,
  newSkillPrice,
  setNewSkillPrice,
  newSkillDuration,
  setNewSkillDuration,
  newSkillDescription,
  setNewSkillDescription,
  newSkillInclusions,
  setNewSkillInclusions,
  newSkillIsActive,
  setNewSkillIsActive,
  isUpdating,
  handleCreateSkill,

  isOtpModalOpen,
  setIsOtpModalOpen,
  selectedBookingForComplete,
  enteredOtp,
  setEnteredOtp,
  otpError,
  setOtpError,
  handleVerifyOtpAndComplete,

  isEligibilityModalOpen,
  setIsEligibilityModalOpen,
  eligibilityReasons,
  setActiveTab,

  isProviderProfileModalOpen,
  setIsProviderProfileModalOpen,
}) => {
  return (
    <>
      <ProviderAddSkillModal
        isDark={isDark}
        language={language}
        isOpen={isAddSkillModalOpen}
        onClose={() => setIsAddSkillModalOpen(false)}
        newSkillName={newSkillName}
        setNewSkillName={setNewSkillName}
        newSkillCategory={newSkillCategory}
        setNewSkillCategory={setNewSkillCategory}
        newSkillPrice={newSkillPrice}
        setNewSkillPrice={setNewSkillPrice}
        newSkillDuration={newSkillDuration}
        setNewSkillDuration={setNewSkillDuration}
        newSkillDescription={newSkillDescription}
        setNewSkillDescription={setNewSkillDescription}
        newSkillInclusions={newSkillInclusions}
        setNewSkillInclusions={setNewSkillInclusions}
        newSkillIsActive={newSkillIsActive}
        setNewSkillIsActive={setNewSkillIsActive}
        isUpdating={isUpdating}
        handleCreateSkill={handleCreateSkill}
      />

      <ProviderCompleteJobOtpModal
        isDark={isDark}
        isOpen={isOtpModalOpen}
        onClose={() => setIsOtpModalOpen(false)}
        booking={selectedBookingForComplete}
        enteredOtp={enteredOtp}
        setEnteredOtp={setEnteredOtp}
        otpError={otpError}
        setOtpError={setOtpError}
        isUpdating={isUpdating}
        handleVerifyOtpAndComplete={handleVerifyOtpAndComplete}
      />

      <ProviderEligibilityModal
        isDark={isDark}
        language={language}
        isOpen={isEligibilityModalOpen}
        onClose={() => setIsEligibilityModalOpen(false)}
        eligibilityReasons={eligibilityReasons}
        onNavigateToTab={(tab) => {
          setIsEligibilityModalOpen(false);
          setActiveTab(tab);
        }}
      />

      <UserProfileModal
        isOpen={isProviderProfileModalOpen}
        onClose={() => setIsProviderProfileModalOpen(false)}
      />
    </>
  );
};

export default ProviderDashboardModals;
