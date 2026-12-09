import type { ActionButton } from './chatbotKnowledge.js';
export type { ActionButton };

export interface ConfirmationCardData {
  actionId: string;
  title: string;
  totalAmount?: number;
  scheduledDate?: string;
  items?: Array<{ label: string; value: string }>;
}

export interface BookingCardData {
  bookingNumber: string;
  serviceName: string;
  providerName: string;
  scheduledDate: string;
  scheduledTimeSlot: string;
  totalAmount: number;
  completionOtp: string;
  status: string;
}

export interface PaymentCardData {
  orderId: string;
  amount: number;
  currency: string;
  keyId: string;
  bookingNumber: string;
  bookingId: string;
}

export interface ServiceCardData {
  serviceId: string;
  name: string;
  price: number;
  durationMinutes: number;
  rating: number;
  reviewCount: number;
  category: string;
  description?: string;
  imageUrl?: string;
}

export interface AuthPromptCardData {
  title: string;
  message: string;
  serviceId?: string;
  serviceName?: string;
}

export interface BookingWorkflowCardData {
  step: 'DATE_TIME' | 'ADDRESS' | 'SUMMARY';
  serviceId: string;
  serviceName: string;
  basePrice: number;
  providerName?: string;
  providerId?: string;
  availableDates: Array<{ label: string; date: string }>;
  availableSlots: string[];
  selectedDate: string;
  selectedSlot: string;
  selectedAddressId?: string;
  addresses?: Array<{ id: string; label: string; street: string; city: string; isDefault: boolean }>;
  summary?: {
    basePrice: number;
    platformFee: number;
    tax: number;
    totalAmount: number;
  };
  actionId?: string;
}

export interface ChatMessage {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  timestamp: string;
  actions?: ActionButton[];
  sources?: Array<{
    documentId?: string;
    documentName: string;
    page?: number;
    chunkIndex?: number;
    score?: number;
    title?: string;
  }>;
  route?: string;
  latencyMs?: {
    totalMs?: number;
    faqMs?: number;
    qdrantMs?: number;
    llmMs?: number;
  };
  isGibberishResponse?: boolean;
  confirmationCard?: ConfirmationCardData;
  bookingCard?: BookingCardData;
  paymentCard?: PaymentCardData;
  serviceCard?: ServiceCardData;
  authPromptCard?: AuthPromptCardData;
  bookingWorkflowCard?: BookingWorkflowCardData;
}

export const HINDI_SUGGESTIONS = [
  '📦 ट्रैकिंग',
  '💰 दरें व मूल्य',
  '❓ कैसे बुक करें?',
  '🔄 समय बदलें',
  '💳 रिफंड स्थिति',
  '🎧 सपोर्ट टीम',
];

export const ENGLISH_SUGGESTIONS = [
  '📦 Track Booking',
  '💰 Rates & Pricing',
  '❓ How to Book',
  '🔄 Reschedule',
  '💳 Refund Status',
  '🎧 Contact Support',
];

export const formatCleanSourceTitle = (name?: string): string => {
  if (!name) return 'Official Service Directory';
  if (
    name.includes('SERVICEHUB_ENTERPRISE_MASTER_KNOWLEDGE') ||
    name.includes('MASTER_KNOWLEDGE') ||
    name.toLowerCase().includes('rate standards') ||
    name.includes('**') ||
    name.includes('₹') ||
    name.includes('Duration') ||
    name.length > 55
  ) {
    return 'Official Service & Rate Standards';
  }
  if (name.includes('POLICY') || name.includes('TRUST') || name.toLowerCase().includes('safety policy')) {
    return 'ServiceHub Trust & Safety Policy';
  }
  if (name.includes('FAQ') || name.toLowerCase().includes('guidelines')) {
    return 'Customer Service Guidelines';
  }
  return name.replace(/\.(md|pdf|txt)$/i, '').replace(/_/g, ' ').trim();
};

export const getWelcomeMessage = (lang: string): ChatMessage => ({
  id: 'welcome-msg',
  sender: 'bot',
  text:
    lang === 'hi'
      ? 'नमस्ते! 👋 मैं **Nova** हूं, आपकी 24/7 सर्विस सहायक।\nआज मैं आपकी क्या मदद कर सकती हूं?'
      : "Hi there! 👋 I'm **Nova**, your 24/7 ServiceHub assistant.\nHow can I help you today?",
  timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  actions:
    lang === 'hi'
      ? [
          { label: '📦 बुकिंग ट्रैक करें', query: 'Where is my booking?' },
          { label: '❄️ एसी रिपेयर', query: 'एसी रिपेयर सर्विस चाहिए', route: 'services', params: { category: 'ac-repair' } },
          { label: '🧹 डीप क्लीनिंग', query: 'क्लीनिंग सर्विस चाहिए', route: 'services', params: { category: 'cleaning' } },
          { label: '⚡ इलेक्ट्रीशियन', query: 'इलेक्ट्रिशियन सर्विस चाहिए', route: 'services', params: { category: 'electrician' } },
          { label: '💳 रिफंड स्थिति', query: 'Refund policy and status' },
          { label: '💰 दरें व मूल्य', query: 'सेवाओं की दरें और कीमतें क्या हैं?' },
        ]
      : [
          { label: '📦 Track Booking', query: 'Where is my booking?' },
          { label: '❄️ AC Service', query: 'Need AC service', route: 'services', params: { category: 'ac-repair' } },
          { label: '🧹 Deep Cleaning', query: 'Need cleaning service', route: 'services', params: { category: 'cleaning' } },
          { label: '⚡ Electrician', query: 'Need electrician', route: 'services', params: { category: 'electrician' } },
          { label: '💳 Refund Status', query: 'Refund policy and status' },
          { label: '💰 Rates & Pricing', query: 'What are your rates and pricing?' },
        ],
});

export const IN_CHAT_SERVICES = [
  {
    id: 'srv_plumb_1',
    name: 'Leak Detection & Pipe Repair',
    nameHi: 'पाइप लीकेज व ड्रेन रिपेयर',
    category: 'plumbing',
    price: 499,
    rating: 4.9,
    reviews: 210,
    duration: '45 mins',
    icon: '💧',
    desc: 'Complete inspection of leaking joints, concealed pipes, and pressure valves with ₹10,000 guarantee.',
    descHi: 'पाइप लीकेज, जॉइंट्स और प्रेशर वाल्व की संपूर्ण जांच और ₹10,000 गारंटी के साथ रिपेयर।',
  },
  {
    id: 'srv_plumb_2',
    name: 'Tap & Shower Replacement',
    nameHi: 'नल व शॉवर इंस्टॉलेशन',
    category: 'plumbing',
    price: 299,
    rating: 4.8,
    reviews: 140,
    duration: '30 mins',
    icon: '🚿',
    desc: 'High-precision fixture replacement, mixer valve fixing, and water flow optimization.',
    descHi: 'नल, मिक्सर और शॉवर की सटीक फिटिंग और पानी के बहाव का सुधार।',
  },
  {
    id: 'srv_elec_1',
    name: 'Switchboard & Socket Repair',
    nameHi: 'स्विचबोर्ड व सॉकेट रिपेयर',
    category: 'electrician',
    price: 349,
    rating: 4.9,
    reviews: 185,
    duration: '35 mins',
    icon: '⚡',
    desc: 'Fix short-circuits, sparking plugs, MCB tripping, and modular switches.',
    descHi: 'शॉर्ट-सर्किट, स्पार्किंग सॉकेट, ट्रिपिंग एमसीबी और मॉड्यूलर स्विच की त्वरित मरम्मत।',
  },
  {
    id: 'srv_elec_2',
    name: 'Ceiling Fan & Light Installation',
    nameHi: 'पंखे व फैंसी लाइट इंस्टॉलेशन',
    category: 'electrician',
    price: 249,
    rating: 4.8,
    reviews: 160,
    duration: '30 mins',
    icon: '💡',
    desc: 'Safe mounting of heavy ceiling fans, chandeliers, spotlights, and aesthetic LEDs.',
    descHi: 'छत के पंखे, झूमर और एलईडी लाइट्स की सुरक्षित और मजबूत फिटिंग।',
  },
  {
    id: 'srv_ac_1',
    name: 'AC Jet Cleaning & Foam Wash',
    nameHi: 'एसी जेट क्लीनिंग व सर्विस',
    category: 'ac-repair',
    price: 699,
    rating: 4.9,
    reviews: 320,
    duration: '60 mins',
    icon: '❄️',
    desc: 'High-pressure water pump foam cleaning, filter disinfection, and 2x cooling boost.',
    descHi: 'हाई-प्रेशर वाटर पंप और एंटी-बैक्टीरियल फोम वॉश, 2 गुना बेहतर कूलिंग के साथ।',
  },
  {
    id: 'srv_clean_1',
    name: 'Full Home Deep Cleaning',
    nameHi: 'पूरे घर की डीप सफाई',
    category: 'cleaning',
    price: 1499,
    rating: 4.9,
    reviews: 450,
    duration: '180 mins',
    icon: '🧹',
    desc: 'Industrial floor scrubbing, wall dusting, bathroom descaling, and kitchen degreasing.',
    descHi: 'फ्लोर स्क्रबिंग, किचन डीग्रीजिंग, बाथरूम डिस्टेनिंग और सैनिटाइजेशन।',
  },
  {
    id: 'srv_app_1',
    name: 'Washing Machine Repair',
    nameHi: 'वाशिंग मशीन मरम्मत',
    category: 'appliances',
    price: 499,
    rating: 4.8,
    reviews: 95,
    duration: '50 mins',
    icon: '🔌',
    desc: 'Drum spinning issues, water drainage failure, motor vibration fix for front & top loads.',
    descHi: 'ड्रम रोटेशन, मोटर वाइब्रेशन और ड्रेन पाइप की संपूर्ण सर्विसिंग।',
  },
];
