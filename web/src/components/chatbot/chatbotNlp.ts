import { 
  SERVICE_CATEGORIES_KNOWLEDGE, 
  POLICY_AND_FAQ_KNOWLEDGE, 
  KnowledgeItem 
} from './chatbotKnowledge.js';

export type DetectedLang = 'en' | 'hinglish' | 'hi';

// Detect whether user wrote in English, Hinglish, or Devanagari Hindi
export function detectLanguage(rawText: string): DetectedLang {
  const text = (rawText || '').trim();
  if (!text) return 'en';

  // 1. Devanagari script detection
  if (/[\u0900-\u097F]/.test(text)) {
    return 'hi';
  }

  // 2. Hinglish markers
  const lower = text.toLowerCase();
  const hinglishMarkers = new Set([
    'kya', 'kaise', 'karo', 'karna', 'karwana', 'karwa', 'de', 'do', 'hoga', 'hogi', 'honge',
    'hai', 'hain', 'ho', 'tha', 'thi', 'the', 'batao', 'sahayata', 'jankari', 'chahie', 'chahiye',
    'bhai', 'bro', 'namaste', 'pranam', 'salaam', 'sunno', 'mera', 'meri', 'mere', 'apna', 'apne', 'apni',
    'aap', 'aapka', 'aapki', 'aapke', 'tum', 'tumhara', 'tumhe', 'kitna', 'kitne', 'kitni',
    'kaha', 'shahar', 'safai', 'nal', 'bijli', 'pankha', 'kharcha', 'paisa', 'paise', 'rupaye',
    'theek', 'thik', 'kharab', 'wala', 'wali', 'wale', 'mein', 'me', 'se', 'ko', 'par', 'pe',
    'kaun', 'konsa', 'kuch', 'bhi', 'bahut', 'bohot', 'nahi', 'nahin', 'hume', 'humara', 'chalo',
    'aao', 'aayega', 'aayegi', 'lagta', 'lagti', 'rakho', 'dena', 'dijiye', 'kijiye',
    'kisne', 'banaya', 'banaye', 'banayaa', 'anant', 'kon', 'karte', 'karta', 'karti',
    'sakte', 'sakta', 'sakti', 'accha', 'achha', 'achhi', 'bolo', 'bol', 'bataye',
    'jankari', 'pata', 'karein', 'maaf', 'shama', 'mujhko', 'kisko',
    'saale', 'saala', 'kutta', 'kutte', 'kuttiya', 'kamina', 'kamine', 'harami', 'haramkhor', 'chutiya', 'chutiye', 'bhenchod', 'madarchod', 'gaand', 'gandu', 'bhosdike', 'suar', 'bakwaas', 'bakwas', 'bakchodi', 'gaali', 'loda', 'lauda', 'lund', 'randi', 'chor'
  ]);

  const words = lower.split(/[^a-zA-Z0-9]+/).filter(Boolean);
  let hinglishCount = 0;
  for (const w of words) {
    if (hinglishMarkers.has(w)) {
      hinglishCount++;
    }
  }

  // If even one strong Hinglish marker exists, treat as Hinglish
  if (hinglishCount >= 1) {
    return 'hinglish';
  }

  return 'en';
}

// Normalizes text by lowercasing, trimming, and reducing repeated characters
export function normalizeText(text: string): string {
  if (!text) return '';
  return text
    .toLowerCase()
    .trim()
    .replace(/(.)\1{2,}/g, '$1') // Reduce 3+ consecutive identical letters ('hellooo' -> 'hello')
    .replace(/[^\w\s₹/-\u0900-\u097F]/gu, ' ') // Preserve Devanagari Hindi characters, ₹ and hyphen
    .replace(/\s+/g, ' ')
    .trim();
}

// Levenshtein distance implementation
export function levenshteinDistance(s1: string, s2: string): number {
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
        dp[i][j] = 1 + Math.min(
          dp[i - 1][j],     // deletion
          dp[i][j - 1],     // insertion
          dp[i - 1][j - 1]  // substitution
        );
      }
    }
  }
  return dp[m][n];
}

// Similarity ratio between 0.0 and 1.0
export function similarityRatio(s1: string, s2: string): number {
  if (s1 === s2) return 1.0;
  if (!s1 || !s2) return 0.0;
  const distance = levenshteinDistance(s1, s2);
  const maxLen = Math.max(s1.length, s2.length);
  return 1 - distance / maxLen;
}

// Common vocabulary whitelist to prevent false gibberish
const LEGITIMATE_VOCABULARY = new Set([
  // English words
  'hi', 'hello', 'hey', 'greetings', 'morning', 'afternoon', 'evening', 'help', 'service', 'services',
  'who', 'are', 'you', 'what', 'provide', 'do', 'can', 'about', 'how', 'much', 'price', 'rates', 'cost',
  'book', 'booking', 'order', 'plumber', 'electrician', 'ac', 'cleaning', 'haircut', 'salon', 'repair',
  'warranty', 'guarantee', 'charge', 'charges', 'contact', 'number', 'phone', 'support', 'cancel',
  // Hinglish words
  'namaste', 'pranam', 'bhai', 'bro', 'sir', 'madam', 'kaise', 'kya', 'kaha', 'kab', 'chahiye',
  'nal', 'bijli', 'pankha', 'safai', 'dadhi', 'shahar', 'paisa', 'rupaye', 'batao', 'jankari'
]);

// Keyboard walk patterns
const KEYBOARD_WALK_PATTERNS = [
  'qwerty', 'asdfgh', 'zxcvbn', 'qazwsx', 'edcrfv', 'tgbyhn',
  'yuiop', 'hjkl', 'bnm', 'poiuyt', 'lkjhgf', 'mnbvc',
  '123456', '654321', 'abcdef'
];

// Check if message is a Greeting
export function isGreeting(text: string): boolean {
  const raw = (text || '').trim();
  if (!raw) return false;

  // Devanagari Hindi Greetings
  if (/[\u0900-\u097F]/.test(raw)) {
    const hindiGreetings = ['नमस्ते', 'नमस्कार', 'प्रणाम', 'हेलो', 'हाय', 'हलो', 'सुप्रभात', 'शुभ संध्या', 'राधे राधे', 'राम राम'];
    if (hindiGreetings.some(h => raw.includes(h))) {
      return true;
    }
  }

  const norm = normalizeText(raw);
  if (!norm) return false;

  const greetingExact = [
    'hi', 'hii', 'hiii', 'hie', 'hy', 'hello', 'helo', 'helllo', 'hallo', 'hlo', 'hlw',
    'hey', 'heyy', 'heyyy', 'heya', 'namaste', 'pranam', 'salaam', 'adaab', 'halo', 'yo',
    'good morning', 'good afternoon', 'good evening', 'good day', 'greetings',
    'sunno', 'bhai', 'bro', 'ram ram', 'radhe radhe', 'kem cho', 'vanakkam', 'sup', 'whats up'
  ];

  if (greetingExact.includes(norm)) return true;

  // Conversational greeting phrases
  const greetingPhrases = [
    'good morning', 'good afternoon', 'good evening',
    'namaste', 'namaskar', 'pranam', 'salaam', 'ram ram', 'radhe radhe', 'kem cho'
  ];
  for (const phrase of greetingPhrases) {
    if (norm.includes(phrase)) return true;
  }

  // Single word starting with greeting
  const firstWord = norm.split(' ')[0];
  if (['hi', 'hello', 'hey', 'namaste', 'pranam', 'halo', 'yo'].includes(firstWord) && norm.split(' ').length <= 4) {
    return true;
  }

  // Fuzzy check for greetings
  for (const g of greetingExact) {
    if (similarityRatio(norm, g) >= 0.8) {
      return true;
    }
  }

  return false;
}

// Check if message is pure gibberish
export function isGibberish(rawText: string): boolean {
  const text = rawText.trim();
  if (!text) return false;

  // Devanagari Hindi text is NEVER gibberish!
  if (/[\u0900-\u097F]/.test(text)) {
    return false;
  }

  const norm = normalizeText(text);
  const words = norm.split(' ').filter(w => w.length > 0);

  // If ANY word is in our legitimate vocabulary, NOT gibberish!
  for (const word of words) {
    if (LEGITIMATE_VOCABULARY.has(word)) return false;

    for (const legit of LEGITIMATE_VOCABULARY) {
      if (word.length >= 3 && legit.length >= 3 && similarityRatio(word, legit) >= 0.8) {
        return false;
      }
    }
  }

  // Character repetition check ('aaaaaa', 'zzzzzzz')
  if (/(.)\1{4,}/.test(text.toLowerCase())) {
    return true;
  }

  // Only special symbols
  if (/^[^a-zA-Z0-9\s]+$/.test(text)) {
    return true;
  }

  // Keyboard walk patterns
  const lowerClean = text.toLowerCase().replace(/[^a-z0-9]/g, '');
  if (lowerClean.length >= 4) {
    for (const pattern of KEYBOARD_WALK_PATTERNS) {
      if (lowerClean.includes(pattern) || pattern.includes(lowerClean)) {
        return true;
      }
    }
  }

  // Consonant clusters (5+ consecutive consonants without vowel)
  const consecutiveConsonants = /[^aeiouy\s\d]{5,}/i;
  if (consecutiveConsonants.test(text) && !text.toLowerCase().includes('length') && !text.toLowerCase().includes('switch')) {
    return true;
  }

  return false;
}

export interface MatchResult {
  match: KnowledgeItem | null;
  confidence: number;
  isGreeting: boolean;
  isWellBeingQuery?: boolean;
  isStatusQuery?: boolean;
  isCreatorQuery?: boolean;
  isAbuseQuery?: boolean;
  isGibberish: boolean;
  isIdentityQuery: boolean;
  isServicesListQuery: boolean;
  language: DetectedLang;
  suggestedCategories?: KnowledgeItem[];
}

// All knowledge entries combined
const ALL_KNOWLEDGE: KnowledgeItem[] = [
  ...SERVICE_CATEGORIES_KNOWLEDGE,
  ...POLICY_AND_FAQ_KNOWLEDGE,
];

// Check if message contains abusive or offensive vocabulary
export function isAbusive(text: string): boolean {
  const raw = (text || '').trim();
  if (!raw) return false;

  const hindiAbusive = [
    'कुत्ता', 'कुत्ते', 'कुतिया', 'कमीना', 'कमीने', 'हरामी', 'हरामखोर', 'चूतिया', 'चूतिये',
    'मादरचोद', 'बहनचोद', 'भेनचोद', 'गांड', 'गाण्ड', 'लौड़ा', 'लौंडे', 'लंड', 'भोसड़ी',
    'भोसडीके', 'रांड', 'रंडी', 'सूअर', 'गधा', 'गधे', 'साला', 'साले', 'बकवास', 'बकचोदी', 'गाली',
  ];
  if (hindiAbusive.some((term) => raw.includes(term))) {
    return true;
  }

  const cleanRoman = raw.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
  const abusivePatterns = [
    /\b(fuck|fucking|fucker|fck|shit|bitch|bitches|asshole|assholes|bastard|cunt|dick|pussy|slut|whore)\b/i,
    /\b(idiot|idiots|moron|morons|stupid|loser|retard|scam|fraud|scammer|cheat|cheater|chor|thief)\b/i,
    /\b(chutiya|chutiye|chutya|madarchod|mc|bhenchod|bc|behenchod|gaand|gand|gandu|harami|haramkhor)\b/i,
    /\b(kutta|kutte|kuttiya|kamina|kamine|lauda|loda|lund|bhosadi|bhosdike|bhosadike|randi|suar|saale|saala|bakwaas|bakwas|bakchodi)\b/i,
  ];

  return abusivePatterns.some((regex) => regex.test(cleanRoman));
}

// Main NLP & Fuzzy Intent Matching Engine with Language-Aware Routing
export function findBestResponse(query: string): MatchResult {
  const trimmed = query.trim();
  const lang = detectLanguage(trimmed);

  if (!trimmed) {
    return {
      match: null,
      confidence: 0,
      isGreeting: false,
      isGibberish: false,
      isIdentityQuery: false,
      isServicesListQuery: false,
      language: lang,
    };
  }

  // 0. Abuse & Profanity Check (Immediate respectful defense response)
  if (isAbusive(trimmed)) {
    return {
      match: null,
      confidence: 1.0,
      isGreeting: false,
      isAbuseQuery: true,
      isGibberish: false,
      isIdentityQuery: false,
      isServicesListQuery: false,
      language: lang,
    };
  }

  const normQuery = normalizeText(trimmed);

  // 1. Well-Being Query Check ("क्या हाल है भाई", "कैसे हो", "kaise ho", "how are you")
  const wellBeingDevanagari = ['हाल', 'कैसे हो', 'कैसी हो', 'कैसे हैं', 'कैसी हैं', 'सब ठीक', 'सब कैसा'];
  const wellBeingRoman = ['kya haal', 'kaise ho', 'how are you', 'how r u', 'how do you do', 'sab badiya', 'sab theek'];
  if (
    wellBeingDevanagari.some(w => trimmed.includes(w)) ||
    wellBeingRoman.some(w => normQuery.includes(w))
  ) {
    return {
      match: null,
      confidence: 1.0,
      isGreeting: true,
      isWellBeingQuery: true,
      isGibberish: false,
      isIdentityQuery: false,
      isServicesListQuery: false,
      language: lang,
    };
  }

  // 2. Status / Activity Query Check ("क्या कर रहे हो", "what are you doing", "kya kar rahe ho")
  const statusDevanagari = ['क्या कर रहे', 'क्या कर रही', 'क्या चल रहा', 'और बताओ'];
  const statusRoman = ['what are you doing', 'what r u doing', 'kya kar rahe', 'kya kr rhe', 'kya chal raha'];
  if (
    statusDevanagari.some(s => trimmed.includes(s)) ||
    statusRoman.some(s => normQuery.includes(s))
  ) {
    return {
      match: null,
      confidence: 1.0,
      isGreeting: true,
      isStatusQuery: true,
      isGibberish: false,
      isIdentityQuery: false,
      isServicesListQuery: false,
      language: lang,
    };
  }

  // 2b. Creator / Developer Query Check ("किसने बनाया", "who made you", "kisne banaya hai", "who created you")
  const creatorDevanagari = ['किसने बनाया', 'किसने विकसित', 'किसने तैयार', 'किसका बॉट', 'किसने बनाया है', 'कौन बनाया', 'अनंत'];
  const creatorTriggers = [
    'who made you', 'who created you', 'who developed you', 'who built you', 'who is your developer',
    'who is your creator', 'who designed you', 'who programmed you', 'kisne banaya', 'kisne banaya hai',
    'tumhe kisne banaya', 'aapko kisne banaya', 'servicehub kisne banaya', 'kisne create kiya',
    'kisne develop kiya', 'creator kaun hai', 'creator kon hai', 'developer kaun hai', 'developer kon hai',
    'who made servicehub', 'anant'
  ];
  if (
    creatorDevanagari.some(c => trimmed.includes(c)) ||
    creatorTriggers.some(c => normQuery === c || normQuery.includes(c) || similarityRatio(normQuery, c) >= 0.85)
  ) {
    return {
      match: null,
      confidence: 1.0,
      isGreeting: false,
      isCreatorQuery: true,
      isGibberish: false,
      isIdentityQuery: false,
      isServicesListQuery: false,
      language: lang,
    };
  }

  // 3. Identity Query Check ("who are you", "tum kaun ho", "aap kaun ho", "तुम कौन हो", "what is servicehub")
  const identityTriggers = [
    'who are you', 'what is servicehub', 'who is servicehub', 'tell me about yourself',
    'about you', 'introduce yourself', 'tum kaun ho', 'tum kon ho', 'aap kaun ho',
    'servicehub kya hai', 'apne baare me batao', 'kya kaam karte ho', 'who r u',
    'तुम कौन हो', 'आप कौन हैं', 'आप कौन हो'
  ];
  for (const idTrig of identityTriggers) {
    if (normQuery === idTrig || normQuery.includes(idTrig) || trimmed.includes(idTrig) || similarityRatio(normQuery, idTrig) >= 0.85) {
      const whoMatch = ALL_KNOWLEDGE.find(k => k.id === 'who_are_you') || null;
      return {
        match: whoMatch,
        confidence: 1.0,
        isGreeting: false,
        isGibberish: false,
        isIdentityQuery: true,
        isServicesListQuery: false,
        language: lang,
      };
    }
  }

  // 4. Services List Query Check ("what services do you provide", "what service provide you", "कौन सी सर्विस प्रोवाइड कर रहे हो")
  const servicesListTriggers = [
    'what services do you provide', 'what service provide you', 'what services do you have',
    'what services are available', 'services list', 'list of services', 'available services',
    'what work do you do', 'what can you do for me', 'kaunsi service provide karte ho',
    'kya kya service dete ho', 'services ki list', 'konsi service hai', 'kya service provide karte ho',
    'कौन सी सर्विस', 'कौनसी सर्विस', 'तुम क्या क्या करते हो', 'तुम क्या करते हो', 'सर्विस लिस्ट'
  ];
  for (const sTrig of servicesListTriggers) {
    if (normQuery === sTrig || normQuery.includes(sTrig) || trimmed.includes(sTrig) || similarityRatio(normQuery, sTrig) >= 0.82) {
      const sListMatch = ALL_KNOWLEDGE.find(k => k.id === 'services_list') || null;
      return {
        match: sListMatch,
        confidence: 1.0,
        isGreeting: false,
        isGibberish: false,
        isIdentityQuery: false,
        isServicesListQuery: true,
        language: lang,
      };
    }
  }

  // 5. Greeting check
  if (isGreeting(trimmed)) {
    return {
      match: null,
      confidence: 1.0,
      isGreeting: true,
      isGibberish: false,
      isIdentityQuery: false,
      isServicesListQuery: false,
      language: lang,
    };
  }

  // 6. Gibberish check
  if (isGibberish(trimmed)) {
    return {
      match: null,
      confidence: 0,
      isGreeting: false,
      isGibberish: true,
      isIdentityQuery: false,
      isServicesListQuery: false,
      language: lang,
      suggestedCategories: SERVICE_CATEGORIES_KNOWLEDGE.slice(0, 4),
    };
  }

  // 5. Keyword & Fuzzy Intent Matching across Knowledge Base
  const queryTokens = normQuery.split(' ').filter(Boolean);
  let bestMatch: KnowledgeItem | null = null;
  let highestScore = 0;

  for (const item of ALL_KNOWLEDGE) {
    let score = 0;
    const allKeywords = [...item.keywords, ...item.hinglishKeywords];

    // Whole title check
    if (normQuery.includes(item.title.toLowerCase())) {
      score += 0.85;
    }

    // Check each keyword
    for (const kw of allKeywords) {
      const normKw = normalizeText(kw);

      if (normQuery === normKw) {
        score += 1.0;
        break;
      } else if (normQuery.includes(normKw)) {
        score += normKw.includes(' ') ? 0.8 : 0.55;
      } else {
        // Token by token fuzzy match
        for (const token of queryTokens) {
          if (token.length >= 3 && normKw.length >= 3) {
            const sim = similarityRatio(token, normKw);
            if (sim >= 0.82) {
              score += sim * 0.45;
            }
          }
        }
      }
    }

    if (score > highestScore) {
      highestScore = score;
      bestMatch = item;
    }
  }

  // Threshold check
  if (highestScore >= 0.38 && bestMatch) {
    return {
      match: bestMatch,
      confidence: Math.min(highestScore, 1.0),
      isGreeting: false,
      isGibberish: false,
      isIdentityQuery: false,
      isServicesListQuery: false,
      language: lang,
    };
  }

  // Unrecognized legitimate query fallback
  return {
    match: null,
    confidence: highestScore,
    isGreeting: false,
    isGibberish: false,
    isIdentityQuery: false,
    isServicesListQuery: false,
    language: lang,
  };
}
