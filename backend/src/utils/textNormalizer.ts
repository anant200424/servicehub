/**
 * ServiceHub Nova Production Text Normalization, Greeting, Typo Tolerance,
 * and Capability Boundary Guard.
 */

// Common English words with legitimate double letters
const VALID_DOUBLE_LETTER_WORDS = new Set([
  'book', 'cool', 'deep', 'free', 'good', 'need', 'room', 'look', 'feel', 'meet', 'keep',
  'door', 'floor', 'app', 'staff', 'off', 'all', 'will', 'call', 'well', 'full', 'pass',
  'less', 'glass', 'grass', 'class', 'issue', 'coffee', 'pizza', 'fuzzy', 'buzz', 'sunny',
  'funny', 'happy', 'carry', 'marry', 'hurry', 'sorry', 'worry', 'bottle', 'little', 'middle',
  'bubble', 'puddle', 'puzzle', 'slipper', 'rubber', 'copper', 'matter', 'better', 'letter',
  'butter', 'bitter', 'fitting', 'scrubbing', 'buffing', 'switch', 'clean', 'street'
]);

// Common service-domain typo map (preserves original intent)
const SERVICE_TYPO_MAP: Record<string, string> = {
  'plumbr': 'plumber',
  'plumer': 'plumber',
  'plambor': 'plumber',
  'electrican': 'electrician',
  'electrcian': 'electrician',
  'electritian': 'electrician',
  'electrisian': 'electrician',
  'cleanning': 'cleaning',
  'cleanig': 'cleaning',
  'clening': 'cleaning',
  'repir': 'repair',
  'repar': 'repair',
  'ripar': 'repair',
  'bok': 'book',
  'bookk': 'book',
  'buk': 'book',
  'servce': 'service',
  'servis': 'service',
  'sarvice': 'service',
  'servise': 'service',
  'kro': 'karo',
  'krdo': 'karo',
  'kar do': 'karo',
  'krna': 'karna',
  'chahiye': 'chahiye',
  'chaiye': 'chahiye',
  'chahye': 'chahiye',
  'tarikh': 'tarikh',
  'taarikh': 'tarikh',
  'tareekh': 'tarikh',
  'baje': 'baje',
  'baaje': 'baje',
};

// Known out-of-scope / unsupported domains on ServiceHub
export interface IUnsupportedDomain {
  pattern: RegExp;
  categoryKey: string;
  nameEn: string;
  nameHi: string;
}

export const UNSUPPORTED_DOMAINS: IUnsupportedDomain[] = [
  {
    pattern: /\b(car|bike|scooter|motorcycle|automobile|vehicle|tyre|tire|puncture|gaadi|gadi|vahan|honda|maruti|hyundai|mechanic|car wash|car service|car repair|bike service|bike repair)\b/i,
    categoryKey: 'automobile',
    nameEn: 'car and vehicle servicing',
    nameHi: 'कार व वाहन सर्विसिंग',
  },
  {
    pattern: /\b(flight|plane|airplane|airline|indigo|air india|train|railway|irctc|bus|redbus|boarding pass|pnr|flight ticket|train ticket|bus ticket)\b/i,
    categoryKey: 'travel_ticketing',
    nameEn: 'flight, train, and travel ticket booking',
    nameHi: 'फ्लाइट व ट्रेन टिकट बुकिंग',
  },
  {
    pattern: /\b(hotel|resort|motel|oyo|room booking|hotel booking|check-in|lodging)\b/i,
    categoryKey: 'hotel_lodging',
    nameEn: 'hotel and room reservations',
    nameHi: 'होटल व रूम बुकिंग',
  },
  {
    pattern: /\b(movie|cinema|theatre|theater|pvr|inox|show ticket|concert|event ticket)\b/i,
    categoryKey: 'entertainment',
    nameEn: 'movie and event ticket booking',
    nameHi: 'मूवी व इवेंट टिकट बुकिंग',
  },
  {
    pattern: /\b(food delivery|order food|swiggy|zomato|restaurant|table booking|pizza|burger|biryani|grocery delivery|blinkit|zepto)\b/i,
    categoryKey: 'food_dining',
    nameEn: 'food and grocery delivery',
    nameHi: 'फ़ूड व ग्रोसरी डिलीवरी',
  },
  {
    pattern: /\b(medicine|pharmacy|tablets|capsule|medical store|doctor appointment|hospital|clinic|prescription|chemist)\b/i,
    categoryKey: 'medicine_health',
    nameEn: 'medicine ordering and medical care',
    nameHi: 'दवाइयां और मेडिकल सेवाएं',
  },
  {
    pattern: /\b(buy laptop|buy mobile|buy phone|buy iphone|e-commerce|shopping|buy clothes|buy shoes|amazon|flipkart)\b/i,
    categoryKey: 'retail_shopping',
    nameEn: 'electronics and retail shopping',
    nameHi: 'इलेक्ट्रॉनिक्स व शॉपिंग',
  },
  {
    pattern: /\b(tax filing|itr|file taxes|apply loan|credit card|personal loan|insurance policy)\b/i,
    categoryKey: 'financial_legal',
    nameEn: 'banking, tax filing, and loans',
    nameHi: 'टैक्स फाइलिंग और बैंकिंग सेवाएं',
  },
];

/**
 * Normalizes elongated repeated characters (e.g., "hiiiiiii" -> "hi", "heyyyy" -> "hey", "helllllllo" -> "hello")
 * while preserving legitimate words like "cool", "book", "deep", etc.
 */
export function normalizeElongations(text: string): string {
  if (!text) return '';

  return text.split(/\s+/).map((word) => {
    // Retain symbols / numbers untouched
    if (/^[0-9₹$,.!? -]+$/.test(word)) return word;

    // Check if word has 3+ identical consecutive characters
    if (!/([a-zA-Z])\1{2,}/.test(word)) {
      return word;
    }

    // Try reducing 3+ repetitions to 2 first (to see if it forms a known word like "cool", "book", "deep")
    const twoLetters = word.replace(/([a-zA-Z])\1{2,}/g, '$1$1');
    const lowerTwo = twoLetters.toLowerCase();
    if (VALID_DOUBLE_LETTER_WORDS.has(lowerTwo)) {
      return twoLetters;
    }

    // Otherwise reduce to 1 character (e.g. "heyyyy" -> "hey", "hiiii" -> "hi", "namasteeee" -> "namaste")
    // Exception: If the original word was "hellllllllo", collapsing to 2 yields "hello" which is a greeting!
    if (lowerTwo.includes('hello')) return twoLetters;
    if (lowerTwo.includes('good')) return twoLetters;

    return word.replace(/([a-zA-Z])\1{2,}/g, '$1');
  }).join(' ');
}

/**
 * Normalizes input text: trims, lowercases safely, resolves typos and character elongations.
 */
export function normalizeUserText(input: string): string {
  if (!input) return '';

  // 1. Unicode normalization and strip zero-width characters
  let clean = input.normalize('NFKC').replace(/[\u200B-\u200D\uFEFF]/g, '').trim();

  // 2. Reduce repeated characters
  clean = normalizeElongations(clean);

  // 3. Typo replacement on a token-by-token basis
  const tokens = clean.split(/\s+/);
  const correctedTokens = tokens.map((t) => {
    const rawLower = t.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (SERVICE_TYPO_MAP[rawLower]) {
      return SERVICE_TYPO_MAP[rawLower];
    }
    return t;
  });

  return correctedTokens.join(' ');
}

export interface IGreetingAnalysis {
  isGreeting: boolean;
  hasRemainingRequest: boolean;
  remainingText: string;
  greetingToken?: string;
}

const GREETING_TOKENS = new Set([
  'hi', 'hii', 'hiii', 'hie', 'hy', 'hello', 'helo', 'helllo', 'hallo', 'hlo', 'hlw', 'alo',
  'hey', 'heyy', 'heyyy', 'heyyyy', 'heya', 'hye', 'hyee',
  'namaste', 'namastee', 'namastey', 'namaskar', 'namaskaram', 'pranam', 'pranaam', 'salaam', 'salam',
  'ram ram', 'radhe radhe', 'jai shree krishna',
  'good morning', 'good afternoon', 'good evening', 'good night', 'good day', 'gm', 'gn',
  'yo', 'howdy', 'sup', 'wassup', 'whatsup', 'whats up'
]);

const DEVANAGARI_GREETINGS = [
  'नमस्ते', 'नमस्कार', 'प्रणाम', 'हेलो', 'हाय', 'हलो', 'सुप्रभात', 'शुभ संध्या', 'शुभ दोपहर', 'राधे राधे', 'राम राम'
];

/**
 * Analyzes whether text contains a greeting, and whether a service request is attached.
 * Example: "helo plumber book karo" -> isGreeting: true, hasRemainingRequest: true, remainingText: "plumber book karo"
 */
export function parseGreeting(text: string): IGreetingAnalysis {
  const normalized = normalizeUserText(text).trim();
  if (!normalized) {
    return { isGreeting: false, hasRemainingRequest: false, remainingText: '' };
  }

  // 1. Devanagari Hindi greeting check
  for (const dg of DEVANAGARI_GREETINGS) {
    if (normalized.startsWith(dg)) {
      const remaining = normalized.slice(dg.length).replace(/^[,\s.!?]+/, '').trim();
      return {
        isGreeting: true,
        hasRemainingRequest: remaining.length > 2,
        remainingText: remaining,
        greetingToken: dg,
      };
    }
  }

  // 2. English / Hinglish check
  const lower = normalized.toLowerCase().replace(/[!?.,;]+$/, '').trim();

  // Check multi-word greetings first (e.g., "good morning", "whats up")
  for (const g of GREETING_TOKENS) {
    if (g.includes(' ') && lower.startsWith(g)) {
      const remaining = lower.slice(g.length).replace(/^[,\s.!?]+/, '').trim();
      return {
        isGreeting: true,
        hasRemainingRequest: remaining.length > 2,
        remainingText: remaining,
        greetingToken: g,
      };
    }
  }

  // Check single-word greetings
  const words = lower.split(/\s+/);
  const firstWord = words[0];
  if (GREETING_TOKENS.has(firstWord) || /^(h+[e|a]+l+o+|h+i+|h+e+y+|h+l+o+|h+y+e+|namast[a-z]*)$/i.test(firstWord)) {
    const remaining = words.slice(1).join(' ').trim();
    return {
      isGreeting: true,
      hasRemainingRequest: remaining.length > 2,
      remainingText: remaining,
      greetingToken: firstWord,
    };
  }

  return { isGreeting: false, hasRemainingRequest: false, remainingText: normalized };
}

/**
 * Checks if a requested service belongs to an unsupported or out-of-scope domain.
 */
export function checkUnsupportedDomain(text: string): IUnsupportedDomain | null {
  const normalized = normalizeUserText(text).toLowerCase();
  for (const domain of UNSUPPORTED_DOMAINS) {
    if (domain.pattern.test(normalized)) {
      return domain;
    }
  }
  return null;
}
