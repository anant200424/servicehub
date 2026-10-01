export interface EnterpriseServiceItem {
  id: string;
  _id?: string;
  name: string;
  slug: string;
  category: string;
  categorySlug: string;
  price: number;
  basePrice: number;
  duration: string;
  durationMinutes?: number;
  rating: number;
  reviews: number;
  description: string;
  image: string;
  imageUrl: string;
  featured?: boolean;
}

export const ENTERPRISE_SERVICES: EnterpriseServiceItem[] = [
  {
    id: '6abcaea37e2f8b511ac005ce',
    name: 'AC Jet Pump Deep Cleaning',
    slug: 'ac-jet-pump-deep-cleaning',
    category: 'AC & Appliance Repair',
    categorySlug: 'ac-repair',
    price: 699,
    basePrice: 699,
    duration: '60 mins',
    durationMinutes: 60,
    rating: 4.9,
    reviews: 320,
    description: 'Indoor coil high-pressure wash, outdoor condenser unit cleaning, and gas pressure check.',
    image: '/services/ac-repair.jpg',
    imageUrl: 'https://images.unsplash.com/photo-1621905252507-b35492cc74b4?auto=format&fit=crop&w=1200&q=85',
    featured: true,
  },
  {
    id: 'srv-ac-gas',
    name: 'Master AC Gas Leak Repair & Coolant Top-Up',
    slug: 'ac-gas-leak-repair',
    category: 'AC & Appliance Repair',
    categorySlug: 'ac-repair',
    price: 1899,
    basePrice: 1899,
    duration: '90 mins',
    durationMinutes: 90,
    rating: 4.9,
    reviews: 215,
    description: 'Nitrogen pressure leak detection, copper brazing, vacuumization, and pure R32/R410A gas recharge.',
    image: '/services/ac-repair.jpg',
    imageUrl: 'https://images.unsplash.com/photo-1581092921461-eab62e97a780?auto=format&fit=crop&w=1200&q=85',
    featured: true,
  },
  {
    id: 'srv-ac-install',
    name: 'Split AC Dismantle & Master Installation',
    slug: 'split-ac-installation',
    category: 'AC & Appliance Repair',
    categorySlug: 'ac-repair',
    price: 1299,
    basePrice: 1299,
    duration: '120 mins',
    durationMinutes: 120,
    rating: 4.8,
    reviews: 180,
    description: 'Standard wall-mount bracket installation, core cutting, copper pipe flare connection, and vibration test.',
    image: '/services/ac-repair.jpg',
    imageUrl: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=1200&q=85',
  },
  {
    id: '6abcaea37e2f8b511ac005cc',
    name: 'Complete 2BHK Deep Cleaning',
    slug: 'complete-2bhk-deep-cleaning',
    category: 'Deep Cleaning',
    categorySlug: 'cleaning',
    price: 1499,
    basePrice: 1499,
    duration: '180 mins',
    durationMinutes: 180,
    rating: 4.8,
    reviews: 410,
    description: 'Intensive mechanized scrubbing, bathroom descaling, balcony wash, and hard floor buffing.',
    image: '/services/cleaning.jpg',
    imageUrl: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=1200&q=85',
    featured: true,
  },
  {
    id: 'srv-kitchen-clean',
    name: 'Intense Kitchen Degreasing & Chimney Scrub',
    slug: 'kitchen-chimney-degreasing',
    category: 'Deep Cleaning',
    categorySlug: 'cleaning',
    price: 1249,
    basePrice: 1249,
    duration: '120 mins',
    durationMinutes: 120,
    rating: 4.9,
    reviews: 195,
    description: 'Chimney baffle filter ultrasonic cleaning, stove oil stain removal, slab sanitization, and tile buffing.',
    image: '/services/cleaning.jpg',
    imageUrl: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=1200&q=85',
  },
  {
    id: 'srv-bathroom-descale',
    name: 'Bathroom Hard Water Stain Removal & Scrub',
    slug: 'bathroom-hard-water-scrub',
    category: 'Deep Cleaning',
    categorySlug: 'cleaning',
    price: 599,
    basePrice: 599,
    duration: '60 mins',
    durationMinutes: 60,
    rating: 4.7,
    reviews: 280,
    description: 'Anti-scale descaling on tile grout, shower head descaling, mirror buffing, and chemical sanitization.',
    image: '/services/cleaning.jpg',
    imageUrl: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=1200&q=85',
  },
  {
    id: 'srv-sofa-shampoo',
    name: 'Sofa & Fabric Upholstery Foam Shampooing',
    slug: 'sofa-upholstery-shampooing',
    category: 'Deep Cleaning',
    categorySlug: 'cleaning',
    price: 899,
    basePrice: 899,
    duration: '90 mins',
    durationMinutes: 90,
    rating: 4.9,
    reviews: 165,
    description: 'Fabric vacuum extraction, specialized chemical foam wash, dust mite sanitization, and drying.',
    image: '/services/cleaning.jpg',
    imageUrl: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=1200&q=85',
  },
  {
    id: '6abcaea37e2f8b511ac005ca',
    name: 'Switchboard & Circuit Repair',
    slug: 'switchboard-circuit-repair',
    category: 'Electrician',
    categorySlug: 'electrician',
    price: 349,
    basePrice: 349,
    duration: '45 mins',
    durationMinutes: 45,
    rating: 4.8,
    reviews: 260,
    description: 'Complete inspection of faulty electrical points, MCB trips, short-circuit diagnostics, and rewiring.',
    image: '/services/electrical.jpg',
    imageUrl: 'https://images.unsplash.com/photo-1621905251918-48416bd8575a?auto=format&fit=crop&w=1200&q=85',
    featured: true,
  },
  {
    id: 'srv-mcb-audit',
    name: 'Full Home Electrical Safety Audit & MCB Scan',
    slug: 'electrical-safety-audit',
    category: 'Electrician',
    categorySlug: 'electrician',
    price: 599,
    basePrice: 599,
    duration: '60 mins',
    durationMinutes: 60,
    rating: 4.9,
    reviews: 145,
    description: 'Thermal DB box scan, earth leakage check, voltage stabilizer inspection, and surge protector testing.',
    image: '/services/electrical.jpg',
    imageUrl: 'https://images.unsplash.com/photo-1544724569-5f546fd6f2b5?auto=format&fit=crop&w=1200&q=85',
  },
  {
    id: 'srv-inverter-wiring',
    name: 'Inverter & Battery Setup with Heavy Wiring',
    slug: 'inverter-battery-setup',
    category: 'Electrician',
    categorySlug: 'electrician',
    price: 799,
    basePrice: 799,
    duration: '75 mins',
    durationMinutes: 75,
    rating: 4.9,
    reviews: 110,
    description: 'Pure sine wave inverter connection, distilled water top-up, high-current copper cable terminal crimping.',
    image: '/services/electrical.jpg',
    imageUrl: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1200&q=85',
  },
  {
    id: '6abcaea37e2f8b511ac005c8',
    name: 'Leak Detection & Pipe Repair',
    slug: 'leak-detection-pipe-repair',
    category: 'Plumbing',
    categorySlug: 'plumbing',
    price: 499,
    basePrice: 499,
    duration: '60 mins',
    durationMinutes: 60,
    rating: 4.8,
    reviews: 310,
    description: 'Rapid acoustic leak detection for hidden wall seepage, CPVC pipe welding, and water pressure balancing.',
    image: '/services/plumbing.jpg',
    imageUrl: 'https://images.unsplash.com/photo-1585704032915-c3400ca199e7?auto=format&fit=crop&w=1200&q=85',
    featured: true,
  },
  {
    id: 'srv-drain-clear',
    name: 'Drain Unclogging & High-Pressure Jet Clearing',
    slug: 'drain-unclogging-jet-clearing',
    category: 'Plumbing',
    categorySlug: 'plumbing',
    price: 649,
    basePrice: 649,
    duration: '45 mins',
    durationMinutes: 45,
    rating: 4.9,
    reviews: 230,
    description: 'Mechanical snake rod motorized clearing, grease dissolver chemical treatment, and sink trap replacement.',
    image: '/services/plumbing.jpg',
    imageUrl: 'https://images.unsplash.com/photo-1607472586893-edb57bdc0e39?auto=format&fit=crop&w=1200&q=85',
  },
  {
    id: '6abcaea37e2f8b511ac005c6',
    name: 'Premium Haircut & Beard Sculpting',
    slug: 'premium-haircut-beard-sculpting',
    category: 'Haircut & Grooming',
    categorySlug: 'haircut-grooming',
    price: 599,
    basePrice: 599,
    duration: '60 mins',
    durationMinutes: 60,
    rating: 4.9,
    reviews: 540,
    description: 'Signature scissor haircut, sterilized ceramic blade fade, hot towel massage, and organic beard oil treatment.',
    image: '/services/beauty.jpg',
    imageUrl: 'https://images.unsplash.com/photo-1622286342621-4bd786c2447c?auto=format&fit=crop&w=1200&q=85',
    featured: true,
  },
  {
    id: '6abcaea37e2f8b511ac005c4',
    name: 'Classic Haircut & Styling',
    slug: 'classic-haircut-styling',
    category: 'Haircut & Grooming',
    categorySlug: 'haircut-grooming',
    price: 399,
    basePrice: 399,
    duration: '45 mins',
    durationMinutes: 45,
    rating: 4.8,
    reviews: 420,
    description: 'Personalized hairstyle consultation, precision taper scissor cut, neckline straight razor finish.',
    image: '/services/beauty.jpg',
    imageUrl: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=1200&q=85',
  },
  {
    id: 'srv-detan-facial',
    name: 'De-Tan Head Massage & Charcoal Facial',
    slug: 'detan-head-massage-facial',
    category: 'Haircut & Grooming',
    categorySlug: 'haircut-grooming',
    price: 799,
    basePrice: 799,
    duration: '60 mins',
    durationMinutes: 60,
    rating: 4.9,
    reviews: 175,
    description: 'Activated charcoal detox skin scrub, cooling aloe vera hydration pack, and acupressure head massage.',
    image: '/services/beauty.jpg',
    imageUrl: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=1200&q=85',
  },
  {
    id: 'srv-pest-cockroach',
    name: 'Cockroach & Ant Shield 2-Stage Gel Treatment',
    slug: 'cockroach-ant-pest-treatment',
    category: 'Pest Control & Safety',
    categorySlug: 'pest-control',
    price: 899,
    basePrice: 899,
    duration: '60 mins',
    durationMinutes: 60,
    rating: 4.9,
    reviews: 160,
    description: 'Odorless Bayer Maxforce gel baiting, crack & crevice spray, and 90-day pest return guarantee.',
    image: '/services/cleaning.jpg',
    imageUrl: 'https://images.unsplash.com/photo-1628177142898-93e36e4e3a50?auto=format&fit=crop&w=1200&q=85',
  },
];

export const ENTERPRISE_CATEGORIES = [
  { id: 'all', label: 'All Services', labelHi: 'सभी सेवाएं', icon: '✨' },
  { id: 'ac-repair', label: 'AC & Appliance', labelHi: 'एसी व उपकरण', icon: '❄️' },
  { id: 'cleaning', label: 'Deep Cleaning', labelHi: 'डीप क्लीनिंग', icon: '🧹' },
  { id: 'electrician', label: 'Electrician', labelHi: 'इलेक्ट्रीशियन', icon: '⚡' },
  { id: 'plumbing', label: 'Plumbing', labelHi: 'प्लंबिंग', icon: '🔧' },
  { id: 'haircut-grooming', label: 'Haircut & Salon', labelHi: 'सैलून व हेयरकट', icon: '✂️' },
  { id: 'pest-control', label: 'Pest Control', labelHi: 'पेस्ट कंट्रोल', icon: '🛡️' },
];

export const getLocalFallbackUrl = (srv: any): string => {
  const cat = (srv?.category || srv?.categoryId?.name || srv?.name || '').toLowerCase();
  if (cat.includes('ac') || cat.includes('cool') || cat.includes('hvac')) return '/services/ac-repair.jpg';
  if (cat.includes('clean') || cat.includes('sanit') || cat.includes('wash') || cat.includes('bhk') || cat.includes('house')) return '/services/cleaning.jpg';
  if (cat.includes('elect') || cat.includes('power') || cat.includes('switch') || cat.includes('circuit') || cat.includes('wire')) return '/services/electrical.jpg';
  if (cat.includes('plumb') || cat.includes('pipe') || cat.includes('leak') || cat.includes('drain')) return '/services/plumbing.jpg';
  if (cat.includes('hair') || cat.includes('salon') || cat.includes('groom') || cat.includes('spa') || cat.includes('beard') || cat.includes('shave')) return '/services/beauty.jpg';
  return '/services/appliance.jpg';
};

export const getServiceImageUrl = (srv: any): string => {
  if (!srv) return '/services/cleaning.jpg';
  if (srv.image && typeof srv.image === 'string' && srv.image.startsWith('/')) return srv.image;
  if (srv.imageUrl && typeof srv.imageUrl === 'string' && srv.imageUrl.startsWith('/')) return srv.imageUrl;
  if (srv.imageUrl && typeof srv.imageUrl === 'string' && srv.imageUrl.startsWith('http')) return srv.imageUrl;
  if (srv.image && typeof srv.image === 'string' && srv.image.startsWith('http')) return srv.image;

  return getLocalFallbackUrl(srv);
};

export const matchesFavorite = (srv: any, favoriteIds: string[]): boolean => {
  if (!srv || !favoriteIds || favoriteIds.length === 0) return false;
  const sId = String(srv.id || srv._id || '');
  const sSlug = String(srv.slug || '');
  const sName = String(srv.name || '');

  return favoriteIds.some((favId) => {
    if (!favId) return false;
    if (favId === sId || favId === sSlug || favId === sName) return true;
    if (favId === 'srv-1' && (sSlug.includes('ac') || sId.includes('5ce') || sName.includes('AC'))) return true;
    if (favId === 'srv-3' && (sSlug.includes('haircut') || sId.includes('5c6') || sName.includes('Haircut'))) return true;
    if (sId.includes(favId) || favId.includes(sId)) return true;
    return false;
  });
};

