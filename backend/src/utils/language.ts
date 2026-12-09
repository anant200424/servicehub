export type SupportedLanguage = 'hi' | 'en';

const ENGLISH_COMMON_WORDS = new Set([
  'the', 'is', 'in', 'at', 'of', 'on', 'for', 'to', 'and', 'a', 'an', 'with', 'from',
  'this', 'that', 'these', 'those', 'what', 'who', 'how', 'why', 'when', 'where', 'which',
  'can', 'could', 'should', 'would', 'will', 'you', 'your', 'my', 'me', 'we', 'our',
  'they', 'their', 'them', 'he', 'she', 'it', 'his', 'her', 'its', 'be', 'been', 'being',
  'have', 'has', 'had', 'do', 'does', 'did', 'done', 'explain', 'tell', 'show', 'book',
  'please', 'thanks', 'thank', 'about', 'service', 'services', 'help', 'price', 'rates',
  'booking', 'cost', 'theory', 'relativity', 'general', 'quantum', 'physics', 'paper', 'hi', 'hello', 'hey'
]);

const HINGLISH_WORDS = new Set([
  'kya', 'kaise', 'kyun', 'kyu', 'kab', 'kaha', 'kahan', 'kitna', 'kitne', 'kitni', 'kisne', 'kaun', 'kon', 'konsa', 'konsi', 'kisko', 'kisse',
  'banaya', 'banaye', 'banayaa', 'banane', 'banayein', 'batao', 'bataiye', 'samjhao', 'dikhao', 'dhundo', 'khojo', 'bhejo', 'bulao',
  'chahiye', 'chahie', 'chahye', 'mangta', 'hoga', 'hogi', 'honge', 'hain', 'hai', 'rahe', 'raha', 'rahi', 'karo', 'karein', 'karna', 'karni', 'karta', 'karti', 'karte', 'karwana', 'karwani', 'karunga', 'karenge', 'karoge', 'karwa',
  'sakta', 'sakti', 'sakte', 'sakenge', 'paani', 'bijli', 'pankha', 'safai', 'nal', 'kharab', 'theek', 'thik', 'achha', 'accha', 'achhi', 'achhe',
  'bhai', 'dost', 'madad', 'sahayata', 'jankari', 'pata', 'naam', 'kaam', 'rupaye', 'paisa', 'paise', 'kharcha',
  'meri', 'mera', 'mere', 'mujhe', 'mujhko', 'hume', 'humko', 'humara', 'aapka', 'aapki', 'aapke', 'apna', 'apne', 'apni', 'tum', 'tumhara', 'tumhe',
  'nahin', 'nahi', 'kripya', 'kripaya', 'dhanyawad', 'shukriya', 'namaste', 'namaskar', 'pranam', 'salaam', 'shama', 'maaf',
  'aaj', 'kal', 'parso', 'subah', 'shaam', 'dopahar', 'raat', 'wala', 'wali', 'wale', 'ka', 'ki', 'ke', 'ko', 'se', 'pe', 'par', 'mein', 'kuch',
  'saale', 'saala', 'kutta', 'kutte', 'kuttiya', 'kamina', 'kamine', 'harami', 'haramkhor', 'chutiya', 'chutiye', 'bhenchod', 'madarchod', 'gaand', 'gandu', 'bhosdike', 'suar', 'bakwaas', 'bakwas', 'bakchodi', 'gaali', 'loda', 'lauda', 'lund', 'randi', 'chor'
]);

/**
 * Detects whether the input text is in Hindi (Devanagari script or Hinglish/Romanized Hindi) or English.
 */
export function detectLanguage(text: string): SupportedLanguage {
  if (!text) return 'en';

  // 1. Devanagari script detection (Hindi characters: \u0900-\u097F)
  if (/[\u0900-\u097F]/.test(text)) {
    return 'hi';
  }

  // 2. Token-weighted Hinglish / English classification
  const tokens = text.toLowerCase().split(/[^a-zA-Z0-9]+/).filter(Boolean);
  let hiScore = 0;
  let enScore = 0;

  for (const t of tokens) {
    if (HINGLISH_WORDS.has(t)) {
      hiScore += 2;
    } else if (ENGLISH_COMMON_WORDS.has(t)) {
      enScore += 1;
    }
  }

  if (hiScore > 0 && hiScore >= enScore) {
    return 'hi';
  }
  if (hiScore > enScore) {
    return 'hi';
  }

  return 'en';
}
