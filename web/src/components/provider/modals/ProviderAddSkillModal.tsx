import React from 'react';
import { Modal } from '../../common/Modal.js';
import { Button } from '../../common/Button.js';
import { Wrench } from 'lucide-react';

export interface ProviderAddSkillModalProps {
  isDark: boolean;
  language: string;
  isOpen: boolean;
  onClose: () => void;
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
}

export const ProviderAddSkillModal: React.FC<ProviderAddSkillModalProps> = ({
  isDark,
  language,
  isOpen,
  onClose,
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
}) => {
  const cardBg = isDark ? '#0F172A' : '#FFFFFF';
  const subtleBg = isDark ? '#060B13' : '#F8FAFC';
  const inputBg = isDark ? '#1E293B' : '#F8FAFC';
  const borderColor = isDark ? '#1E293B' : '#E2E8F0';
  const textPrimary = isDark ? '#F1F5F9' : '#0F172A';
  const textSecondary = isDark ? '#94A3B8' : '#64748B';

  const handleAddSkillSubmit = (e: React.FormEvent) => {
    handleCreateSkill(e);
  };

  return (
      <Modal
        isOpen={isOpen}
        onClose={onClose}
        title={language === 'hi' ? 'नया कौशल / सेवा जोड़ें' : 'Add Professional Skill / Service'}
        maxWidth="560px"
      >
        <form onSubmit={handleAddSkillSubmit} style={{ padding: '4px 0' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20, padding: '12px 14px', borderRadius: 12, background: isDark ? 'rgba(225, 29, 72, 0.1)' : '#FFF1F2', border: '1px solid rgba(225, 29, 72, 0.2)' }}>
            <div style={{ width: 40, height: 40, borderRadius: 10, background: '#E11D48', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#FFFFFF', flexShrink: 0 }}>
              <Wrench size={20} />
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: '0.9rem', color: isDark ? '#FFFFFF' : '#1E293B' }}>
                {language === 'hi' ? 'डिजिटल सेवा कैटलॉग विन्यास' : 'Instant Catalog Publication'}
              </div>
              <div style={{ fontSize: '0.78rem', color: isDark ? '#94A3B8' : '#64748B' }}>
                {language === 'hi' ? 'यह सेवा तुरंत आपके प्रोफ़ाइल और ग्राहक खोज परिणामों में दिखाई देगी।' : 'This skill will immediately appear in your storefront and client search discovery.'}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* Service Name */}
            <div>
              <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 700, color: textPrimary, marginBottom: 6 }}>
                {language === 'hi' ? 'सेवा का नाम *' : 'Service / Skill Title *'}
              </label>
              <input
                type="text"
                required
                placeholder={language === 'hi' ? 'उदा. रॉयल फेशियल व दाढ़ी ट्रिम' : 'e.g., Deep Tissue Massage, Inverter Wiring...'}
                value={newSkillName}
                onChange={(e) => setNewSkillName(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  borderRadius: 10,
                  border: `1px solid ${borderColor}`,
                  background: inputBg,
                  color: textPrimary,
                  fontSize: '0.875rem',
                  outline: 'none',
                  boxSizing: 'border-box',
                }}
              />
            </div>

            {/* Category & Duration Row */}
            <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 12 }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 700, color: textPrimary, marginBottom: 6 }}>
                  {language === 'hi' ? 'श्रेणी' : 'Category'}
                </label>
                <select
                  value={newSkillCategory}
                  onChange={(e) => setNewSkillCategory(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: 10,
                    border: `1px solid ${borderColor}`,
                    background: inputBg,
                    color: textPrimary,
                    fontSize: '0.875rem',
                    outline: 'none',
                    boxSizing: 'border-box',
                  }}
                >
                  <option value="Salon & Spa">Salon & Spa</option>
                  <option value="Electrician & Wiring">Electrician & Wiring</option>
                  <option value="Plumbing & Sanitary">Plumbing & Sanitary</option>
                  <option value="Appliance Repair">Appliance Repair</option>
                  <option value="Cleaning & Sanitization">Cleaning & Sanitization</option>
                  <option value="Painting & Waterproofing">Painting & Waterproofing</option>
                  <option value="Carpentry & Woodwork">Carpentry & Woodwork</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 700, color: textPrimary, marginBottom: 6 }}>
                  {language === 'hi' ? 'अनुमानित समय' : 'Estimated Time'}
                </label>
                <select
                  value={newSkillDuration}
                  onChange={(e) => setNewSkillDuration(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: 10,
                    border: `1px solid ${borderColor}`,
                    background: inputBg,
                    color: textPrimary,
                    fontSize: '0.875rem',
                    outline: 'none',
                    boxSizing: 'border-box',
                  }}
                >
                  <option value="20 mins">20 mins</option>
                  <option value="30 mins">30 mins</option>
                  <option value="45 mins">45 mins</option>
                  <option value="60 mins">60 mins (1 hr)</option>
                  <option value="90 mins">90 mins (1.5 hr)</option>
                  <option value="120 mins">120 mins (2 hr)</option>
                </select>
              </div>
            </div>

            {/* Base Price & Net Earnings Calculation */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <label style={{ fontSize: '0.8125rem', fontWeight: 700, color: textPrimary }}>
                  {language === 'hi' ? 'ग्राहक शुल्क (Base Price ₹) *' : 'Customer Price (₹ Base Rate) *'}
                </label>
                <span style={{ fontSize: '0.78rem', color: '#10B981', fontWeight: 700 }}>
                  {language === 'hi'
                    ? `आपकी शुद्ध कमाई: ₹${Math.round((Number(newSkillPrice) || 0) * 0.85)} (85%)`
                    : `Your Net Take-Home: ₹${Math.round((Number(newSkillPrice) || 0) * 0.85)} (85%)`}
                </span>
              </div>
              <div style={{ position: 'relative' }}>
                <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', fontWeight: 800, color: textSecondary }}>
                  ₹
                </span>
                <input
                  type="number"
                  min="99"
                  step="50"
                  required
                  placeholder="699"
                  value={newSkillPrice}
                  onChange={(e) => setNewSkillPrice(Number(e.target.value))}
                  style={{
                    width: '100%',
                    padding: '10px 14px 10px 32px',
                    borderRadius: 10,
                    border: `1px solid ${borderColor}`,
                    background: inputBg,
                    color: textPrimary,
                    fontSize: '0.95rem',
                    fontWeight: 700,
                    outline: 'none',
                    boxSizing: 'border-box',
                  }}
                />
              </div>
              <div style={{ fontSize: '0.75rem', color: textSecondary, marginTop: 4 }}>
                {language === 'hi'
                  ? 'सर्विसहब 15% प्लेटफ़ॉर्म शुल्क काटता है जिसमें पेमेंट गेटवे, क्लाइंट सुरक्षा बीमा व इनवॉइसिंग शामिल है।'
                  : 'ServiceHub platform fee (15%) covers payment processing, customer insurance & GST invoicing.'}
              </div>
            </div>

            {/* Inclusions */}
            <div>
              <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 700, color: textPrimary, marginBottom: 6 }}>
                {language === 'hi' ? 'क्या-क्या शामिल है (Inclusions)' : 'What is Included (Features)'}
              </label>
              <input
                type="text"
                placeholder={language === 'hi' ? 'उदा. सैनिटाइज्ड टूल्स, प्रीमियम क्रीम, डिस्पोजेबल किट' : 'e.g. UV Sanitized Kit, Branded Consumables, Post-Cleanup'}
                value={newSkillInclusions}
                onChange={(e) => setNewSkillInclusions(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  borderRadius: 10,
                  border: `1px solid ${borderColor}`,
                  background: inputBg,
                  color: textPrimary,
                  fontSize: '0.875rem',
                  outline: 'none',
                  boxSizing: 'border-box',
                }}
              />
            </div>

            {/* Short Description */}
            <div>
              <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 700, color: textPrimary, marginBottom: 6 }}>
                {language === 'hi' ? 'संक्षिप्त विवरण (Optional)' : 'Description & Notes (Optional)'}
              </label>
              <textarea
                rows={2}
                placeholder={language === 'hi' ? 'इस सेवा की खास बातें बताएं...' : 'Describe specific techniques, brand products used, or preparations needed...'}
                value={newSkillDescription}
                onChange={(e) => setNewSkillDescription(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  borderRadius: 10,
                  border: `1px solid ${borderColor}`,
                  background: inputBg,
                  color: textPrimary,
                  fontSize: '0.875rem',
                  outline: 'none',
                  resize: 'none',
                  boxSizing: 'border-box',
                }}
              />
            </div>

            {/* Active Toggle */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 14px', borderRadius: 10, background: subtleBg, border: `1px solid ${borderColor}` }}>
              <div>
                <div style={{ fontSize: '0.875rem', fontWeight: 700, color: textPrimary }}>
                  {language === 'hi' ? 'सक्रिय स्थिति (Active for Bookings)' : 'Instant Online Availability'}
                </div>
                <div style={{ fontSize: '0.75rem', color: textSecondary }}>
                  {language === 'hi' ? 'ग्राहक तुरंत इस सेवा को बुक कर पाएंगे' : 'Customers can immediately book this service'}
                </div>
              </div>
              <label style={{ position: 'relative', display: 'inline-block', width: 44, height: 24, cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={newSkillIsActive}
                  onChange={(e) => setNewSkillIsActive(e.target.checked)}
                  style={{ opacity: 0, width: 0, height: 0 }}
                />
                <span
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    backgroundColor: newSkillIsActive ? '#10B981' : '#94A3B8',
                    borderRadius: 24,
                    transition: '0.2s',
                  }}
                >
                  <span
                    style={{
                      position: 'absolute',
                      height: 18,
                      width: 18,
                      left: newSkillIsActive ? 23 : 3,
                      bottom: 3,
                      backgroundColor: '#FFFFFF',
                      borderRadius: '50%',
                      transition: '0.2s',
                    }}
                  />
                </span>
              </label>
            </div>
          </div>

          {/* Modal Actions */}
          <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 24, paddingTop: 16, borderTop: `1px solid ${borderColor}` }}>
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
            >
              {language === 'hi' ? 'रद्द करें' : 'Cancel'}
            </Button>
            <Button
              type="submit"
              variant="primary"
            >
              {language === 'hi' ? '✓ कैटलॉग में प्रकाशित करें' : '✓ Publish to Catalog'}
            </Button>
          </div>
        </form>
      </Modal>
  );
};

export default ProviderAddSkillModal;
