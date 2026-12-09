import React from 'react';
import {
  Camera,
  Trash2,
  ShieldCheck,
  Sparkles,
  UploadCloud,
} from 'lucide-react';
import { PRESET_AVATARS } from '../../../utils/imageCompressor.js';

interface ProfileAvatarSectionProps {
  user: any;
  firstName: string;
  avatarUrl: string;
  setAvatarUrl: (url: string) => void;
  isDark: boolean;
  showAvatarPicker: boolean;
  setShowAvatarPicker: (show: boolean) => void;
  activeAvatarTab: 'upload' | 'url' | 'presets';
  setActiveAvatarTab: (tab: 'upload' | 'url' | 'presets') => void;
  customAvatarUrl: string;
  setCustomAvatarUrl: (url: string) => void;
  handleApplyCustomAvatarUrl: () => void;
  avatarInputRef: React.RefObject<HTMLInputElement | null>;
  showToast: (msg: string, type: 'info' | 'success' | 'error') => void;
  cardBg: string;
  borderCol: string;
  inputBg: string;
  textPrimary: string;
  textMuted: string;
}

export const ProfileAvatarSection: React.FC<ProfileAvatarSectionProps> = ({
  user,
  firstName,
  avatarUrl,
  setAvatarUrl,
  isDark,
  showAvatarPicker,
  setShowAvatarPicker,
  activeAvatarTab,
  setActiveAvatarTab,
  customAvatarUrl,
  setCustomAvatarUrl,
  handleApplyCustomAvatarUrl,
  avatarInputRef,
  showToast,
  cardBg,
  borderCol,
  inputBg,
  textPrimary,
  textMuted,
}) => {
  return (
    <>
      {/* Avatar and Identity Header */}
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16, marginBottom: 20 }}>
        {/* Avatar with Camera Overlay */}
        <div style={{ position: 'relative' }}>
          <div
            style={{
              width: 84,
              height: 84,
              borderRadius: 22,
              border: isDark ? '4px solid #0B1120' : '4px solid #FFFFFF',
              backgroundColor: '#1E293B',
              boxShadow: '0 8px 16px -2px rgba(0,0,0,0.25)',
              overflow: 'hidden',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FFFFFF',
              fontSize: '1.8rem',
              fontWeight: 800,
            }}
          >
            {avatarUrl ? (
              <img src={avatarUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              firstName?.[0]?.toUpperCase() || 'A'
            )}
          </div>

          {/* Delete / Remove Avatar Button */}
          {avatarUrl && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setAvatarUrl('');
                showToast('Profile photo removed', 'info');
              }}
              style={{
                position: 'absolute',
                top: -4,
                right: -4,
                width: 26,
                height: 26,
                borderRadius: '50%',
                backgroundColor: '#EF4444',
                color: '#FFFFFF',
                border: isDark ? '2px solid #0B1120' : '2px solid #FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                boxShadow: '0 2px 8px rgba(239, 68, 68, 0.45)',
                transition: 'all 0.15s ease',
                zIndex: 4,
              }}
              title="Delete Profile Photo"
            >
              <Trash2 size={12} />
            </button>
          )}

          {/* Camera Trigger */}
          <button
            type="button"
            onClick={() => setShowAvatarPicker(!showAvatarPicker)}
            style={{
              position: 'absolute',
              bottom: -2,
              right: -2,
              width: 28,
              height: 28,
              borderRadius: '50%',
              backgroundColor: '#E11D48',
              color: '#FFFFFF',
              border: isDark ? '2px solid #0B1120' : '2px solid #FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              boxShadow: '0 2px 6px rgba(0,0,0,0.2)',
              zIndex: 3,
            }}
            title={avatarUrl ? 'Change Profile Photo' : 'Upload Profile Photo'}
          >
            <Camera size={14} />
          </button>
        </div>

        {/* Quick Badges & Session Info */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <span
            style={{
              padding: '4px 10px',
              borderRadius: 20,
              backgroundColor: isDark ? 'rgba(225, 29, 72, 0.2)' : '#FFF1F2',
              border: '1px solid rgba(225, 29, 72, 0.3)',
              color: '#E11D48',
              fontSize: '0.72rem',
              fontWeight: 800,
              letterSpacing: '0.04em',
            }}
          >
            {user?.role || 'SUPER_ADMIN'}
          </span>

          <span
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 4,
              padding: '4px 10px',
              borderRadius: 20,
              backgroundColor: isDark ? 'rgba(16, 185, 129, 0.15)' : '#ECFDF5',
              border: '1px solid rgba(16, 185, 129, 0.3)',
              color: '#10B981',
              fontSize: '0.72rem',
              fontWeight: 700,
            }}
          >
            <ShieldCheck size={12} />
            <span>Verified Account</span>
          </span>

          <span
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 4,
              padding: '4px 10px',
              borderRadius: 20,
              backgroundColor: isDark ? 'rgba(225, 29, 72, 0.12)' : '#FFF1F2',
              border: '1px solid rgba(225, 29, 72, 0.25)',
              color: '#E11D48',
              fontSize: '0.72rem',
              fontWeight: 700,
            }}
          >
            <Sparkles size={12} />
            <span>24/7 Priority Support</span>
          </span>
        </div>
      </div>

      {/* Avatar Picker Drawer */}
      {showAvatarPicker && (
        <div
          style={{
            marginBottom: 20,
            padding: 16,
            borderRadius: 16,
            backgroundColor: cardBg,
            border: `1px solid ${borderCol}`,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <span style={{ fontSize: '0.8125rem', fontWeight: 800, color: textPrimary }}>
              Choose Profile Picture
            </span>
            <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
              {avatarUrl && (
                <button
                  type="button"
                  onClick={() => {
                    setAvatarUrl('');
                    setShowAvatarPicker(false);
                    showToast('Profile photo removed', 'info');
                  }}
                  style={{
                    padding: '4px 10px',
                    borderRadius: 12,
                    border: '1px solid #FECDD3',
                    backgroundColor: '#FFF1F2',
                    color: '#E11D48',
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 4,
                  }}
                  title="Delete profile picture"
                >
                  <Trash2 size={12} />
                  <span>Remove</span>
                </button>
              )}
              {(['upload', 'url', 'presets'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveAvatarTab(tab)}
                  style={{
                    padding: '4px 10px',
                    borderRadius: 12,
                    border: 'none',
                    backgroundColor: activeAvatarTab === tab ? '#E11D48' : 'transparent',
                    color: activeAvatarTab === tab ? '#FFFFFF' : textMuted,
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  {tab === 'upload' ? 'Upload Photo' : tab === 'url' ? 'Cloudinary / URL' : 'Presets'}
                </button>
              ))}
            </div>
          </div>

          {activeAvatarTab === 'upload' && (
            <div style={{ textAlign: 'center', padding: '10px' }}>
              <p style={{ fontSize: '0.75rem', color: textMuted, margin: '0 0 8px 0' }}>
                Auto-resized to 160×160 WebP thumbnail (compact payload).
              </p>
              <button
                type="button"
                onClick={() => avatarInputRef.current?.click()}
                style={{
                  padding: '8px 16px',
                  borderRadius: 10,
                  backgroundColor: '#E11D48',
                  color: '#FFFFFF',
                  border: 'none',
                  fontWeight: 700,
                  fontSize: '0.78rem',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <UploadCloud size={14} />
                <span>Upload Avatar File</span>
              </button>
            </div>
          )}

          {activeAvatarTab === 'url' && (
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                type="text"
                placeholder="Enter Cloudinary or image link..."
                value={customAvatarUrl}
                onChange={(e) => setCustomAvatarUrl(e.target.value)}
                style={{
                  flex: 1,
                  padding: '8px 12px',
                  borderRadius: 10,
                  border: `1px solid ${borderCol}`,
                  backgroundColor: inputBg,
                  color: textPrimary,
                  fontSize: '0.8125rem',
                  outline: 'none',
                }}
              />
              <button
                type="button"
                onClick={handleApplyCustomAvatarUrl}
                style={{
                  padding: '8px 14px',
                  borderRadius: 10,
                  backgroundColor: '#E11D48',
                  color: '#FFFFFF',
                  border: 'none',
                  fontWeight: 700,
                  fontSize: '0.78rem',
                  cursor: 'pointer',
                }}
              >
                Apply
              </button>
            </div>
          )}

          {activeAvatarTab === 'presets' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 8 }}>
              {PRESET_AVATARS.map((url, idx) => (
                <img
                  key={idx}
                  src={url}
                  alt=""
                  onClick={() => {
                    setAvatarUrl(url);
                    setShowAvatarPicker(false);
                  }}
                  style={{
                    width: '100%',
                    height: 54,
                    borderRadius: 12,
                    objectFit: 'cover',
                    cursor: 'pointer',
                    border: avatarUrl === url ? '2px solid #E11D48' : '1px solid transparent',
                  }}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </>
  );
};
