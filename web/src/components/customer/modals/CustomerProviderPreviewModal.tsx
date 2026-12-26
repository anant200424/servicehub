import React from 'react';
import {
  Star,
  ShieldCheck,
  MapPin,
  Clock,
  Home,
  CreditCard,
  Shield,
  ArrowRight,
} from 'lucide-react';
import { Modal } from '../../common/Modal.js';

export interface CustomerProviderPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: string;
  theme: string;
  selectedProviderPreview: any;
  checkoutServiceId: string | null;
  servicesList: any[];
  onBookWithProvider: (providerId: string) => void;
}

export const CustomerProviderPreviewModal: React.FC<CustomerProviderPreviewModalProps> = ({
  isOpen,
  onClose,
  language,
  theme,
  selectedProviderPreview,
  checkoutServiceId,
  servicesList,
  onBookWithProvider,
}) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={language === 'hi' ? 'सर्विस पार्टनर प्रोफाइल व शोकेस' : 'Specialist & Storefront Profile'}
      maxWidth="640px"
    >
      {selectedProviderPreview && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18, padding: '4px 0' }}>
          <div style={{ position: 'relative', height: 160, borderRadius: 14, overflow: 'hidden' }}>
            <img
              src={selectedProviderPreview.coverImage || 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_800/v1798301810/servicehub/catalog/photo-1585747860715-2ba37e788b70.jpg'}
              alt={selectedProviderPreview.businessName}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
            <div style={{ position: 'absolute', top: 12, left: 12, background: 'rgba(15,23,42,0.85)', padding: '4px 10px', borderRadius: 8, color: '#FFFFFF', fontSize: '0.75rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: 6 }}>
              <Star size={13} fill="#D97706" color="#D97706" />
              <span>★ {selectedProviderPreview.rating?.toFixed(1) || '4.9'} ({selectedProviderPreview.reviewCount || 48} reviews)</span>
            </div>
            <div style={{ position: 'absolute', bottom: 12, right: 12, background: '#10B981', color: '#FFFFFF', padding: '4px 10px', borderRadius: 8, fontSize: '0.75rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: 4 }}>
              <ShieldCheck size={14} />
              <span>KYC Audited</span>
            </div>
          </div>

          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: theme === 'dark' ? '#F8FAFC' : '#1E293B', margin: 0 }}>
                {selectedProviderPreview.businessName}
              </h3>
            </div>
            <p style={{ margin: '0 0 8px 0', fontSize: '0.84rem', color: theme === 'dark' ? '#94A3B8' : '#64748B' }}>
              Lead Specialist: <strong>{selectedProviderPreview.userId?.firstName} {selectedProviderPreview.userId?.lastName}</strong> ({selectedProviderPreview.experienceYears || 4}+ years certified experience)
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: '0.78rem', color: '#94A3B8', flexWrap: 'wrap' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <MapPin size={13} color="#E11D48" /> {selectedProviderPreview.city || 'Bengaluru'} (within {selectedProviderPreview.serviceAreaRadiusKm || 20} km)
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <Clock size={13} color="#3B82F6" /> Mon - Sun (09:00 AM - 08:30 PM)
              </span>
            </div>
          </div>

          <div style={{ padding: '12px 14px', borderRadius: 12, backgroundColor: theme === 'dark' ? '#0F172A' : '#F8FAFC', border: theme === 'dark' ? '1px solid #1E293B' : '1px solid #EEF2F6' }}>
            <div style={{ fontSize: '0.78rem', fontWeight: 800, color: theme === 'dark' ? '#F1F5F9' : '#1E293B', marginBottom: 4 }}>
              {language === 'hi' ? 'विशेषज्ञ का परिचय व कार्य अनुभव' : 'Professional Profile & Bio'}
            </div>
            <p style={{ fontSize: '0.8125rem', color: theme === 'dark' ? '#94A3B8' : '#64748B', margin: 0, lineHeight: 1.45 }}>
              {selectedProviderPreview.bio || 'Verified high-precision specialist certified by ServiceHub Technical Quality Board. Dedicated to punctuality, sanitized operations, and guaranteed satisfaction.'}
            </p>
          </div>

          <div>
            <div style={{ fontSize: '0.78rem', fontWeight: 800, color: theme === 'dark' ? '#F1F5F9' : '#1E293B', marginBottom: 8 }}>
              {language === 'hi' ? 'उपलब्ध सुविधाएं व सुरक्षा मानक' : 'Storefront Amenities & Service Standards'}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 10px', borderRadius: 8, background: theme === 'dark' ? '#0F172A' : '#F1F5F9', fontSize: '0.78rem', color: theme === 'dark' ? '#CBD5E1' : '#475569' }}>
                <ShieldCheck size={14} color="#10B981" />
                <span>UV-C Sanitized Tools Kit</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 10px', borderRadius: 8, background: theme === 'dark' ? '#0F172A' : '#F1F5F9', fontSize: '0.78rem', color: theme === 'dark' ? '#CBD5E1' : '#475569' }}>
                <Home size={14} color="#3B82F6" />
                <span>Full Doorstep Appointment Visit</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 10px', borderRadius: 8, background: theme === 'dark' ? '#0F172A' : '#F1F5F9', fontSize: '0.78rem', color: theme === 'dark' ? '#CBD5E1' : '#475569' }}>
                <CreditCard size={14} color="#8B5CF6" />
                <span>Transparent Digital Invoicing</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 10px', borderRadius: 8, background: theme === 'dark' ? '#0F172A' : '#F1F5F9', fontSize: '0.78rem', color: theme === 'dark' ? '#CBD5E1' : '#475569' }}>
                <Shield size={14} color="#E11D48" />
                <span>ServiceHub ₹10,000 Damage Insurance</span>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 12, justifyContent: 'space-between', alignItems: 'center', marginTop: 10, paddingTop: 14, borderTop: theme === 'dark' ? '1px solid #1E293B' : '1px solid #EEF2F6' }}>
            <div>
              <span style={{ fontSize: '0.7rem', color: '#94A3B8', textTransform: 'uppercase' }}>Service Rate</span>
              <div style={{ fontSize: '1.35rem', fontWeight: 800, color: '#E11D48' }}>
                ₹{checkoutServiceId ? servicesList.find((s) => (s.id || s._id) === checkoutServiceId)?.price || 499 : 499}
              </div>
            </div>

            <div style={{ display: 'flex', gap: 10 }}>
              <button
                type="button"
                onClick={onClose}
                style={{
                  padding: '10px 16px',
                  borderRadius: 10,
                  border: theme === 'dark' ? '1px solid #334155' : '1px solid #CBD5E1',
                  background: 'transparent',
                  color: theme === 'dark' ? '#F1F5F9' : '#64748B',
                  fontWeight: 700,
                  fontSize: '0.8125rem',
                  cursor: 'pointer',
                }}
              >
                {language === 'hi' ? 'बंद करें' : 'Close'}
              </button>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onBookWithProvider(selectedProviderPreview.id || selectedProviderPreview._id);
                }}
                style={{
                  padding: '10px 20px',
                  borderRadius: 10,
                  border: 'none',
                  backgroundColor: '#E11D48',
                  color: '#FFFFFF',
                  fontWeight: 800,
                  fontSize: '0.84rem',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  boxShadow: '0 4px 12px rgba(225,29,72,0.3)',
                }}
              >
                <span>{language === 'hi' ? 'इस विशेषज्ञ से बुक करें' : 'Book with this Specialist'}</span>
                <ArrowRight size={15} />
              </button>
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
};

export default CustomerProviderPreviewModal;
