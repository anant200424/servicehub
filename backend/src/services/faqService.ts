import crypto from 'crypto';
import { FAQModel, IFAQ, IFAQAction } from '../models/FAQ.js';
import { ChatCacheModel } from '../models/ChatCache.js';

export interface IFAQMatchResult {
  hit: boolean;
  matchType?: 'EXACT' | 'CACHE' | 'FUZZY';
  faq?: IFAQ;
  answer?: string;
  actions?: IFAQAction[];
  intent?: string;
  confidence?: number;
}

const FAQ_STOPWORDS = new Set([
  'a', 'an', 'the', 'is', 'are', 'am', 'was', 'were', 'be', 'do', 'does', 'did', 'i', 'we', 'you',
  'can', 'could', 'would', 'should', 'to', 'on', 'in', 'at', 'for', 'of', 'and', 'or', 'my', 'our',
  'your', 'it', 'this', 'that', 'what', 'who', 'how', 'when', 'where', 'why', 'which',
]);

// Keywords too generic to identify a specific FAQ on their own.
const GENERIC_KEYWORDS = new Set([
  'servicehub', 'what', 'who', 'how', 'how to book', 'help', 'number', 'email', 'call', 'work',
  'available', 'provide', 'offer', 'service', 'services', 'pay', 'book',
]);

export class FAQService {
  /**
   * Normalizes raw user question for deterministic matching
   */
  public normalizeQuestion(raw: string): string {
    if (!raw) return '';
    return raw
      .toLowerCase()
      .trim()
      .replace(/(.)\1{2,}/g, '$1') // 'hellooo' -> 'hello'
      .replace(/[^\w\s₹/-\u0900-\u097F]/gu, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  /**
   * Levenshtein Distance for controlled fuzzy matching
   */
  public levenshteinDistance(s1: string, s2: string): number {
    const m = s1.length;
    const n = s2.length;
    const dp: number[][] = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));

    for (let i = 0; i <= m; i++) dp[i][0] = i;
    for (let j = 0; j <= n; j++) dp[0][j] = j;

    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
        if (s1[i - 1] === s2[j - 1]) {
          dp[i][j] = dp[i - 1][j - 1];
        } else {
          dp[i][j] = 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
        }
      }
    }
    return dp[m][n];
  }

  public similarity(s1: string, s2: string): number {
    if (s1 === s2) return 1.0;
    if (!s1 || !s2) return 0.0;
    const distance = this.levenshteinDistance(s1, s2);
    const maxLen = Math.max(s1.length, s2.length);
    return 1 - distance / maxLen;
  }

  /**
   * Strips conversational filler and platform suffix to match intent
   */
  public cleanPlatformTerms(text: string): string {
    return (text || '')
      .toLowerCase()
      .replace(/\b(on|in|at|from|with|by|to|for)\s+servicehub\b/gi, '')
      .replace(/\bservicehub\b/gi, '')
      .replace(/\b(please|can you|tell me|i want to know|tell me how to)\b/gi, '')
      .replace(/[^\w\s₹/-\u0900-\u097F]/gu, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  /**
   * Token Overlap / Jaccard similarity for content words
   */
  public tokenOverlapScore(s1: string, s2: string): number {
    const stopwords = new Set(['a', 'an', 'the', 'is', 'are', 'do', 'i', 'can', 'you', 'to', 'on', 'in', 'at', 'for', 'of', 'and', 'my']);
    const t1 = s1.toLowerCase().split(/\s+/).filter((w) => w.length > 1 && !stopwords.has(w));
    const t2 = s2.toLowerCase().split(/\s+/).filter((w) => w.length > 1 && !stopwords.has(w));
    if (t1.length === 0 || t2.length === 0) return 0;
    const set1 = new Set(t1);
    const set2 = new Set(t2);
    let matched = 0;
    for (const w of set1) {
      if (set2.has(w)) matched++;
    }
    // Normalize by the larger question so a single shared word (e.g. "what") in a tiny
    // FAQ question can never masquerade as a 100% match for an unrelated long question.
    return matched / Math.max(set1.size, set2.size);
  }

  /**
   * Authoritative FAQ Lookup Order:
   * 1. Normalized exact match
   * 2. Cleaned platform terms exact match (e.g. "how do i book a service" matches "how do i book a service on servicehub")
   * 3. Substring inclusion
   * 4. High-confidence Token Overlap
   * 5. Cache hit
   * 6. Controlled fuzzy match (Levenshtein + keywords)
   */
  public async lookup(rawQuestion: string): Promise<IFAQMatchResult> {
    const normalized = this.normalizeQuestion(rawQuestion);
    if (!normalized || normalized.length < 3) {
      return { hit: false };
    }

    // Guard: Never intercept personal booking queries, active booking commands, confirmations, or provider directory lookups with static FAQ
    const lower = rawQuestion.toLowerCase();
    if (
      /\b(my booking|current booking|active booking|my bookings|booking detail|provider detail|all provider)\b/i.test(lower) ||
      (/\b(booking|appointment)\b/i.test(lower) && /\b(detail|status|check|show|give|meri|mera|full)\b/i.test(lower)) ||
      (/\b(provider|providers|specialist)\b/i.test(lower) && /\b(detail|all|list|show|give)\b/i.test(lower)) ||
      /\b(confirm|confirming|confirmed|yes, please|ab book|book karo|book kar do|proceed|haan book|kar do|karwa do)\b/i.test(lower) ||
      (/\b(booking|book)\b/i.test(lower) && /\b(on|at|tomorrow|today|kal|aaj|pm|am|slot|baje)\b/i.test(lower))
    ) {
      return { hit: false };
    }

    const cleanedUser = this.cleanPlatformTerms(normalized);

    // Step 1: Exact Normalized Match in MongoDB
    const exactMatch = await FAQModel.findOne({
      normalizedQuestion: normalized,
      active: true,
    });

    if (exactMatch) {
      return {
        hit: true,
        matchType: 'EXACT',
        faq: exactMatch,
        answer: exactMatch.answer,
        actions: exactMatch.actions,
        intent: exactMatch.category,
        confidence: 1.0,
      };
    }

    // Step 2: Cache Hit Check
    const cacheKey = crypto.createHash('sha256').update(normalized).digest('hex');
    const cachedItem = await ChatCacheModel.findOne({ key: cacheKey });
    if (cachedItem) {
      return {
        hit: true,
        matchType: 'CACHE',
        answer: cachedItem.answer,
        actions: (cachedItem.actions as IFAQAction[]) || [],
        intent: cachedItem.intent,
        confidence: 0.98,
      };
    }

    // Step 3: Multi-tier Intelligent Match against active FAQs
    const activeFaqs = await FAQModel.find({ active: true }).lean();
    let bestMatch: any = null;
    let highestScore = 0;
    let matchType: 'EXACT' | 'FUZZY' = 'FUZZY';

    for (const faq of activeFaqs) {
      const cleanedFaq = this.cleanPlatformTerms(faq.normalizedQuestion);

      // Tier A: Cleaned exact match (e.g. "how do i book a service" vs "how do i book a service on servicehub")
      if (cleanedUser.length >= 6 && cleanedUser === cleanedFaq) {
        highestScore = 0.99;
        bestMatch = faq;
        matchType = 'EXACT';
        break;
      }

      // Tier B: Substring Match
      // Guard: ignore FAQ strings that became too generic after stripping "ServiceHub"
      // (e.g. "What is ServiceHub?" -> "what is"), otherwise any "what is ..." question wrongly matches.
      const meaningfulFaqTokens = cleanedFaq
        .split(/\s+/)
        .filter((w) => w.length > 1 && !FAQ_STOPWORDS.has(w));
      if (
        cleanedUser.length >= 10 &&
        meaningfulFaqTokens.length >= 2 &&
        (cleanedFaq.includes(cleanedUser) || cleanedUser.includes(cleanedFaq))
      ) {
        if (0.95 > highestScore) {
          highestScore = 0.95;
          bestMatch = faq;
        }
      }

      // Tier C: Token Overlap for Content Words
      const overlap = this.tokenOverlapScore(cleanedUser, cleanedFaq);
      if (overlap >= 0.50 && overlap > highestScore) {
        highestScore = Math.min(0.94, 0.70 + overlap * 0.25);
        bestMatch = faq;
      }

      // Tier D: Direct Levenshtein character similarity
      const charSim = this.similarity(cleanedUser, cleanedFaq);
      if (charSim > highestScore) {
        highestScore = charSim;
        bestMatch = faq;
      }

      // Tier E: Keyword matching
      // Generic brand/stopword keywords must not trigger a FAQ hit on their own.
      if (faq.keywords && faq.keywords.length > 0) {
        const effectiveKeywords = faq.keywords.filter(
          (kw) => String(kw).trim().length > 1 && !GENERIC_KEYWORDS.has(String(kw).toLowerCase().trim())
        );
        let matchedKeywords = 0;
        for (const kw of effectiveKeywords) {
          const lkw = kw.toLowerCase();
          if (normalized.includes(lkw) || cleanedUser.includes(lkw)) {
            matchedKeywords++;
          }
        }
        if (effectiveKeywords.length > 0 && matchedKeywords >= 1) {
          const kwScore = Math.min(
            0.88,
            0.68 + (matchedKeywords / Math.max(1, effectiveKeywords.length)) * 0.25
          );
          if (kwScore > highestScore) {
            highestScore = kwScore;
            bestMatch = faq;
          }
        }
      }
    }

    // Controlled threshold for match (>= 0.68)
    if (highestScore >= 0.68 && bestMatch) {
      // Cache this match for future instant response
      await ChatCacheModel.create({
        key: cacheKey,
        normalizedQuestion: normalized,
        answer: bestMatch.answer,
        actions: bestMatch.actions,
        intent: bestMatch.category,
        sources: [],
      }).catch(() => {});

      return {
        hit: true,
        matchType,
        faq: bestMatch,
        answer: bestMatch.answer,
        actions: bestMatch.actions,
        intent: bestMatch.category,
        confidence: highestScore,
      };
    }

    return { hit: false };
  }

  /**
   * Seed verified authoritative FAQs for ServiceHub
   */
  public async seedInitialFAQs(): Promise<number> {
    const count = await FAQModel.countDocuments();
    if (count > 0) {
      return count;
    }

    const initialFaqs = [
      {
        question: 'What is ServiceHub?',
        answer:
          '**ServiceHub** is India’s premier verified on-demand doorstep home service platform. We connect residential and commercial customers with background-verified, certified professionals across 50+ categories including Plumbing, Electrical, AC Repair, Deep Home Cleaning, and Salon at Home—all backed by upfront pricing and our ₹10,000 In-Home Protection Guarantee.',
        category: 'OVERVIEW',
        keywords: ['servicehub', 'what', 'who', 'platform', 'about', 'company'],
        actions: [
          { label: 'Explore Services', route: 'services', actionType: 'navigate' },
          { label: 'How It Works', route: 'how-it-works', actionType: 'navigate' },
        ],
      },
      {
        question: 'What services does ServiceHub provide?',
        answer:
          'ServiceHub provides verified doorstep services across 5 primary categories:\n\n1. **Plumbing Services** (Tap repair, pipe leaks, drain unclogging, bathroom fittings)\n2. **Electrical & Wiring** (Fan, switchboard, fuse, appliance installation & rewiring)\n3. **AC & Appliance Care** (Jet pump foam servicing, gas recharge, cooling repair)\n4. **Deep Cleaning** (1BHK/2BHK/Villa deep sanitization, sofa & carpet shampooing)\n5. **Salon & Grooming** (Men\'s styling, beard sculpt, women\'s waxing & facial)\n\nAll services include verified background-checked specialists and transparent upfront pricing.',
        category: 'SERVICES',
        keywords: ['services', 'provide', 'offer', 'available', 'categories', 'work', 'plumber', 'electrician'],
        actions: [
          { label: '🚿 Plumbing (₹499)', route: 'services', params: { category: 'plumbing' } },
          { label: '⚡ Electrician (₹349)', route: 'services', params: { category: 'electrician' } },
          { label: '❄️ AC Care (₹699)', route: 'services', params: { category: 'ac-repair' } },
          { label: '🧹 Deep Clean (₹1,499)', route: 'services', params: { category: 'cleaning' } },
        ],
      },
      {
        question: 'How do I book a service on ServiceHub?',
        answer:
          'Booking a service on ServiceHub takes less than 60 seconds:\n\n1. Select your desired service from our catalog.\n2. Choose a convenient appointment date and hourly slot.\n3. Add or select your doorstep delivery address.\n4. Complete payment securely via Razorpay (UPI, Card, Netbanking).\n5. An OTP is generated; share it with your verified specialist only upon arrival.',
        category: 'BOOKING',
        keywords: ['book', 'booking', 'how to book', 'order', 'appointment', 'schedule'],
        actions: [
          { label: 'Browse & Book Now', route: 'services', actionType: 'navigate' },
          { label: 'My Bookings', route: 'customer-bookings', actionType: 'navigate' },
        ],
      },
      {
        question: 'What is the ₹10,000 In-Home Protection Guarantee?',
        answer:
          'Every booking on ServiceHub is protected by our **₹10,000 In-Home Damage & Quality Guarantee**:\n\n• **Zero Damage Liability**: In the rare event of accidental property damage during a service, ServiceHub covers repair or replacement costs up to ₹10,000.\n• **30-Day Workmanship Warranty**: If any repaired plumbing, electrical, or AC component fails within 30 days, we send a specialist for free re-work.\n• **Background-Verified Specialists**: Every provider undergoes national ID, police verification, and trade skill assessment.',
        category: 'GUARANTEE',
        keywords: ['guarantee', 'warranty', 'protection', 'damage', 'safety', 'insurance', '10000'],
        actions: [
          { label: 'View Guarantee Policy', route: 'about', actionType: 'navigate' },
        ],
      },
      {
        question: 'What payment methods are supported on ServiceHub?',
        answer:
          'ServiceHub supports 100% secure, encrypted digital payments powered by Razorpay:\n\n• **UPI** (Google Pay, PhonePe, Paytm, BHIM)\n• **Debit / Credit Cards** (Visa, MasterCard, RuPay)\n• **Netbanking** (HDFC, ICICI, SBI, Axis & all major Indian banks)\n• **ServiceHub Wallet** (Instant 1-click checkout with prepaid balance)\n\nAll payments are held in escrow and released to specialists only after you confirm satisfactory completion with your completion OTP.',
        category: 'PAYMENTS',
        keywords: ['payment', 'pay', 'razorpay', 'upi', 'card', 'cash', 'methods', 'wallet'],
        actions: [
          { label: 'Wallet & Payments', route: 'customer-dashboard', actionType: 'navigate' },
        ],
      },
      {
        question: 'What is the cancellation and refund policy?',
        answer:
          'You can cancel or reschedule any scheduled booking without penalty up to **2 hours** before the scheduled appointment slot directly from "My Bookings".\n\n• Cancellations made 2+ hours in advance receive a **100% instant refund** to your original payment method.\n• If a specialist cancels or is delayed, you receive an automatic full refund plus a ₹150 convenience credit.',
        category: 'CANCELLATION',
        keywords: ['cancel', 'cancellation', 'refund', 'reschedule', 'money back'],
        actions: [
          { label: 'Manage My Bookings', route: 'customer-bookings', actionType: 'navigate' },
        ],
      },
      {
        question: 'How do I contact ServiceHub customer support?',
        answer:
          'Our dedicated customer support team is available 24/7:\n\n• **Toll-Free Helpline**: 1800-SERVICE-HUB (1800-737-8423)\n• **Email Support**: support@servicehub.com\n• **Live AI Concierge**: Available right here in this chat window around the clock.\n• **Customer Portal**: Track complaints or open tickets in your dashboard.',
        category: 'SUPPORT',
        keywords: ['support', 'contact', 'help', 'phone', 'number', 'email', 'call', 'customer care'],
        actions: [
          { label: '📞 Call 1800-SERVICE-HUB', actionType: 'external' },
        ],
      },
    ];

    for (const item of initialFaqs) {
      await FAQModel.create({
        ...item,
        normalizedQuestion: this.normalizeQuestion(item.question),
        active: true,
      });
    }

    console.log(`[FAQService] Seeded ${initialFaqs.length} authoritative ServiceHub FAQs.`);
    return initialFaqs.length;
  }
}

export const faqService = new FAQService();
