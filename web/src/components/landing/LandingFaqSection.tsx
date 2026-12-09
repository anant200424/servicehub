import React, { useState } from 'react';
import { ChevronDown, HelpCircle, Headphones, ArrowRight, CheckCircle2 } from 'lucide-react';

export interface FaqItem {
  id: string;
  question: string;
  questionHi: string;
  answer: string;
  answerHi: string;
  badge?: string;
  badgeHi?: string;
}

export const SERVICEHUB_LANDING_FAQS: FaqItem[] = [
  {
    id: 'faq-book',
    question: 'How do I book a service?',
    questionHi: 'मैं सर्विस कैसे बुक करूं?',
    answer:
      'Booking is quick and seamless in 3 simple steps: choose your desired home service from our catalog, select a date and 60-minute express time slot, and enter your address. You can review transparent, upfront fixed pricing before confirming, with no advance payment required for most services.',
    answerHi:
      'बुकिंग 3 आसान चरणों में बहुत तेज़ और सरल है: हमारे कैटलॉग से अपनी पसंद की सेवा चुनें, सुविधाजनक तारीख और 60-मिनट का एक्सप्रेस स्लॉट चुनें और अपना पता दर्ज करें। पुष्टि करने से पहले आप पारदर्शी, अग्रिम निश्चित मूल्य देख सकते हैं। अधिकांश सेवाओं के लिए किसी अग्रिम भुगतान की आवश्यकता नहीं है।',
    badge: 'Booking',
    badgeHi: 'बुकिंग',
  },
  {
    id: 'faq-verified',
    question: 'Are ServiceHub professionals verified?',
    questionHi: 'क्या ServiceHub प्रोफेशनल्स सत्यापित (Verified) हैं?',
    answer:
      'Yes, 100%. Every specialist on ServiceHub undergoes mandatory government identity (Aadhaar & PAN) KYC verification, criminal background record checks, and a comprehensive 3-stage practical trade test before being assigned to jobs.',
    answerHi:
      'हाँ, बिल्कुल 100%। ServiceHub पर प्रत्येक विशेषज्ञ अनिवार्य सरकारी पहचान (आधार और पैन) केवाईसी सत्यापन, पुलिस आपराधिक पृष्ठभूमि जांच और नौकरी सौंपे जाने से पहले एक व्यापक 3-स्तरीय व्यावहारिक ट्रेड टेस्ट से गुजरता है।',
    badge: 'Trust & Safety',
    badgeHi: 'सुरक्षा और विश्वास',
  },
  {
    id: 'faq-cost',
    question: 'How much does a service cost?',
    questionHi: 'सर्विस का खर्च कितना होता है?',
    answer:
      'ServiceHub operates on transparent, upfront fixed pricing with zero hidden charges or surge pricing. You can inspect exact base rates and inclusions upfront before scheduling. If any spare parts or additional work are required on-site, the technician provides an itemized quote for your approval before commencing work.',
    answerHi:
      'ServiceHub बिना किसी छिपे हुए शुल्क या सर्ज प्राइसिंग के पारदर्शी और अग्रिम निश्चित कीमतों पर काम करता है। आप बुकिंग से पहले सटीक बेस रेट और शामिल विवरण देख सकते हैं। यदि मौके पर किसी स्पेयर पार्ट या अतिरिक्त काम की आवश्यकता होती है, तो तकनीशियन काम शुरू करने से पहले आपकी स्वीकृति के लिए एक विस्तृत कोटेशन प्रस्तुत करता है।',
    badge: 'Pricing',
    badgeHi: 'मूल्य निर्धारण',
  },
  {
    id: 'faq-cancel',
    question: 'Can I cancel my booking?',
    questionHi: 'क्या मैं अपनी बुकिंग रद्द (Cancel) कर सकता हूँ?',
    answer:
      'Yes. You can cancel or reschedule your appointment with zero cancellation fee up to 2 hours before your scheduled time slot directly from the My Bookings section. Any prepaid amounts are immediately refunded from escrow to your original payment method or wallet.',
    answerHi:
      'हाँ। आप अपने निर्धारित समय स्लॉट से 2 घंटे पहले तक शून्य रद्दीकरण शुल्क के साथ सीधे "मेरी बुकिंग" अनुभाग से अपनी बुकिंग रद्द या पुनर्निर्धारित कर सकते हैं। कोई भी प्री-पेड राशि तुरंत एस्क्रो से आपके मूल भुगतान माध्यम या वॉलेट में वापस भेज दी जाती है।',
    badge: 'Refund Policy',
    badgeHi: 'रिफंड नीति',
  },
  {
    id: 'faq-warranty',
    question: 'What is the ServiceHub service warranty?',
    questionHi: 'ServiceHub की सर्विस वारंटी क्या है?',
    answer:
      'Every completed booking is protected by our ₹10,000 In-Home Protection Guarantee and a 30-day rework warranty. If an issue recurs or you are not completely satisfied with the quality of service, we dispatch a senior specialist to inspect and rework the service at zero additional labor cost.',
    answerHi:
      'प्रत्येक पूर्ण बुकिंग हमारे ₹10,000 इन-होम प्रोटेक्शन गारंटी और 30-दिन की रीवर्क वारंटी द्वारा सुरक्षित है। यदि कोई समस्या दोबारा होती है या आप सेवा की गुणवत्ता से पूरी तरह संतुष्ट नहीं हैं, तो हम बिना किसी अतिरिक्त लेबर चार्ज के निरीक्षण और सुधार के लिए एक वरिष्ठ विशेषज्ञ भेजते हैं।',
    badge: 'Protection',
    badgeHi: 'वारंटी कवर',
  },
  {
    id: 'faq-track',
    question: 'How can I track my professional?',
    questionHi: 'मैं अपने प्रोफेशनल को कैसे ट्रैक कर सकता हूँ?',
    answer:
      'As soon as a specialist is assigned, you receive a real-time tracking link with live GPS map status, estimated arrival time, and direct contact details. Additionally, you receive a secure 4-digit Service Completion OTP that you only share with the professional once the work is satisfactorily done.',
    answerHi:
      'जैसे ही कोई विशेषज्ञ नियुक्त किया जाता है, आपको लाइव जीपीएस मैप स्थिति, अनुमानित आगमन समय और सीधे संपर्क विवरण के साथ एक रीयल-टाइम ट्रैकिंग लिंक मिलता है। इसके अलावा, आपको एक सुरक्षित 4-अंकीय सेवा समापन ओटीपी मिलता है जो आप काम संतोषजनक ढंग से पूरा होने के बाद ही पेशेवर के साथ साझा करते हैं।',
    badge: 'Live GPS',
    badgeHi: 'लाइव ट्रैकिंग',
  },
  {
    id: 'faq-payment',
    question: 'What payment methods are supported?',
    questionHi: 'कौन से भुगतान माध्यम समर्थित हैं?',
    answer:
      'We accept all major secure payment methods including UPI (Google Pay, PhonePe, Paytm, BHIM), Visa, Mastercard, RuPay credit and debit cards, NetBanking from 50+ Indian banks, and ServiceHub Escrow Wallet. You can also opt for Cash or UPI on Service Completion.',
    answerHi:
      'हम यूपीआई (Google Pay, PhonePe, Paytm, BHIM), वीजा, मास्टरकार्ड, रुपे क्रेडिट और डेबिट कार्ड, 50+ भारतीय बैंकों की नेटबैंकिंग और ServiceHub एस्क्रो वॉलेट सहित सभी प्रमुख सुरक्षित भुगतान विधियों का समर्थन करते हैं। आप सेवा पूरी होने पर कैश या यूपीआई का विकल्प भी चुन सकते हैं।',
    badge: 'Payments',
    badgeHi: 'भुगतान',
  },
  {
    id: 'faq-support',
    question: 'How do I contact customer support?',
    questionHi: 'मैं ग्राहक सहायता (Support) से कैसे संपर्क करूं?',
    answer:
      'Our dedicated Concierge Support desk is available 24/7. You can use our in-app chat with Nova AI for instant resolution, call our toll-free customer care at +91 1800-SERVICE-HUB (1800 737 8423), or email us at support@servicehub.com.',
    answerHi:
      'हमारा समर्पित कंसीयज सपोर्ट डेस्क 24/7 उपलब्ध है। आप तुरंत समाधान के लिए Nova AI के साथ इन-ऐप चैट का उपयोग कर सकते हैं, हमारे टोल-फ्री कस्टमर केयर +91 1800-SERVICE-HUB (1800 737 8423) पर कॉल कर सकते हैं, या हमें support@servicehub.com पर ईमेल कर सकते हैं।',
    badge: '24/7 Concierge',
    badgeHi: '24/7 सहायता',
  },
];

export interface LandingFaqSectionProps {
  language: string;
  onNavigate: (route: string, params?: any) => void;
  onOpenHelpModal?: () => void;
}

export const LandingFaqSection: React.FC<LandingFaqSectionProps> = ({
  language,
  onNavigate: _onNavigate,
  onOpenHelpModal,
}) => {
  // Index 0 expanded by default so users immediately see a sample answer without needing to click
  const [expandedIndex, setExpandedIndex] = useState<number | null>(0);

  const toggleItem = (index: number) => {
    setExpandedIndex((prev) => (prev === index ? null : index));
  };

  const isHindi = language === 'hi';

  return (
    <section
      className="sh-container"
      id="faq-section"
      style={{ marginTop: 76, marginBottom: 0 }}
      aria-labelledby="sh-faq-section-title"
    >
      {/* Section Header */}
      <div style={{ textAlign: 'center', maxWidth: 660, margin: '0 auto 36px auto' }}>
        <span className="sh-section-tag-pill">
          <HelpCircle size={12} style={{ display: 'inline', marginRight: 6, verticalAlign: -1 }} />
          {isHindi ? 'कोई प्रश्न है?' : 'Got Questions?'}
        </span>
        <h2
          id="sh-faq-section-title"
          style={{
            fontSize: 'clamp(1.85rem, 2.9vw, 2.4rem)',
            fontWeight: 800,
            margin: '8px 0 12px 0',
            color: 'var(--sh-text-primary, #0F172A)',
            lineHeight: 1.2,
            letterSpacing: '-0.02em',
          }}
        >
          {isHindi ? 'अक्सर पूछे जाने वाले सवाल' : 'Frequently Asked Questions'}
        </h2>
        <p
          style={{
            color: 'var(--sh-text-secondary, #475569)',
            fontSize: '0.96rem',
            lineHeight: 1.6,
            margin: 0,
          }}
        >
          {isHindi
            ? 'ServiceHub पर बुकिंग और सेवाओं के बारे में वह सब कुछ जो आपको जानना आवश्यक है।'
            : 'Everything you need to know about booking and using ServiceHub.'}
        </p>
      </div>

      {/* Accordion List - Polished width matching container balance with 16px row gap */}
      <div className="sh-faq-container">
        {SERVICEHUB_LANDING_FAQS.map((item, index) => {
          const isOpen = expandedIndex === index;
          const questionText = isHindi ? item.questionHi : item.question;
          const answerText = isHindi ? item.answerHi : item.answer;
          const badgeText = isHindi ? item.badgeHi : item.badge;

          return (
            <div
              key={item.id}
              className={`sh-faq-card ${isOpen ? 'is-open' : ''}`}
            >
              {/* Accordion Trigger Button */}
              <button
                type="button"
                onClick={() => toggleItem(index)}
                id={`faq-btn-${index}`}
                aria-expanded={isOpen}
                aria-controls={`faq-answer-${index}`}
                className="sh-faq-trigger"
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1, minWidth: 0 }}>
                  {badgeText && (
                    <span
                      style={{
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        backgroundColor: isOpen ? '#FFE4E6' : '#F1F5F9',
                        color: isOpen ? '#BE123C' : '#64748B',
                        padding: '3px 8px',
                        borderRadius: 6,
                        whiteSpace: 'nowrap',
                        flexShrink: 0,
                      }}
                    >
                      {badgeText}
                    </span>
                  )}
                  <span
                    style={{
                      fontSize: '0.98rem',
                      fontWeight: 700,
                      color: isOpen ? '#BE123C' : 'var(--sh-text-primary, #0F172A)',
                      lineHeight: 1.35,
                      letterSpacing: '-0.01em',
                      wordBreak: 'break-word',
                    }}
                  >
                    {questionText}
                  </span>
                </div>

                <div className="sh-faq-chevron-icon" aria-hidden="true">
                  <ChevronDown size={17} />
                </div>
              </button>

              {/* Accordion Collapsible Panel */}
              <div
                id={`faq-answer-${index}`}
                role="region"
                aria-labelledby={`faq-btn-${index}`}
                hidden={!isOpen}
                className="sh-faq-panel"
                style={{ display: isOpen ? 'block' : 'none' }}
              >
                <div className="sh-faq-panel-inner">
                  {answerText}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom Still Have Questions Support Banner - Centered matching Accordion width */}
      <div className="sh-faq-support-card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
          <div
            style={{
              width: 40,
              height: 40,
              borderRadius: 12,
              backgroundColor: '#FFFFFF',
              color: '#E11D48',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              boxShadow: '0 2px 6px rgba(225, 29, 72, 0.12)',
            }}
          >
            <Headphones size={20} />
          </div>
          <div>
            <div style={{ fontSize: '0.92rem', fontWeight: 800, color: '#881337' }}>
              {isHindi ? 'क्या आपके पास कोई अन्य सवाल है?' : 'Still have questions or need help?'}
            </div>
            <div style={{ fontSize: '0.8rem', color: '#9F1239' }}>
              {isHindi
                ? 'हमारी 24/7 सहायता टीम तुरंत सहायता के लिए हमेशा तैयार है।'
                : 'Our concierge support specialists are available 24/7.'}
            </div>
          </div>
        </div>

        <button
          onClick={() => {
            if (onOpenHelpModal) {
              onOpenHelpModal();
            } else {
              const el = document.getElementById('how-it-works-section');
              if (el) el.scrollIntoView({ behavior: 'smooth' });
            }
          }}
          className="sh-faq-support-btn"
          id="faq-contact-support-btn"
        >
          <span>{isHindi ? 'सपोर्ट टीम से बात करें' : 'Contact Support'}</span>
          <ArrowRight size={14} />
        </button>
      </div>
    </section>
  );
};
