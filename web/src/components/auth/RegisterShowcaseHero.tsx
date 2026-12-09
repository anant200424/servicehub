import React from 'react';
import {
  ShieldCheck,
  Clock,
  Sparkles,
  Star,
  CheckCircle2,
  Award,
  Lock,
  TrendingUp,
  CreditCard,
  Users,
  BadgeCheck,
} from 'lucide-react';

export interface RegisterShowcaseHeroProps {
  role: 'CUSTOMER' | 'PROVIDER';
  language: string;
  isDark?: boolean;
}

export const RegisterShowcaseHero: React.FC<RegisterShowcaseHeroProps> = ({
  role,
  language,
}) => {
  const isHi = language === 'hi';

  return (
    <div className="sh-register-showcase-container">
      {/* Brand Hero Header */}
      <div className="sh-showcase-hero-header">
        <div className="sh-showcase-badge-pill">
          <Sparkles size={13} className="sh-sparkle-icon" />
          <span>
            {role === 'CUSTOMER'
              ? (isHi ? 'विशेष स्वागत ऑफ़र • ₹200 क्रेडिट' : 'Special Welcome Offer • ₹200 Credit')
              : (isHi ? 'पार्टनर नेटवर्क • 0% कमीशन' : 'Service Partner Network • 0% Fee')}
          </span>
        </div>

        <h2 className="sh-showcase-title">
          {role === 'CUSTOMER'
            ? (isHi
                ? '30 मिनट में घर बैठे सत्यापित सेवा'
                : 'Experience Doorstep Excellence in 30 Minutes')
            : (isHi
                ? 'हर महीने ₹45,000 - ₹85,000 कमाएं'
                : 'Earn ₹45,000 - ₹85,000 Monthly With Direct Bookings')}
        </h2>

        <p className="sh-showcase-subtitle">
          {role === 'CUSTOMER'
            ? (isHi
                ? '250,000+ खुशहाल भारतीय परिवारों से जुड़ें जो एसी रिपेयर, डीप क्लीनिंग, प्लंबिंग और सैलून सेवाओं के लिए ServiceHub पर भरोसा करते हैं।'
                : 'Join over 250,000+ Indian households who trust ServiceHub for verified AC repair, deep cleaning, electricians, plumbing & salon services.')
            : (isHi
                ? 'भारत के सबसे तेजी से बढ़ते सेवा नेटवर्क से जुड़ें। पहले 30 दिन शून्य कमीशन और हर सोमवार सीधे बैंक खाते में भुगतान।'
                : 'Partner with India’s trusted doorstep services network. Zero onboarding fees, zero commission on your first 30 days, and guaranteed weekly payouts.')}
        </p>
      </div>

      {/* Role-Specific Key Pillars / Value Propositions */}
      <div className="sh-showcase-pillars-grid">
        {role === 'CUSTOMER' ? (
          <>
            <div className="sh-showcase-pillar-card">
              <div className="sh-pillar-icon-box pink">
                <Clock size={16} />
              </div>
              <div className="sh-pillar-text">
                <h4>{isHi ? '30-मिनट तत्काल आगमन' : '30-Min Rapid Doorstep Arrival'}</h4>
                <p>{isHi ? 'रीयल-टाइम जीपीएस ट्रैकिंग के साथ त्वरित विशेषज्ञ प्रेषण।' : 'GPS-tracked real-time specialist dispatch right to your gate.'}</p>
              </div>
            </div>

            <div className="sh-showcase-pillar-card">
              <div className="sh-pillar-icon-box green">
                <ShieldCheck size={16} />
              </div>
              <div className="sh-pillar-text">
                <h4>{isHi ? '30-दिन नि:शुल्क दोबारा कार्य वारंटी' : '30-Day Free Rework Warranty'}</h4>
                <p>{isHi ? 'हर मरम्मत व सफाई सेवा पर 100% वारंटी सुरक्षा।' : 'Complete satisfaction guarantee on all cleaning and repair jobs.'}</p>
              </div>
            </div>

            <div className="sh-showcase-pillar-card">
              <div className="sh-pillar-icon-box blue">
                <CreditCard size={16} />
              </div>
              <div className="sh-pillar-text">
                <h4>{isHi ? 'सुरक्षित एस्क्रो भुगतान' : 'RBI-Compliant Escrow Protection'}</h4>
                <p>{isHi ? 'काम पूरा होने और ओटीपी सत्यापन के बाद ही पैसे जारी होते हैं।' : 'Payment stays in escrow until you verify & approve the completed job.'}</p>
              </div>
            </div>

            <div className="sh-showcase-pillar-card">
              <div className="sh-pillar-icon-box purple">
                <BadgeCheck size={16} />
              </div>
              <div className="sh-pillar-text">
                <h4>{isHi ? '100% पुलिस व कौशल सत्यापित' : '100% Background-Checked Pros'}</h4>
                <p>{isHi ? 'आधार केवाईसी व कठोर कौशल परीक्षण उत्तीर्ण तकनीशियन।' : 'Strict Aadhaar KYC and police-cleared certified trade professionals.'}</p>
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="sh-showcase-pillar-card">
              <div className="sh-pillar-icon-box green">
                <TrendingUp size={16} />
              </div>
              <div className="sh-pillar-text">
                <h4>{isHi ? 'साप्ताहिक स्वचालित बैंक भुगतान' : 'Weekly Automated Bank Transfers'}</h4>
                <p>{isHi ? 'हर सोमवार सीधे आपके बैंक खाते में पारदर्शी भुगतान।' : 'Direct bank deposits every Monday with zero deductions or payment delays.'}</p>
              </div>
            </div>

            <div className="sh-showcase-pillar-card">
              <div className="sh-pillar-icon-box pink">
                <Award size={16} />
              </div>
              <div className="sh-pillar-text">
                <h4>{isHi ? 'पहले 30 दिन 0% कमीशन' : '0% Platform Commission'}</h4>
                <p>{isHi ? 'शुरुआती 30 दिनों में ग्राहक भुगतान का 100% अपने पास रखें।' : 'Keep 100% of your customer earnings during your first 30 active days.'}</p>
              </div>
            </div>

            <div className="sh-showcase-pillar-card">
              <div className="sh-pillar-icon-box purple">
                <ShieldCheck size={16} />
              </div>
              <div className="sh-pillar-text">
                <h4>{isHi ? '₹3 लाख निःशुल्क दुर्घटना बीमा' : '₹3 Lakh Free Accident Insurance'}</h4>
                <p>{isHi ? 'प्रत्येक सक्रिय कार्य पर व्यापक स्वास्थ्य व दुर्घटना सुरक्षा।' : 'Comprehensive health and accidental coverage on every active job.'}</p>
              </div>
            </div>

            <div className="sh-showcase-pillar-card">
              <div className="sh-pillar-icon-box blue">
                <Users size={16} />
              </div>
              <div className="sh-pillar-text">
                <h4>{isHi ? 'स्मार्ट पार्टनर ऐप व जीपीएस जॉब अलर्ट' : 'Smart Partner App & GPS Alerts'}</h4>
                <p>{isHi ? 'आपके क्षेत्र के ग्राहकों से सीधे बुकिंग और रूट नेविगेशन।' : 'Instant local booking requests with turn-by-turn route navigation.'}</p>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Verified Social Proof / Testimonial Card */}
      <div className="sh-showcase-testimonial-card">
        <div className="sh-testimonial-top">
          <div className="sh-testimonial-stars" aria-label="5 out of 5 stars">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star key={star} size={13} fill="#F59E0B" color="#F59E0B" />
            ))}
            <span className="sh-testimonial-rating-text">5.0 / 5.0</span>
          </div>
          <span className="sh-verified-pill">
            <CheckCircle2 size={12} />
            <span>{isHi ? 'सत्यापित अनुभव' : 'Verified Review'}</span>
          </span>
        </div>

        <p className="sh-testimonial-quote">
          {role === 'CUSTOMER'
            ? (isHi
                ? '“ServiceHub से एसी सर्विस और डीप क्लीनिंग बुक की। 25 मिनट में विशेषज्ञ तकनीशियन पूरी किट और वर्दी के साथ पहुंचे और सब कुछ पारदर्शी दरों पर ठीक किया।”'
                : '“Booked master AC servicing and deep cleaning on ServiceHub. The verified technician arrived at my doorstep in 22 minutes in full uniform with genuine parts. The most reliable home service experience!”')
            : (isHi
                ? '“ServiceHub से जुड़ने के बाद मेरी मासिक कमाई ₹72,000 हो गई। हर सोमवार बैंक में समय पर भुगतान आता है और ग्राहक भी सत्यापित होते हैं।”'
                : '“Joining ServiceHub boosted my monthly earnings to ₹72,000. Customer bookings are consistent, and weekly payouts arrive on time without chasing anyone.”')}
        </p>

        <div className="sh-testimonial-author">
          <div className="sh-author-avatar">
            {role === 'CUSTOMER' ? 'PN' : 'VS'}
          </div>
          <div>
            <div className="sh-author-name">
              {role === 'CUSTOMER' ? 'Priya Nandakumar' : 'Vikram Sethi'}
            </div>
            <div className="sh-author-meta">
              {role === 'CUSTOMER'
                ? (isHi ? 'इन्दिरा नगर, बेंगलुरु • 12+ बुकिंग्स' : 'Indiranagar, Bengaluru • 12+ bookings')
                : (isHi ? 'एचएसआर लेआउट, बेंगलुरु • 4.9★ मास्टर तकनीशियन' : 'HSR Layout, Bengaluru • 4.9★ Master Tech')}
            </div>
          </div>
        </div>
      </div>

      {/* Live Social Proof Stats Strip */}
      <div className="sh-showcase-stats-strip">
        <div className="sh-stat-item">
          <span className="sh-stat-value">250K+</span>
          <span className="sh-stat-label">{isHi ? 'संतुष्ट ग्राहक' : 'Happy Homes'}</span>
        </div>
        <div className="sh-stat-divider" />
        <div className="sh-stat-item">
          <span className="sh-stat-value">4.9 ★</span>
          <span className="sh-stat-label">{isHi ? 'औसत रेटिंग' : 'Average Rating'}</span>
        </div>
        <div className="sh-stat-divider" />
        <div className="sh-stat-item">
          <span className="sh-stat-value">30 Mins</span>
          <span className="sh-stat-label">{isHi ? 'औसत आगमन' : 'Avg Arrival'}</span>
        </div>
        <div className="sh-stat-divider" />
        <div className="sh-stat-item">
          <span className="sh-stat-value">15+</span>
          <span className="sh-stat-label">{isHi ? 'शहर' : 'Major Cities'}</span>
        </div>
      </div>

      {/* Security & Regulatory Compliance Seals */}
      <div className="sh-showcase-security-footer">
        <div className="sh-security-item">
          <Lock size={12} />
          <span>{isHi ? '256-बिट बैंक स्तरीय एन्क्रिप्शन' : '256-Bit SSL Encryption'}</span>
        </div>
        <div className="sh-security-item">
          <ShieldCheck size={12} />
          <span>{isHi ? 'आरबीआई अनुपालित एस्क्रो' : 'RBI-Compliant Escrow Wallet'}</span>
        </div>
        <div className="sh-security-item">
          <BadgeCheck size={12} />
          <span>{isHi ? '100% डेटा गोपनीयता सुरक्षित' : 'ISO 27001 Certified Security'}</span>
        </div>
      </div>
    </div>
  );
};

export default RegisterShowcaseHero;
