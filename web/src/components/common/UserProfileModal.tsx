import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext.js';
import { useToast } from './ToastContext.js';
import { apiRequest } from '../../services/apiClient.js';
import { compressImageFile } from '../../utils/imageCompressor.js';
import { ProfileCoverSection } from './profile/ProfileCoverSection.js';
import { ProfileAvatarSection } from './profile/ProfileAvatarSection.js';
import { ProfileFormFields } from './profile/ProfileFormFields.js';

export interface UserProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  isDark?: boolean;
  customTitle?: string;
  providerExtraData?: {
    businessName?: string;
    experienceYears?: number;
    rating?: number;
    city?: string;
  };
}

export const UserProfileModal: React.FC<UserProfileModalProps> = ({
  isOpen,
  onClose,
  isDark = false,
  customTitle,
  providerExtraData,
}) => {
  const { user, refreshProfile } = useAuth();
  const { showToast } = useToast();

  const [firstName, setFirstName] = useState(user?.firstName || '');
  const [lastName, setLastName] = useState(user?.lastName || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl || '');
  const [coverImageUrl, setCoverImageUrl] = useState(
    user?.coverImageUrl || 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_800/v1798301814/servicehub/catalog/photo-1618005182384-a83a8bd57fbe.jpg'
  );

  const [isSaving, setIsSaving] = useState(false);
  const [activeCoverTab, setActiveCoverTab] = useState<'upload' | 'url' | 'presets'>('upload');
  const [activeAvatarTab, setActiveAvatarTab] = useState<'upload' | 'url' | 'presets'>('upload');
  const [showCoverPicker, setShowCoverPicker] = useState(false);
  const [showAvatarPicker, setShowAvatarPicker] = useState(false);
  const [customCoverUrl, setCustomCoverUrl] = useState('');
  const [customAvatarUrl, setCustomAvatarUrl] = useState('');

  const avatarInputRef = useRef<HTMLInputElement | null>(null);
  const coverInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (user) {
      setFirstName(user.firstName || '');
      setLastName(user.lastName || '');
      setPhone(user.phone || '');
      setBio(user.bio || '');
      setAvatarUrl(user.avatarUrl || '');
      if (user.coverImageUrl) {
        setCoverImageUrl(user.coverImageUrl);
      }
    }
  }, [user, isOpen]);

  if (!isOpen) return null;

  // Handle local file upload with canvas compression
  const handleAvatarFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 8 * 1024 * 1024) {
      showToast('Image file too large. Please select a file under 8MB.', 'error');
      return;
    }

    try {
      showToast('Optimizing avatar for ultra-fast load...', 'info');
      const compressedBase64 = await compressImageFile(file, {
        maxWidth: 160,
        maxHeight: 160,
        quality: 0.82,
        mimeType: 'image/webp',
      });
      setAvatarUrl(compressedBase64);
      setShowAvatarPicker(false);
      showToast('Avatar photo ready to save!', 'success');
    } catch (err: any) {
      showToast(err.message || 'Failed to process image file', 'error');
    }
  };

  const handleCoverFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      showToast('Banner file too large. Please select a file under 10MB.', 'error');
      return;
    }

    try {
      showToast('Compressing cover banner for high performance...', 'info');
      const compressedBase64 = await compressImageFile(file, {
        maxWidth: 800,
        maxHeight: 260,
        quality: 0.75,
        mimeType: 'image/webp',
      });
      setCoverImageUrl(compressedBase64);
      setShowCoverPicker(false);
      showToast('Cover banner ready to save!', 'success');
    } catch (err: any) {
      showToast(err.message || 'Failed to process banner file', 'error');
    }
  };

  const handleApplyCustomAvatarUrl = () => {
    if (!customAvatarUrl.trim()) return;
    setAvatarUrl(customAvatarUrl.trim());
    setCustomAvatarUrl('');
    setShowAvatarPicker(false);
    showToast('Cloudinary/remote avatar applied!', 'success');
  };

  const handleApplyCustomCoverUrl = () => {
    if (!customCoverUrl.trim()) return;
    setCoverImageUrl(customCoverUrl.trim());
    setCustomCoverUrl('');
    setShowCoverPicker(false);
    showToast('Cloudinary/remote cover banner applied!', 'success');
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName.trim()) {
      showToast('First name is required', 'error');
      return;
    }

    try {
      setIsSaving(true);
      const res = await apiRequest('/users/profile', {
        method: 'PUT',
        body: JSON.stringify({
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          phone: phone.trim(),
          avatarUrl,
          coverImageUrl,
          bio: bio.trim(),
        }),
      });

      if (res.success) {
        showToast('✓ Enterprise Profile saved successfully!', 'success');
        await refreshProfile();
        setTimeout(() => onClose(), 350);
      } else {
        showToast(res.error?.message || 'Failed to update profile', 'error');
      }
    } catch (err: any) {
      showToast(err.message || 'Error updating profile', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const modalBg = isDark ? '#0B1120' : '#FFFFFF';
  const cardBg = isDark ? '#0F172A' : '#F8FAFC';
  const inputBg = isDark ? '#1E293B' : '#FFFFFF';
  const borderCol = isDark ? '#1E293B' : '#E2E8F0';
  const textPrimary = isDark ? '#F8FAFC' : '#0F172A';
  const textMuted = isDark ? '#94A3B8' : '#64748B';

  const roleTitle =
    user?.role === 'SUPER_ADMIN'
      ? 'Platform Super Administrator'
      : user?.role === 'ADMIN'
      ? 'Executive Platform Admin'
      : user?.role === 'PROVIDER'
      ? 'Verified Service Specialist'
      : 'ServiceHub Enterprise Client';

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.72)',
        backdropFilter: 'blur(6px)',
        zIndex: 10000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: '100%',
          maxWidth: 680,
          maxHeight: '92vh',
          backgroundColor: modalBg,
          borderRadius: 24,
          border: `1px solid ${borderCol}`,
          boxShadow: isDark
            ? '0 25px 50px -12px rgba(0, 0, 0, 0.85)'
            : '0 25px 50px -12px rgba(15, 23, 42, 0.25)',
          overflowY: 'auto',
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <ProfileCoverSection
          coverImageUrl={coverImageUrl}
          setCoverImageUrl={setCoverImageUrl}
          isDark={isDark}
          onClose={onClose}
          showCoverPicker={showCoverPicker}
          setShowCoverPicker={setShowCoverPicker}
          activeCoverTab={activeCoverTab}
          setActiveCoverTab={setActiveCoverTab}
          customCoverUrl={customCoverUrl}
          setCustomCoverUrl={setCustomCoverUrl}
          handleApplyCustomCoverUrl={handleApplyCustomCoverUrl}
          coverInputRef={coverInputRef}
          handleCoverFileUpload={handleCoverFileUpload}
          avatarInputRef={avatarInputRef}
          handleAvatarFileUpload={handleAvatarFileUpload}
          showToast={showToast}
          cardBg={cardBg}
          borderCol={borderCol}
          inputBg={inputBg}
          textPrimary={textPrimary}
          textMuted={textMuted}
        />

        {/* Profile Content Body */}
        <div style={{ padding: '0 24px 24px 24px', marginTop: -42, position: 'relative' }}>
          <ProfileAvatarSection
            user={user}
            firstName={firstName}
            avatarUrl={avatarUrl}
            setAvatarUrl={setAvatarUrl}
            isDark={isDark}
            showAvatarPicker={showAvatarPicker}
            setShowAvatarPicker={setShowAvatarPicker}
            activeAvatarTab={activeAvatarTab}
            setActiveAvatarTab={setActiveAvatarTab}
            customAvatarUrl={customAvatarUrl}
            setCustomAvatarUrl={setCustomAvatarUrl}
            handleApplyCustomAvatarUrl={handleApplyCustomAvatarUrl}
            avatarInputRef={avatarInputRef}
            showToast={showToast}
            cardBg={cardBg}
            borderCol={borderCol}
            inputBg={inputBg}
            textPrimary={textPrimary}
            textMuted={textMuted}
          />

          <ProfileFormFields
            customTitle={customTitle}
            roleTitle={roleTitle}
            providerExtraData={providerExtraData}
            firstName={firstName}
            setFirstName={setFirstName}
            lastName={lastName}
            setLastName={setLastName}
            email={user?.email || ''}
            phone={phone}
            setPhone={setPhone}
            bio={bio}
            setBio={setBio}
            isSaving={isSaving}
            onClose={onClose}
            handleSaveProfile={handleSaveProfile}
            isDark={isDark}
            cardBg={cardBg}
            borderCol={borderCol}
            inputBg={inputBg}
            textPrimary={textPrimary}
            textMuted={textMuted}
          />
        </div>
      </div>
    </div>
  );
};
