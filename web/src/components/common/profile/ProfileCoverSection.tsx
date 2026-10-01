import React from 'react';
import {
  X,
  Trash2,
  Image as ImageIcon,
  UploadCloud,
} from 'lucide-react';
import { PRESET_COVERS } from '../../../utils/imageCompressor.js';

interface ProfileCoverSectionProps {
  coverImageUrl: string;
  setCoverImageUrl: (url: string) => void;
  isDark: boolean;
  onClose: () => void;
  showCoverPicker: boolean;
  setShowCoverPicker: (show: boolean) => void;
  activeCoverTab: 'upload' | 'url' | 'presets';
  setActiveCoverTab: (tab: 'upload' | 'url' | 'presets') => void;
  customCoverUrl: string;
  setCustomCoverUrl: (url: string) => void;
  handleApplyCustomCoverUrl: () => void;
  coverInputRef: React.RefObject<HTMLInputElement | null>;
  handleCoverFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  avatarInputRef: React.RefObject<HTMLInputElement | null>;
  handleAvatarFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  showToast: (msg: string, type: 'info' | 'success' | 'error') => void;
  cardBg: string;
  borderCol: string;
  inputBg: string;
  textPrimary: string;
  textMuted: string;
}

export const ProfileCoverSection: React.FC<ProfileCoverSectionProps> = ({
  coverImageUrl,
  setCoverImageUrl,
  isDark,
  onClose,
  showCoverPicker,
  setShowCoverPicker,
  activeCoverTab,
  setActiveCoverTab,
  customCoverUrl,
  setCustomCoverUrl,
  handleApplyCustomCoverUrl,
  coverInputRef,
  handleCoverFileUpload,
  avatarInputRef,
  handleAvatarFileUpload,
  showToast,
  cardBg,
  borderCol,
  inputBg,
  textPrimary,
  textMuted,
}) => {
  return (
    <>
      {/* Top Cover Banner */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: 160,
          background: coverImageUrl?.startsWith('linear-gradient')
            ? coverImageUrl
            : isDark
            ? 'linear-gradient(135deg, #1E293B 0%, #0F172A 100%)'
            : 'linear-gradient(135deg, #FFF1F2 0%, #FFE4E6 50%, #F1F5F9 100%)',
          borderTopLeftRadius: 24,
          borderTopRightRadius: 24,
          overflow: 'hidden',
        }}
      >
        {coverImageUrl && !coverImageUrl.startsWith('linear-gradient') && (
          <img
            src={coverImageUrl}
            alt="Profile Cover"
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              display: 'block',
            }}
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
          />
        )}
        {coverImageUrl && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'linear-gradient(180deg, rgba(0,0,0,0.12) 0%, rgba(0,0,0,0.5) 100%)',
              pointerEvents: 'none',
            }}
          />
        )}

        {/* Close button */}
        <button
          type="button"
          onClick={onClose}
          style={{
            position: 'absolute',
            top: 14,
            right: 14,
            width: 32,
            height: 32,
            borderRadius: '50%',
            backgroundColor: 'rgba(0,0,0,0.6)',
            color: '#FFFFFF',
            border: '1px solid rgba(255,255,255,0.2)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            zIndex: 10,
            transition: 'all 0.15s ease',
          }}
          title="Close"
        >
          <X size={16} />
        </button>

        {/* Cover Action Buttons: Change Cover & Remove Cover */}
        <div
          style={{
            position: 'absolute',
            bottom: 14,
            right: 14,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            zIndex: 10,
          }}
        >
          {coverImageUrl && (
            <button
              type="button"
              onClick={() => {
                setCoverImageUrl('');
                showToast('Cover image removed', 'info');
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 5,
                padding: '6px 12px',
                borderRadius: 20,
                backgroundColor: 'rgba(239, 68, 68, 0.88)',
                backdropFilter: 'blur(8px)',
                border: '1px solid rgba(255, 255, 255, 0.25)',
                color: '#FFFFFF',
                fontSize: '0.72rem',
                fontWeight: 700,
                cursor: 'pointer',
                boxShadow: '0 2px 8px rgba(239, 68, 68, 0.35)',
                transition: 'all 0.15s ease',
              }}
              title="Delete Cover Image"
            >
              <Trash2 size={13} />
              <span>Remove Cover</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setShowCoverPicker(!showCoverPicker)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              padding: '6px 12px',
              borderRadius: 20,
              backgroundColor: 'rgba(15, 23, 42, 0.75)',
              backdropFilter: 'blur(8px)',
              border: '1px solid rgba(255, 255, 255, 0.25)',
              color: '#FFFFFF',
              fontSize: '0.72rem',
              fontWeight: 700,
              cursor: 'pointer',
              transition: 'all 0.15s ease',
            }}
          >
            <ImageIcon size={13} />
            <span>{coverImageUrl ? 'Change Cover' : 'Add Cover'}</span>
          </button>
        </div>

        {/* Hidden inputs */}
        <input
          type="file"
          ref={coverInputRef as any}
          onChange={handleCoverFileUpload}
          accept="image/*"
          style={{ display: 'none' }}
        />
        <input
          type="file"
          ref={avatarInputRef as any}
          onChange={handleAvatarFileUpload}
          accept="image/*"
          style={{ display: 'none' }}
        />
      </div>

      {/* Cover Picker Dropdown / Popover */}
      {showCoverPicker && (
        <div
          style={{
            margin: '12px 20px 0 20px',
            padding: 16,
            borderRadius: 16,
            backgroundColor: cardBg,
            border: `1px solid ${borderCol}`,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <span style={{ fontSize: '0.8125rem', fontWeight: 800, color: textPrimary }}>
              Update Cover Banner
            </span>
            <div style={{ display: 'flex', gap: 6 }}>
              {(['upload', 'url', 'presets'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveCoverTab(tab)}
                  style={{
                    padding: '4px 10px',
                    borderRadius: 12,
                    border: 'none',
                    backgroundColor: activeCoverTab === tab ? '#E11D48' : 'transparent',
                    color: activeCoverTab === tab ? '#FFFFFF' : textMuted,
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  {tab === 'upload' ? 'Upload Image' : tab === 'url' ? 'Cloudinary / URL' : 'Presets'}
                </button>
              ))}
            </div>
          </div>

          {activeCoverTab === 'upload' && (
            <div style={{ textAlign: 'center', padding: '12px' }}>
              <p style={{ fontSize: '0.75rem', color: textMuted, margin: '0 0 10px 0' }}>
                Auto-compresses into lightweight WebP to keep your profile ultra-fast.
              </p>
              <button
                type="button"
                onClick={() => coverInputRef.current?.click()}
                style={{
                  padding: '8px 18px',
                  borderRadius: 12,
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
                <UploadCloud size={15} />
                <span>Choose Banner File</span>
              </button>
            </div>
          )}

          {activeCoverTab === 'url' && (
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                type="text"
                placeholder="Paste Cloudinary or web image URL..."
                value={customCoverUrl}
                onChange={(e) => setCustomCoverUrl(e.target.value)}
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
                onClick={handleApplyCustomCoverUrl}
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

          {activeCoverTab === 'presets' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 8 }}>
              {PRESET_COVERS.map((preset, idx) => {
                const isGrad = preset.startsWith('linear-gradient');
                const isSelected = coverImageUrl === preset;
                return (
                  <div
                    key={idx}
                    onClick={() => {
                      setCoverImageUrl(preset);
                      setShowCoverPicker(false);
                      showToast('Cover preset applied!', 'success');
                    }}
                    style={{
                      width: '100%',
                      height: 52,
                      borderRadius: 10,
                      cursor: 'pointer',
                      border: isSelected ? '2.5px solid #E11D48' : '1px solid rgba(0,0,0,0.12)',
                      overflow: 'hidden',
                      background: isGrad ? preset : '#1E293B',
                      position: 'relative',
                      boxShadow: isSelected ? '0 0 0 2px rgba(225, 29, 72, 0.35)' : '0 1px 3px rgba(0,0,0,0.1)',
                      transition: 'all 0.15s ease',
                    }}
                    title={`Preset Banner ${idx + 1}`}
                  >
                    {!isGrad && (
                      <img
                        src={preset}
                        alt=""
                        style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                      />
                    )}
                    {isSelected && (
                      <div
                        style={{
                          position: 'absolute',
                          top: 4,
                          right: 4,
                          width: 16,
                          height: 16,
                          borderRadius: '50%',
                          backgroundColor: '#E11D48',
                          color: '#FFFFFF',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '10px',
                          fontWeight: 900,
                        }}
                      >
                        ✓
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </>
  );
};
