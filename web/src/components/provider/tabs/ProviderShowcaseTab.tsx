import React from 'react';
import {
  Store,
  Save,
  Building,
  Camera,
  Trash2,
  Plus,
  Sparkles,
  ShieldCheck,
  Star,
  MapPin,
  Clock,
  CheckCircle,
  X,
} from 'lucide-react';
import { Button } from '../../common/Button.js';

export interface ProviderShowcaseTabProps {
  isDark: boolean;
  language: string;
  shopData: any;
  setShopData: React.Dispatch<React.SetStateAction<any>>;
  newGalleryInput: string;
  setNewGalleryInput: (val: string) => void;
  handleSaveShopData: () => Promise<void> | void;
  handleRemoveGalleryImage: (idx: number) => void;
  handleAddGalleryImage: (url?: string) => void;
  handleToggleAmenity: (amenity: string) => void;
  isUpdating: boolean;
  averageRating: number | string;
  reviews: any[];
}

export const ProviderShowcaseTab: React.FC<ProviderShowcaseTabProps> = ({
  isDark,
  language,
  shopData,
  setShopData,
  newGalleryInput,
  setNewGalleryInput,
  handleSaveShopData,
  handleRemoveGalleryImage,
  handleAddGalleryImage,
  handleToggleAmenity,
  isUpdating,
  averageRating,
  reviews,
}) => {
  const cardBg = isDark ? '#0F172A' : '#FFFFFF';
  const subtleBg = isDark ? '#060B13' : '#F8FAFC';
  const inputBg = isDark ? '#1E293B' : '#F8FAFC';
  const borderColor = isDark ? '#1E293B' : '#E2E8F0';
  const textPrimary = isDark ? '#F1F5F9' : '#0F172A';
  const textSecondary = isDark ? '#94A3B8' : '#64748B';

  return (
          
            <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
              {/* Header Title Card */}
              <div
                style={{
                  backgroundColor: cardBg,
                  borderRadius: 16,
                  padding: '20px 24px',
                  border: `1px solid ${borderColor}`,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 16,
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div
                      style={{
                        width: 38,
                        height: 38,
                        borderRadius: 10,
                        backgroundColor: isDark ? 'rgba(139, 92, 246, 0.2)' : '#F5F3FF',
                        color: '#8B5CF6',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Store size={22} />
                    </div>
                    <h3 style={{ fontSize: '1.2rem', fontWeight: 800, margin: 0, color: textPrimary }}>
                      {language === 'hi' ? 'दुकान व स्टूडियो शोकेस प्रोफ़ाइल' : 'Shop & Studio Showcase Portfolio'}
                    </h3>
                  </div>
                  <p style={{ fontSize: '0.8125rem', color: textSecondary, margin: '4px 0 0 0' }}>
                    {language === 'hi'
                      ? 'अपने सैलून, वर्कशॉप या स्टूडियो की तस्वीरें, पता, शुरूआती दरें व सुविधाएं सेट करें ताकि ग्राहक विश्वास के साथ बुक करें।'
                      : 'Showcase your physical workshop, salon chairs, hygiene equipment, address & amenities to win client trust.'}
                  </p>
                </div>

                <div style={{ display: 'flex', gap: 10 }}>
                  <Button
                    type="button"
                    variant="primary"
                    onClick={handleSaveShopData}
                    iconLeft={<Save size={15} />}
                  >
                    {language === 'hi' ? 'शोकेस सहेजें' : 'Save Showcase Profile'}
                  </Button>
                </div>
              </div>

              {/* Two Column Layout: Editor (Left) & Live Client View (Right) */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: 24, alignItems: 'start' }}>
                {/* LEFT COLUMN: The Storefront Editor */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                  {/* Card 1: Identity & Location */}
                  <div
                    style={{
                      backgroundColor: cardBg,
                      borderRadius: 18,
                      border: `1px solid ${borderColor}`,
                      padding: 24,
                    }}
                  >
                    <h4 style={{ fontSize: '0.95rem', fontWeight: 800, color: textPrimary, margin: '0 0 16px 0', display: 'flex', alignItems: 'center', gap: 8 }}>
                      <Building size={16} color="#8B5CF6" />
                      <span>{language === 'hi' ? 'व्यापार / दुकान का विवरण' : 'Business & Storefront Details'}</span>
                    </h4>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: textSecondary, marginBottom: 5 }}>
                          {language === 'hi' ? 'दुकान / स्टूडियो का नाम *' : 'Shop / Studio Trade Name *'}
                        </label>
                        <input
                          type="text"
                          value={shopData.businessName}
                          onChange={(e) => setShopData({ ...shopData, businessName: e.target.value })}
                          style={{
                            width: '100%',
                            padding: '10px 14px',
                            borderRadius: 10,
                            border: `1px solid ${borderColor}`,
                            backgroundColor: inputBg,
                            color: textPrimary,
                            fontSize: '0.875rem',
                            fontWeight: 600,
                            boxSizing: 'border-box',
                            outline: 'none',
                          }}
                        />
                      </div>

                      <div>
                        <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: textSecondary, marginBottom: 5 }}>
                          {language === 'hi' ? 'टैगलाइन / मुख्य विशेषता' : 'Tagline / Key Specialties'}
                        </label>
                        <input
                          type="text"
                          value={shopData.tagline}
                          onChange={(e) => setShopData({ ...shopData, tagline: e.target.value })}
                          style={{
                            width: '100%',
                            padding: '10px 14px',
                            borderRadius: 10,
                            border: `1px solid ${borderColor}`,
                            backgroundColor: inputBg,
                            color: textPrimary,
                            fontSize: '0.84rem',
                            boxSizing: 'border-box',
                            outline: 'none',
                          }}
                        />
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                        <div>
                          <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: textSecondary, marginBottom: 5 }}>
                            {language === 'hi' ? 'शुरुआती न्यूनतम दर (₹)' : 'Starting Minimum Rate (₹)'}
                          </label>
                          <input
                            type="number"
                            min={99}
                            step={50}
                            value={shopData.startingPrice}
                            onChange={(e) => setShopData({ ...shopData, startingPrice: Number(e.target.value) })}
                            style={{
                              width: '100%',
                              padding: '10px 14px',
                              borderRadius: 10,
                              border: `1px solid ${borderColor}`,
                              backgroundColor: inputBg,
                              color: '#E11D48',
                              fontWeight: 800,
                              fontSize: '0.95rem',
                              boxSizing: 'border-box',
                              outline: 'none',
                            }}
                          />
                        </div>

                        <div>
                          <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: textSecondary, marginBottom: 5 }}>
                            {language === 'hi' ? 'सेवा का प्रकार' : 'Service Fulfillment Mode'}
                          </label>
                          <select
                            value={shopData.serviceMode}
                            onChange={(e) => setShopData({ ...shopData, serviceMode: e.target.value as 'HYBRID' | 'STUDIO' | 'DOORSTEP' })}
                            style={{
                              width: '100%',
                              padding: '10px 12px',
                              borderRadius: 10,
                              border: `1px solid ${borderColor}`,
                              backgroundColor: inputBg,
                              color: textPrimary,
                              fontSize: '0.8125rem',
                              fontWeight: 600,
                              boxSizing: 'border-box',
                              outline: 'none',
                            }}
                          >
                            <option value="HYBRID">{language === 'hi' ? 'दुकान व घर दोनों (Both)' : 'Both Studio & Doorstep (Hybrid)'}</option>
                            <option value="STUDIO">{language === 'hi' ? 'केवल दुकान / स्टूडियो पर' : 'Studio / Shop Visit Only'}</option>
                            <option value="DOORSTEP">{language === 'hi' ? 'केवल ग्राहक के घर पर' : 'Doorstep Home Visit Only'}</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: textSecondary, marginBottom: 5 }}>
                          {language === 'hi' ? 'दुकान / कार्यशाला का पता *' : 'Shop Physical Address & Landmark *'}
                        </label>
                        <input
                          type="text"
                          value={shopData.address}
                          onChange={(e) => setShopData({ ...shopData, address: e.target.value })}
                          style={{
                            width: '100%',
                            padding: '10px 14px',
                            borderRadius: 10,
                            border: `1px solid ${borderColor}`,
                            backgroundColor: inputBg,
                            color: textPrimary,
                            fontSize: '0.84rem',
                            boxSizing: 'border-box',
                            outline: 'none',
                          }}
                        />
                      </div>

                      <div>
                        <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: textSecondary, marginBottom: 5 }}>
                          {language === 'hi' ? 'कार्य समय व उपलब्धता' : 'Operating Schedule & Hours'}
                        </label>
                        <input
                          type="text"
                          value={shopData.operatingHours}
                          onChange={(e) => setShopData({ ...shopData, operatingHours: e.target.value })}
                          style={{
                            width: '100%',
                            padding: '10px 14px',
                            borderRadius: 10,
                            border: `1px solid ${borderColor}`,
                            backgroundColor: inputBg,
                            color: textPrimary,
                            fontSize: '0.84rem',
                            boxSizing: 'border-box',
                            outline: 'none',
                          }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Card 2: Photo Gallery & Portfolio */}
                  <div
                    style={{
                      backgroundColor: cardBg,
                      borderRadius: 18,
                      border: `1px solid ${borderColor}`,
                      padding: 24,
                    }}
                  >
                    <h4 style={{ fontSize: '0.95rem', fontWeight: 800, color: textPrimary, margin: '0 0 8px 0', display: 'flex', alignItems: 'center', gap: 8 }}>
                      <Camera size={16} color="#06B6D4" />
                      <span>{language === 'hi' ? 'फोटो गैलरी एवं दुकान की तस्वीरें' : 'Shop Photo Gallery & Facade'}</span>
                    </h4>
                    <p style={{ fontSize: '0.78rem', color: textSecondary, margin: '0 0 16px 0' }}>
                      {language === 'hi' ? 'ग्राहक तस्वीरें देखकर सेवा की स्वच्छता और आधुनिक उपकरणों का विश्वास करते हैं।' : 'High quality interior, station & tool photos dramatically boost booking conversions.'}
                    </p>

                    {/* Cover Photo Field */}
                    <div style={{ marginBottom: 18 }}>
                      <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: textSecondary, marginBottom: 6 }}>
                        {language === 'hi' ? 'मुख्य कवर फोटो URL (Cover Photo)' : 'Main Cover Photo URL'}
                      </label>
                      <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                        <input
                          type="text"
                          value={shopData.coverImage}
                          onChange={(e) => setShopData({ ...shopData, coverImage: e.target.value })}
                          placeholder="https://..."
                          style={{
                            flex: 1,
                            padding: '9px 12px',
                            borderRadius: 10,
                            border: `1px solid ${borderColor}`,
                            backgroundColor: inputBg,
                            color: textPrimary,
                            fontSize: '0.8125rem',
                            outline: 'none',
                          }}
                        />
                        {shopData.coverImage && (
                          <button
                            type="button"
                            onClick={() => setShopData({ ...shopData, coverImage: '' })}
                            title="Delete Cover Photo"
                            style={{
                              padding: '8px 12px',
                              borderRadius: 10,
                              backgroundColor: '#EF4444',
                              color: '#FFFFFF',
                              border: 'none',
                              fontSize: '0.75rem',
                              fontWeight: 700,
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              gap: 5,
                              boxShadow: '0 2px 6px rgba(239, 68, 68, 0.3)',
                              flexShrink: 0,
                            }}
                          >
                            <Trash2 size={13} />
                            <span>Delete Cover</span>
                          </button>
                        )}
                        <div
                          style={{
                            width: 44,
                            height: 44,
                            borderRadius: 8,
                            overflow: 'hidden',
                            border: `1px solid ${borderColor}`,
                            flexShrink: 0,
                          }}
                        >
                          <img
                            src={shopData.coverImage}
                            alt="Cover preview"
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                            onError={(e: any) => { e.target.src = 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_800/v1798301772/servicehub/catalog/photo-1503951914875-452162b0f3f1.jpg'; }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Gallery Photos Thumbnails Grid */}
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                        <label style={{ fontSize: '0.78rem', fontWeight: 700, color: textSecondary }}>
                          {language === 'hi' ? `गैलरी फोटो (${shopData.galleryImages.length})` : `Gallery Photos (${shopData.galleryImages.length})`}
                        </label>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(90px, 1fr))', gap: 10, marginBottom: 14 }}>
                        {shopData.galleryImages.map((imgUrl: string, idx: number) => (
                          <div
                            key={idx}
                            style={{
                              position: 'relative',
                              height: 75,
                              borderRadius: 10,
                              overflow: 'hidden',
                              border: `1px solid ${borderColor}`,
                            }}
                          >
                            <img
                              src={imgUrl}
                              alt={`Gallery photo ${idx + 1}`}
                              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                              onError={(e: any) => { e.target.src = 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_800/v1798301810/servicehub/catalog/photo-1585747860715-2ba37e788b70.jpg'; }}
                            />
                            <button
                              type="button"
                              onClick={() => handleRemoveGalleryImage(idx)}
                              title="Delete Photo"
                              style={{
                                position: 'absolute',
                                top: 4,
                                right: 4,
                                width: 22,
                                height: 22,
                                borderRadius: '50%',
                                backgroundColor: 'rgba(0,0,0,0.65)',
                                color: '#FFFFFF',
                                border: 'none',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                cursor: 'pointer',
                              }}
                            >
                              <X size={12} />
                            </button>
                          </div>
                        ))}
                      </div>

                      {/* Add Custom Image URL Form */}
                      <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
                        <input
                          type="text"
                          placeholder={language === 'hi' ? 'फोटो का URL पेस्ट करें...' : 'Paste image URL to add...'}
                          value={newGalleryInput}
                          onChange={(e) => setNewGalleryInput(e.target.value)}
                          style={{
                            flex: 1,
                            padding: '8px 12px',
                            borderRadius: 10,
                            border: `1px solid ${borderColor}`,
                            backgroundColor: inputBg,
                            color: textPrimary,
                            fontSize: '0.8125rem',
                            outline: 'none',
                          }}
                        />
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          onClick={() => handleAddGalleryImage()}
                        >
                          <Plus size={14} />
                          <span>{language === 'hi' ? 'जोड़ें' : 'Add'}</span>
                        </Button>
                      </div>

                      {/* 1-Click Instant Presets */}
                      <div style={{ padding: '10px 12px', borderRadius: 10, backgroundColor: subtleBg, border: `1px solid ${borderColor}` }}>
                        <div style={{ fontSize: '0.7rem', fontWeight: 700, color: textSecondary, marginBottom: 6, textTransform: 'uppercase' }}>
                          {language === 'hi' ? '1-क्लिक स्टूडियो सैंपल तस्वीरें:' : '1-Click Sample Studio Presets:'}
                        </div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                          {[
                            { label: 'Salon Chairs', url: 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_800/v1798301772/servicehub/catalog/photo-1503951914875-452162b0f3f1.jpg' },
                            { label: 'Sterilized Tools', url: 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_800/v1798301810/servicehub/catalog/photo-1585747860715-2ba37e788b70.jpg' },
                            { label: 'Facial Suite', url: 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_800/v1798301793/servicehub/catalog/photo-1560066984-138dadb4c035.jpg' },
                            { label: 'Reception Lounge', url: 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_800/v1798301816/servicehub/catalog/photo-1621605815971-fbc98d665033.jpg' },
                          ].map((preset, pIdx) => (
                            <button
                              key={pIdx}
                              type="button"
                              onClick={() => handleAddGalleryImage(preset.url)}
                              style={{
                                fontSize: '0.72rem',
                                fontWeight: 600,
                                padding: '3px 8px',
                                borderRadius: 6,
                                border: `1px solid ${borderColor}`,
                                backgroundColor: cardBg,
                                color: textPrimary,
                                cursor: 'pointer',
                              }}
                            >
                              + {preset.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Card 3: Shop Amenities & Customer Comfort */}
                  <div
                    style={{
                      backgroundColor: cardBg,
                      borderRadius: 18,
                      border: `1px solid ${borderColor}`,
                      padding: 24,
                    }}
                  >
                    <h4 style={{ fontSize: '0.95rem', fontWeight: 800, color: textPrimary, margin: '0 0 6px 0', display: 'flex', alignItems: 'center', gap: 8 }}>
                      <Sparkles size={16} color="#F59E0B" />
                      <span>{language === 'hi' ? 'दुकान की सुविधाएं व कम्फर्ट बैज' : 'Studio Amenities & Comfort Features'}</span>
                    </h4>
                    <p style={{ fontSize: '0.78rem', color: textSecondary, margin: '0 0 16px 0' }}>
                      {language === 'hi' ? 'ग्राहकों को बताएं कि आपकी दुकान पर क्या-क्या सुविधाएं उपलब्ध हैं।' : 'Check the amenities available at your workshop or during visit.'}
                    </p>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10 }}>
                      {shopData.amenities.map((amenity: any) => (
                        <div
                          key={amenity.id}
                          onClick={() => handleToggleAmenity(amenity.id)}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            padding: '10px 14px',
                            borderRadius: 12,
                            border: amenity.enabled ? '1.5px solid #10B981' : `1px solid ${borderColor}`,
                            backgroundColor: amenity.enabled
                              ? (isDark ? 'rgba(16,185,129,0.1)' : '#F0FDF4')
                              : subtleBg,
                            cursor: 'pointer',
                            transition: 'all 0.15s ease',
                          }}
                        >
                          <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: amenity.enabled ? (isDark ? '#F1F5F9' : '#065F46') : textSecondary }}>
                            {language === 'hi' ? amenity.labelHi : amenity.label}
                          </span>
                          <span
                            style={{
                              width: 18,
                              height: 18,
                              borderRadius: 6,
                              backgroundColor: amenity.enabled ? '#10B981' : 'transparent',
                              border: amenity.enabled ? 'none' : `1.5px solid ${borderColor}`,
                              color: '#FFF',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: '0.7rem',
                            }}
                          >
                            {amenity.enabled && '✓'}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* RIGHT COLUMN: Live Customer Preview Card */}
                <div style={{ position: 'sticky', top: 90 }}>
                  <div
                    style={{
                      backgroundColor: cardBg,
                      borderRadius: 20,
                      border: `1.5px solid ${isDark ? '#334155' : '#E2E8F0'}`,
                      overflow: 'hidden',
                      boxShadow: isDark ? '0 12px 35px rgba(0,0,0,0.5)' : '0 12px 35px rgba(0,0,0,0.08)',
                    }}
                  >
                    {/* Live Preview Ribbon */}
                    <div
                      style={{
                        backgroundColor: '#8B5CF6',
                        color: '#FFFFFF',
                        padding: '6px 14px',
                        fontSize: '0.72rem',
                        fontWeight: 800,
                        letterSpacing: '0.06em',
                        textTransform: 'uppercase',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}
                    >
                      <span>{language === 'hi' ? 'ग्राहक पूर्वावलोकन (Live Client View)' : 'Live Customer Storefront Preview'}</span>
                      <span style={{ backgroundColor: 'rgba(255,255,255,0.25)', padding: '2px 6px', borderRadius: 4 }}>
                        {shopData.galleryImages.length + 1} Photos
                      </span>
                    </div>

                    {/* Preview Image Carousel Facade */}
                    <div style={{ position: 'relative', height: 210, width: '100%', overflow: 'hidden' }}>
                      <img
                        src={shopData.coverImage}
                        alt="Shop Cover"
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        onError={(e: any) => { e.target.src = 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_800/v1798301772/servicehub/catalog/photo-1503951914875-452162b0f3f1.jpg'; }}
                      />
                      <div
                        style={{
                          position: 'absolute',
                          inset: 0,
                          background: 'linear-gradient(to top, rgba(0,0,0,0.7) 0%, transparent 60%)',
                        }}
                      />
                      <div style={{ position: 'absolute', bottom: 12, left: 16, right: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                        <div>
                          <span
                            style={{
                              backgroundColor: '#10B981',
                              color: '#FFFFFF',
                              fontSize: '0.6875rem',
                              fontWeight: 800,
                              padding: '2px 8px',
                              borderRadius: 6,
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 4,
                              marginBottom: 4,
                            }}
                          >
                            <ShieldCheck size={12} />
                            <span>VERIFIED STUDIO</span>
                          </span>
                          <div style={{ color: '#FFFFFF', fontWeight: 800, fontSize: '1.1rem', textShadow: '0 1px 4px rgba(0,0,0,0.6)' }}>
                            {shopData.businessName}
                          </div>
                        </div>

                        <div
                          style={{
                            backgroundColor: 'rgba(0,0,0,0.65)',
                            color: '#FFFFFF',
                            backdropFilter: 'blur(6px)',
                            padding: '4px 8px',
                            borderRadius: 8,
                            fontSize: '0.78rem',
                            fontWeight: 700,
                            display: 'flex',
                            alignItems: 'center',
                            gap: 4,
                          }}
                        >
                          <Star size={13} color="#F59E0B" fill="#F59E0B" />
                          <span>4.9 (48)</span>
                        </div>
                      </div>
                    </div>

                    {/* Preview Details Body */}
                    <div style={{ padding: 20 }}>
                      <p style={{ fontSize: '0.8125rem', color: textSecondary, margin: '0 0 14px 0', lineHeight: 1.4 }}>
                        {shopData.tagline}
                      </p>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 16, fontSize: '0.8rem' }}>
                        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, color: textPrimary }}>
                          <MapPin size={15} color="#E11D48" style={{ flexShrink: 0, marginTop: 2 }} />
                          <span style={{ lineHeight: 1.35 }}>{shopData.address}</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: textSecondary }}>
                          <Clock size={15} color="#3B82F6" style={{ flexShrink: 0 }} />
                          <span>{shopData.operatingHours}</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#10B981', fontWeight: 700 }}>
                          <CheckCircle size={15} />
                          <span>{shopData.serviceMode === 'HYBRID' ? 'Studio Visit & Home Doorstep' : shopData.serviceMode === 'STUDIO' ? 'Studio Visit Only' : 'Home Doorstep Visit Only'}</span>
                        </div>
                      </div>

                      {/* Amenities Pills */}
                      <div style={{ marginBottom: 18 }}>
                        <div style={{ fontSize: '0.7rem', fontWeight: 700, color: textSecondary, textTransform: 'uppercase', marginBottom: 6 }}>
                          Amenities Included
                        </div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                          {shopData.amenities.filter((a: any) => a.enabled).slice(0, 5).map((a: any) => (
                            <span
                              key={a.id}
                              style={{
                                backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : '#F1F5F9',
                                color: textPrimary,
                                fontSize: '0.7rem',
                                fontWeight: 600,
                                padding: '3px 8px',
                                borderRadius: 6,
                              }}
                            >
                              ✓ {language === 'hi' ? a.labelHi : a.label}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Starting Price & Book Button Mock */}
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          paddingTop: 14,
                          borderTop: `1px solid ${borderColor}`,
                        }}
                      >
                        <div>
                          <span style={{ fontSize: '0.6875rem', color: textSecondary, textTransform: 'uppercase', fontWeight: 700, display: 'block' }}>
                            Starting From
                          </span>
                          <span style={{ fontSize: '1.35rem', fontWeight: 900, color: '#E11D48' }}>
                            ₹{shopData.startingPrice}
                          </span>
                        </div>

                        <button
                          type="button"
                          style={{
                            backgroundColor: '#E11D48',
                            color: '#FFFFFF',
                            border: 'none',
                            padding: '9px 18px',
                            borderRadius: 10,
                            fontWeight: 700,
                            fontSize: '0.84rem',
                            cursor: 'default',
                            boxShadow: '0 4px 12px rgba(225, 29, 72, 0.3)',
                          }}
                        >
                          Book Visit →
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
  );
};

export default ProviderShowcaseTab;
