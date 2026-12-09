export interface ActionButton {
  label: string;
  route?: string;
  params?: any;
  actionType?: 'navigate' | 'ask' | 'external';
  query?: string;
}

export interface KnowledgeItem {
  id: string;
  category: 'service' | 'booking' | 'guarantee' | 'pricing' | 'verification' | 'policy' | 'support' | 'general';
  title: string;
  keywords: string[];
  hinglishKeywords: string[];
  answer: string; // default / fallback
  answerEn?: string; // High-level professional English
  answerHinglish?: string; // Polite, Courteous Hinglish
  answerHi?: string; // Natural simple Hindi Mode
  actions?: ActionButton[];
}

export const INITIAL_SUGGESTIONS = [
  'Book Plumber',
  'Electrician',
  'AC Cleaning',
  'Deep Cleaning',
  'Check Rates',
  'How to Book',
];

export const SERVICE_CATEGORIES_KNOWLEDGE: KnowledgeItem[] = [
  {
    id: 'plumbing',
    category: 'service',
    title: 'Plumbing Services',
    keywords: ['plumber', 'plumbing', 'pipe', 'leak', 'drain', 'tap', 'toilet', 'flush', 'water tank', 'geyser', 'sink', 'motor', 'pipe leakage'],
    hinglishKeywords: ['nal', 'tonti', 'toti', 'pani', 'paani', 'leakage', 'nal thik', 'plmbr', 'tanki', 'motor kharab', 'geyser repair', 'bathroom leak', 'nal lagana'],
    answer: 'Our certified plumbers handle pipe leaks (₹499), tap/mixer repairs (₹299), and drain declogging (₹399). All jobs include a 30-day service warranty.',
    answerEn: 'Our certified plumbers handle pipe leaks (₹499), tap/mixer repairs (₹299), and drain declogging (₹399). All jobs include a 30-day service warranty.',
    answerHinglish: 'Humare certified plumbers leak repair (₹499), tap fixing (₹299), aur drain declogging (₹399) karte hain. Har service par 30-day guarantee milti hai.',
    actions: [
      { label: 'Book Plumber', route: 'services', params: { category: 'plumbing' } },
      { label: 'View Pricing', route: 'services', params: { category: 'plumbing' } },
    ],
  },
  {
    id: 'electrician',
    category: 'service',
    title: 'Electrician & Wiring',
    keywords: ['electrician', 'electric', 'wiring', 'switchboard', 'mcb', 'fuse', 'short circuit', 'fan', 'light', 'inverter', 'socket'],
    hinglishKeywords: ['bijli', 'bijliwala', 'electrisian', 'pankha', 'switch board', 'current', 'short circuit', 'mcb trip', 'bulb', 'choke', 'light fitting'],
    answer: 'Licensed electricians arrive in 60 minutes for switchboard repair (₹349), MCB trip diagnostics (₹399), and fan installation (₹199).',
    answerEn: 'Licensed electricians arrive in 60 minutes for switchboard repair (₹349), MCB trip diagnostics (₹399), and fan installation (₹199).',
    answerHinglish: 'Certified electricians 60 min me switchboard fix (₹349), MCB tripping (₹399), aur fan installation (₹199) ke liye available hain.',
    actions: [
      { label: 'Book Electrician', route: 'services', params: { category: 'electrician' } },
      { label: 'View Services', route: 'services', params: { category: 'electrician' } },
    ],
  },
  {
    id: 'ac_appliance',
    category: 'service',
    title: 'AC & Appliance Repair',
    keywords: ['ac', 'air conditioner', 'ac service', 'gas', 'jet pump', 'compressor', 'fridge', 'refrigerator', 'washing machine', 'microwave', 'cooling'],
    hinglishKeywords: ['ac thanda nahi kar raha', 'ac sarvis', 'gas charging', 'jet pump service', 'washing machine kharab', 'fridge cooling', 'thanda nahi ho raha', 'chilling'],
    answer: 'We provide AC jet foam wash (₹699) and gas recharging (from ₹1,499) with 60-day warranty. Refrigerator and washing machine repair also available.',
    answerEn: 'We provide AC jet foam wash (₹699) and gas recharging (from ₹1,499) with 60-day warranty. Refrigerator and washing machine repair also available.',
    answerHinglish: 'AC jet pump foam wash (₹699) aur pure gas refill (from ₹1,499) par 60-day warranty milti hai. Fridge aur washing machine repair bhi uplabdh hai.',
    actions: [
      { label: 'Book AC Service', route: 'services', params: { category: 'ac-repair' } },
      { label: 'Appliance Repair', route: 'services', params: { category: 'ac-repair' } },
    ],
  },
  {
    id: 'cleaning',
    category: 'service',
    title: 'Deep Cleaning & Sanitization',
    keywords: ['cleaning', 'deep clean', 'house cleaning', 'home clean', 'bathroom', 'kitchen', 'sofa', 'carpet', 'mopping', 'scrubbing'],
    hinglishKeywords: ['safai', 'ghar ki safai', 'deep cleaning', 'toilet safai', 'bathroom cleaning', 'sofa dry clean', 'kitchen safai', 'chimney cleaning', 'pocha', 'jharu'],
    answer: 'Professional mechanized deep cleaning: Full 2BHK (₹1,499), bathroom descaling (₹499), and sofa shampooing (₹699) using eco-safe disinfectants.',
    answerEn: 'Professional mechanized deep cleaning: Full 2BHK (₹1,499), bathroom descaling (₹499), and sofa shampooing (₹699) using eco-safe disinfectants.',
    answerHinglish: 'Complete 2BHK deep clean (₹1,499), bathroom stain removal (₹499), aur sofa dry wash (₹699) hospital-grade sanitizers ke sath uplabdh hai.',
    actions: [
      { label: 'Book Deep Clean', route: 'services', params: { category: 'cleaning' } },
      { label: 'View Packages', route: 'services', params: { category: 'cleaning' } },
    ],
  },
  {
    id: 'haircut_grooming',
    category: 'service',
    title: 'Haircut & Men\'s Grooming',
    keywords: ['haircut', 'barber', 'hair', 'beard', 'styling', 'shave', 'grooming', 'fade', 'salon at home'],
    hinglishKeywords: ['bal cutting', 'cutting', 'dadhi', 'shaving', 'beard trim', 'baal katana', 'head massage', 'men salon'],
    answer: 'Doorstep barbering with single-use disposable kits: Classic haircut & style (₹399) and beard sculpting (₹249).',
    answerEn: 'Doorstep barbering with single-use disposable kits: Classic haircut & style (₹399) and beard sculpting (₹249).',
    answerHinglish: 'Luxury haircut (₹399) aur beard shape (₹249) aapke ghar par 100% sanitized tools aur single-use kits ke sath.',
    actions: [
      { label: 'Book Haircut', route: 'services', params: { category: 'haircut-grooming' } },
    ],
  },
  {
    id: 'salon_spa',
    category: 'service',
    title: 'Salon & Spa for Women',
    keywords: ['salon', 'spa', 'facial', 'waxing', 'pedicure', 'manicure', 'massage', 'skin treatment', 'cleanup', 'threading'],
    hinglishKeywords: ['mahila salon', 'ladies parlour', 'facial rate', 'waxing painless', 'glow facial', 'pedikur', 'parlour at home'],
    answer: 'Licensed beauticians bringing home salon luxury: Organic glow facials (from ₹699), painless waxing (from ₹499), and deluxe mani-pedi (₹649).',
    answerEn: 'Licensed beauticians bringing home salon luxury: Organic glow facials (from ₹699), painless waxing (from ₹499), and deluxe mani-pedi (₹649).',
    answerHinglish: 'Ghar par certified beauticians se glow facial (from ₹699), painless waxing (from ₹499), aur manicure-pedicure (₹649) karwayein.',
    actions: [
      { label: 'Salon Services', route: 'services', params: { category: 'salon-spa' } },
    ],
  },
  {
    id: 'carpenter',
    category: 'service',
    title: 'Carpentry & Furniture Repair',
    keywords: ['carpenter', 'carpentry', 'furniture', 'door', 'lock', 'bed', 'wardrobe', 'table', 'hinge', 'cupboard', 'almirah', 'drawer'],
    hinglishKeywords: ['badhai', 'lakdi ka kaam', 'tala repair', 'darwaza kharab', 'bed assemble', 'wardrobe hinge', 'lock replace'],
    answer: 'Skilled carpenters for door locks (₹249), drawer channel alignment (₹299), and bed or wardrobe assembly (₹599).',
    answerEn: 'Skilled carpenters for door locks (₹249), drawer channel alignment (₹299), and bed or wardrobe assembly (₹599).',
    answerHinglish: 'Door lock replacement (₹249), hinge/drawer repair (₹299), aur furniture assembly (₹599) ke liye master carpenters available hain.',
    actions: [
      { label: 'Browse Carpentry', route: 'services' },
    ],
  },
  {
    id: 'painting',
    category: 'service',
    title: 'Painting & Waterproofing',
    keywords: ['painting', 'paint', 'painter', 'wall', 'waterproofing', 'putty', 'primer', 'color', 'dampness', 'touchup'],
    hinglishKeywords: ['rang', 'ghar paint', 'diwar dampness', 'putty work', 'wall color', 'seelan', 'painter chahie'],
    answer: 'Asian Paints certified home painting and wall dampness (seelan) treatments with free laser measurements and upfront quotes.',
    answerEn: 'Asian Paints certified home painting and wall dampness (seelan) treatments with free laser measurements and upfront quotes.',
    answerHinglish: 'Asian Paints certified painting aur wall dampness (seelan) treatment free measurement ke sath uplabdh hai.',
    actions: [
      { label: 'View Painting', route: 'services' },
    ],
  },
  {
    id: 'pest_control',
    category: 'service',
    title: 'Pest Control Services',
    keywords: ['pest', 'pest control', 'cockroach', 'termite', 'bedbug', 'mosquito', 'rodent', 'ant', 'insect'],
    hinglishKeywords: ['dimak', 'deemak', 'cockroach treatment', 'khatmal', 'machhar spray', 'keede', 'keeda dawai', 'pest control rate'],
    answer: '100% odorless, child- and pet-safe pest solutions: Cockroach gel treatment (₹799), termite barriers, and bedbug eradication.',
    answerEn: '100% odorless, child- and pet-safe pest solutions: Cockroach gel treatment (₹799), termite barriers, and bedbug eradication.',
    answerHinglish: '100% odorless aur pet-safe cockroach gel (₹799), termite treatment aur bedbug spray protocol uplabdh hai.',
    actions: [
      { label: 'View Pest Control', route: 'services' },
    ],
  },
];

export const POLICY_AND_FAQ_KNOWLEDGE: KnowledgeItem[] = [
  {
    id: 'who_are_you',
    category: 'general',
    title: 'Who Are You / About Nova',
    keywords: ['who are you', 'what is servicehub', 'about you', 'introduce yourself', 'who made you', 'what do you do', 'tell me about servicehub', 'whats your name', 'what is your name'],
    hinglishKeywords: ['tum kaun ho', 'aap kaun ho', 'servicehub kya hai', 'apne baare me batao', 'kya kaam karte ho', 'naam kya hai', 'tera naam kya hai'],
    answer: 'I am **Nova**, your ServiceHub AI assistant. I help you discover verified doorstep professionals, compare rates, and book 50+ home services instantly.',
    answerEn: 'I am **Nova**, your ServiceHub AI assistant. I help you discover verified doorstep professionals, compare rates, and book 50+ home services instantly.',
    answerHinglish: 'Main **Nova**, ServiceHub ka official AI assistant hoon. Main verified technicians dhoondhne, rates check karne aur instant booking me madad karta hoon.',
    actions: [
      { label: 'Browse 50+ Services', route: 'services' },
      { label: 'How to Book', query: 'How do I book a service?' },
      { label: 'Protection Guarantee', query: 'What is ₹10,000 guarantee?' },
    ],
  },
  {
    id: 'services_list',
    category: 'service',
    title: 'Services Provided by ServiceHub',
    keywords: ['what services do you provide', 'what service provide you', 'services list', 'what can you do', 'list of services', 'available services'],
    hinglishKeywords: ['kaunsi service provide karte ho', 'kya kya service dete ho', 'services ki list', 'kya kaam hota hai', 'konsi service hai'],
    answer: 'We provide verified doorstep services across Plumbing, Electrical, AC & Appliances, Deep Cleaning, Grooming, and Carpentry.',
    answerEn: 'We provide verified doorstep services across Plumbing, Electrical, AC & Appliances, Deep Cleaning, Grooming, and Carpentry.',
    answerHinglish: 'ServiceHub par Plumbing, Electrical, AC Repair, Deep Cleaning, Salon aur Carpentry jaisi 50+ verified services milti hain.',
    actions: [
      { label: 'Book Plumber', route: 'services', params: { category: 'plumbing' } },
      { label: 'Book Electrician', route: 'services', params: { category: 'electrician' } },
      { label: 'AC Cleaning', route: 'services', params: { category: 'ac-repair' } },
      { label: 'Deep Cleaning', route: 'services', params: { category: 'cleaning' } },
    ],
  },
  {
    id: 'how_to_book',
    category: 'booking',
    title: 'How to Book a Service',
    keywords: ['book', 'booking', 'order', 'schedule', 'process', 'step', 'how to book', 'appointment', 'slot', 'time', 'service kaise book kare', 'service book kaise kare', 'सर्विस कैसे बुक करें', 'service कैसे book करें', 'service book'],
    hinglishKeywords: ['kaise book kare', 'booking kaise hoti hai', 'service book karni hai', 'order kaise kare', 'step kya hai', 'slot kaise le', 'service kaise book kare?'],
    answer: 'Booking takes 1 minute: 1) Select your service, 2) Choose your appointment date & time slot, 3) Confirm address and pay online or on completion.',
    answerEn: 'Booking takes 1 minute: 1) Select your service, 2) Choose your appointment date & time slot, 3) Confirm address and pay online or on completion.',
    answerHinglish: 'Booking karna bohot aasan hai: Service select karein, date & time slot chunein, address confirm karke book karein. Payment online ya kaam ke baad de sakte hain.',
    answerHi: 'Service Book करना बहुत आसान है:\n1) अपनी जरूरत के अनुसार Service चुनें\n2) Professional और Date/Time चुनें\n3) Address डालें और Payment करके अपनी Booking Confirm करें।',
    actions: [
      { label: 'Browse Catalog', route: 'services' },
    ],
  },
  {
    id: 'guarantee',
    category: 'guarantee',
    title: '₹10,000 Doorstep Protection Guarantee',
    keywords: ['guarantee', 'warranty', 'protection', 'damage', 'insurance', 'safety', 'compensation', '10000', 'ten thousand'],
    hinglishKeywords: ['10000 guarantee', 'kuch tut gaya to', 'damage ho gaya to', 'property damage', 'suraksha', 'bharpai', 'insurance kya hai'],
    answer: 'Every ServiceHub booking is automatically covered by our ₹10,000 In-Home Protection Guarantee and a 30-day service rework warranty at zero extra cost.',
    answerEn: 'Every ServiceHub booking is automatically covered by our ₹10,000 In-Home Protection Guarantee and a 30-day service rework warranty at zero extra cost.',
    answerHinglish: 'Har booking ke sath ₹10,000 property damage insurance aur 30-day service rework warranty bilkul free milti hai.',
    answerHi: 'हर Service पर आपको ₹10,000 तक की Service Protection और 30 दिन की Service Warranty मिलती है। कोई समस्या होने पर दोबारा Service या 100% Refund की गारंटी है।',
    actions: [
      { label: 'View Services', route: 'services' },
    ],
  },
  {
    id: 'payment_methods',
    category: 'pricing',
    title: 'Payment Methods & Options',
    keywords: ['payment', 'pay', 'upi', 'card', 'cash', 'how to pay', 'payment kaise kare', 'payment options', 'पेमेंट कैसे करें', 'payment कैसे करें', 'payment kaise kare?'],
    hinglishKeywords: ['payment kaise kare', 'paise kaise de', 'online payment', 'cash on delivery', 'upi payment', 'payment method'],
    answer: 'You can pay securely via UPI (Google Pay, PhonePe, Paytm), Debit/Credit Cards, Net Banking, or pay after service completion.',
    answerEn: 'You can pay securely via UPI (Google Pay, PhonePe, Paytm), Debit/Credit Cards, Net Banking, or pay after service completion.',
    answerHinglish: 'Aap UPI (GPay/PhonePe), Debit/Credit Card, Net Banking ya service puri hone ke baad Pay kar sakte hain. Payment 100% safe hai.',
    answerHi: 'आप UPI (PhonePe, GPay, Paytm), Cards, Net Banking या Service पूरी होने के बाद सुरक्षित Payment कर सकते हैं। आपका Payment पूरी तरह सुरक्षित रहता है।',
    actions: [
      { label: 'View Services', route: 'services' },
    ],
  },
  {
    id: 'pricing_charges',
    category: 'pricing',
    title: 'Pricing, Rates & Visiting Charges',
    keywords: ['price', 'pricing', 'rate', 'cost', 'charge', 'visiting', 'inspection', 'fees', 'bill', 'hidden', 'quotation'],
    hinglishKeywords: ['rate kitna hai', 'paisa kitna lagega', 'visiting charge kya hai', 'inspection fee', 'koi hidden charge', 'kharcha kitna aayega'],
    answer: 'We provide 100% upfront fixed pricing with zero hidden fees. Inspection charges (₹149 - ₹199) are completely adjusted if you proceed with the service.',
    answerEn: 'We provide 100% upfront fixed pricing with zero hidden fees. Inspection charges (₹149 - ₹199) are completely adjusted if you proceed with the service.',
    answerHinglish: 'ServiceHub par fixed transparent pricing hai, koi hidden charges nahi. Visiting charges (₹149-₹199) service lene par final bill me adjust ho jate hain.',
    answerHi: 'साफ और तय कीमत — पहले से कीमत देखें, कोई छुपा हुआ Charge नहीं। Visiting charges service लेने पर आपके कुल बिल में Adjust हो जाते हैं।',
    actions: [
      { label: 'Check Rates', route: 'services' },
    ],
  },
  {
    id: 'verification_safety',
    category: 'verification',
    title: 'Specialist Verification & Background Checks',
    keywords: ['verification', 'verified', 'background', 'police', 'safe', 'safety', 'specialist', 'technician', 'security', 'kyc'],
    hinglishKeywords: ['specialist safe hai', 'police verification', 'aadhaar check', 'technician safe hai kya', 'bharosa', 'safety kaise hai'],
    answer: 'All technicians undergo a 3-step background check: Biometric Aadhaar verification, police record clearance, and hands-on skill certification.',
    answerEn: 'All technicians undergo a 3-step background check: Biometric Aadhaar verification, police record clearance, and hands-on skill certification.',
    answerHinglish: 'Sabhi technicians biometric Aadhaar check, police background verification, aur trade skill assessment ke baad hi dispatch hote hain.',
    answerHi: 'Verified Professionals — हर Professional की आधार, पुलिस वेरिफिकेशन और जरूरी स्किल की जांच की जाती है ताकि आपके घर पर पूरा भरोसा रहे।',
    actions: [
      { label: 'Explore Specialists', route: 'services' },
    ],
  },
  {
    id: 'cancellation_refund',
    category: 'policy',
    title: 'Cancellation Policy',
    keywords: ['cancel', 'cancellation', 'booking cancel kaise kare', 'booking cancel', 'बुकिंग कैंसिल कैसे करें', 'booking cancel कैसे करें', 'booking cancel kaise kare?'],
    hinglishKeywords: ['cancel kaise kare', 'booking cancel karni hai', 'time badalna hai', 'booking cancel kaise kare?'],
    answer: 'Cancel free of charge anytime before technician dispatch. Simply go to "My Bookings" and tap "Cancel Booking".',
    answerEn: 'Cancel free of charge anytime before technician dispatch. Simply go to "My Bookings" and tap "Cancel Booking".',
    answerHinglish: 'Specialist dispatch hone se pehle free cancellation uplabdh hai. "My Bookings" me jakar "Booking Cancel karein" par click karein.',
    answerHi: 'आप "मेरी Bookings" में जाकर आसानी से Booking Cancel कर सकते हैं। Professional रास्ते में निकलने से पहले Cancel करने पर कोई Charge नहीं लगता।',
    actions: [
      { label: 'मेरी Bookings', route: 'customer-bookings' },
    ],
  },
  {
    id: 'refund_status',
    category: 'policy',
    title: 'Refund Status & Timeline',
    keywords: ['refund', 'refund kab milega', 'money back', 'refund status', 'रिफंड कब मिलेगा', 'refund कब मिलेगा', 'paisa wapas kab milega', 'refund kab milega?'],
    hinglishKeywords: ['paisa wapas kab milega', 'refund kitne din me aayega', 'refund kab aayega', 'refund status kya hai'],
    answer: 'Online refunds are initiated immediately upon cancellation and credited to your original payment method in 3-5 business days.',
    answerEn: 'Online refunds are initiated immediately upon cancellation and credited to your original payment method in 3-5 business days.',
    answerHinglish: 'Booking cancel hone par refund turant initiate ho jata hai aur 3-5 business days me aapke source account me credit ho jata hai.',
    answerHi: 'Booking Cancel होने पर Refund तुरंत Process कर दिया जाता है और 3-5 Working Days में आपके Bank Account या UPI में वापस आ जाता है।',
    actions: [
      { label: 'मेरी Bookings', route: 'customer-bookings' },
    ],
  },
  {
    id: 'tracking_status',
    category: 'booking',
    title: 'Live Tracking & Status of Booking',
    keywords: ['track', 'tracking', 'status', 'where is', 'location', 'eta', 'active booking', 'arrival', 'meri booking kaha hai', 'मेरी booking कहां है', 'मेरी बुकिंग कहां है', 'meri booking kaha hai?'],
    hinglishKeywords: ['kaha tak pahuncha', 'kab aayega', 'live location', 'status kya hai', 'track kaise kare', 'technician kab pahuchega'],
    answer: 'You can track your specialist in real-time from the "My Bookings" page with live status updates (Confirmed, On The Way, In Progress, Completed).',
    answerEn: 'You can track your specialist in real-time from the "My Bookings" page with live status updates (Confirmed, On The Way, In Progress, Completed).',
    answerHinglish: 'Aap "My Bookings" tab me jakar live location, specialist contact details aur booking status real-time me track kar sakte hain.',
    answerHi: 'आप "मेरी Bookings" में जाकर अपनी Booking का Status और Professional की Live Location आसानी से Track कर सकते हैं।',
    actions: [
      { label: 'Booking Track करें', route: 'customer-bookings' },
    ],
  },
  {
    id: 'contact_support',
    category: 'support',
    title: 'Customer Care & Helpline',
    keywords: ['support', 'contact', 'helpline', 'phone', 'call', 'number', 'email', 'customer care', 'complaint'],
    hinglishKeywords: ['phone number kya hai', 'customer care number', 'baat karni hai', 'complaint karni hai', 'helpline number', 'shikayat'],
    answer: 'Reach our dedicated support team 24/7 at 1800-SERVICE-HUB (1800-737-8423) or email support@servicehub.com.',
    answerEn: 'Reach our dedicated support team 24/7 at 1800-SERVICE-HUB (1800-737-8423) or email support@servicehub.com.',
    answerHinglish: 'Hamari 24/7 helpline 1800-SERVICE-HUB (1800-737-8423) par call karein ya support@servicehub.com par email karein.',
    actions: [
      { label: 'Call Helpline', actionType: 'external' },
    ],
  },
  {
    id: 'operating_cities',
    category: 'general',
    title: 'Service Locations & Operating Cities',
    keywords: ['city', 'cities', 'location', 'where available', 'bangalore', 'mumbai', 'delhi', 'hyderabad', 'pune', 'chennai', 'service area'],
    hinglishKeywords: ['kaha kaha service hai', 'mera shahar', 'bangalore me service', 'delhi me service', 'kis city me ho'],
    answer: 'ServiceHub is operational across Bengaluru, Mumbai, Delhi NCR, Hyderabad, Pune, and Chennai, with new pin codes added weekly.',
    answerEn: 'ServiceHub is operational across Bengaluru, Mumbai, Delhi NCR, Hyderabad, Pune, and Chennai, with new pin codes added weekly.',
    answerHinglish: 'ServiceHub Bengaluru, Mumbai, Delhi NCR, Hyderabad, Pune aur Chennai me available hai. Har hafte naye pin codes shamil ho rahe hain.',
    actions: [
      { label: 'Explore Cities', route: 'services' },
    ],
  },
  {
    id: 'discounts_offers',
    category: 'pricing',
    title: 'Discounts, Promo Codes & Coupons',
    keywords: ['discount', 'offer', 'coupon', 'promo', 'deal', 'cashback', 'save', 'cheap', 'first booking'],
    hinglishKeywords: ['koi offer hai', 'coupon code', 'discount milega', 'sasta', 'pehli booking discount', 'promo code'],
    answer: 'Use coupon code WELCOMEHUB for flat ₹150 OFF on your first booking, or CLEAN50 for 15% off on deep cleaning packages.',
    answerEn: 'Use coupon code WELCOMEHUB for flat ₹150 OFF on your first booking, or CLEAN50 for 15% off on deep cleaning packages.',
    answerHinglish: 'First booking par WELCOMEHUB code se flat ₹150 OFF payein, ya CLEAN50 code se deep cleaning par 15% discount lein.',
    actions: [
      { label: 'Book with Offers', route: 'services' },
    ],
  },
];
