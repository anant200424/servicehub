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
  reviewCount?: number;
  description: string;
  image: string;
  imageUrl: string;
  featured?: boolean;
}

export const ENTERPRISE_SERVICES: EnterpriseServiceItem[] = [
  // 1. AC & APPLIANCE REPAIR
  {
    id: '6abcaea37e2f8b511ac005ce',
    _id: '6abcaea37e2f8b511ac005ce',
    name: 'AC Jet Pump Deep Cleaning',
    slug: 'ac-jet-pump-deep-cleaning',
    category: 'AC & Appliance Repair',
    categorySlug: 'ac-repair',
    price: 699,
    basePrice: 699,
    duration: '60 mins',
    durationMinutes: 60,
    rating: 4.9,
    reviews: 540,
    reviewCount: 540,
    description: 'Indoor coil high-pressure wash, outdoor condenser unit cleaning, filter sanitization, and gas pressure diagnostic check.',
    image: 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301714/servicehub/static/services/ac-jet-cleaning.jpg',
    imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301714/servicehub/static/services/ac-jet-cleaning.jpg',
    featured: true,
  },
  {
    id: '6ac32f7674b9a3438ccd6838',
    _id: '6ac32f7674b9a3438ccd6838',
    name: 'Master AC Gas Leak Repair & Coolant Top-Up',
    slug: 'ac-gas-leak-repair',
    category: 'AC & Appliance Repair',
    categorySlug: 'ac-repair',
    price: 1899,
    basePrice: 1899,
    duration: '90 mins',
    durationMinutes: 90,
    rating: 4.9,
    reviews: 320,
    reviewCount: 320,
    description: 'Nitrogen pressure leak detection, copper brazing joint weld, full vacuumization, and pure R32/R410A gas recharge.',
    image: 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301710/servicehub/static/services/ac-gas-leak.jpg',
    imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301710/servicehub/static/services/ac-gas-leak.jpg',
    featured: true,
  },
  {
    id: '6ac32f7674b9a3438ccd683a',
    _id: '6ac32f7674b9a3438ccd683a',
    name: 'Split AC Dismantle & Master Installation',
    slug: 'split-ac-installation',
    category: 'AC & Appliance Repair',
    categorySlug: 'ac-repair',
    price: 1299,
    basePrice: 1299,
    duration: '120 mins',
    durationMinutes: 120,
    rating: 4.8,
    reviews: 280,
    reviewCount: 280,
    description: 'Standard wall-mount bracket drilling, core cut wall sleeve, copper flare fitting, vacuum leak check, and vibration test.',
    image: 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301712/servicehub/static/services/ac-install.jpg',
    imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301712/servicehub/static/services/ac-install.jpg',
    featured: true,
  },
  {
    id: '6ac32f7674b9a3438ccd683b',
    _id: '6ac32f7674b9a3438ccd683b',
    name: 'Inverter PCB Board Diagnostic & Circuit Fix',
    slug: 'inverter-pcb-board-diagnostic-repair',
    category: 'AC & Appliance Repair',
    categorySlug: 'ac-repair',
    price: 849,
    basePrice: 849,
    duration: '60 mins',
    durationMinutes: 60,
    rating: 4.8,
    reviews: 190,
    reviewCount: 190,
    description: 'Microcontroller multimeter diagnostic, capacitor replacement, sensor soldering, and surge protection testing.',
    image: 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301716/servicehub/static/services/ac-pcb.jpg',
    imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301716/servicehub/static/services/ac-pcb.jpg',
    featured: true,
  },
  {
    id: '6ac32f7674b9a3438ccd683d',
    _id: '6ac32f7674b9a3438ccd683d',
    name: 'Double-Door Refrigerator Gas Charging & Thermostat Fix',
    slug: 'refrigerator-gas-charging-thermostat-repair',
    category: 'AC & Appliance Repair',
    categorySlug: 'ac-repair',
    price: 1149,
    basePrice: 1149,
    duration: '90 mins',
    durationMinutes: 90,
    rating: 4.9,
    reviews: 210,
    reviewCount: 210,
    description: 'Compressor relay replacement, capillary tube flushing, thermostat calibration, and magnetic door gasket sealing.',
    image: 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301718/servicehub/static/services/appliance-fridge.jpg',
    imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301718/servicehub/static/services/appliance-fridge.jpg',
  },
  {
    id: '6ac32f7674b9a3438ccd683f',
    _id: '6ac32f7674b9a3438ccd683f',
    name: 'Front-Load Washing Machine Drum De-scaling & Repair',
    slug: 'washing-machine-drum-descaling-repair',
    category: 'AC & Appliance Repair',
    categorySlug: 'ac-repair',
    price: 799,
    basePrice: 799,
    duration: '75 mins',
    durationMinutes: 75,
    rating: 4.8,
    reviews: 240,
    reviewCount: 240,
    description: 'Motor belt adjustment, drain pump unclogging, spider arm inspection, and high-temp descaling wash.',
    image: 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301719/servicehub/static/services/appliance-washing.jpg',
    imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301719/servicehub/static/services/appliance-washing.jpg',
  },

  // 2. DEEP CLEANING & SANITIZATION
  {
    id: '6abcaea37e2f8b511ac005cc',
    _id: '6abcaea37e2f8b511ac005cc',
    name: 'Complete 2BHK Deep Home Sanitization',
    slug: 'complete-2bhk-deep-cleaning',
    category: 'Deep Cleaning',
    categorySlug: 'cleaning',
    price: 1499,
    basePrice: 1499,
    duration: '180 mins',
    durationMinutes: 180,
    rating: 4.9,
    reviews: 680,
    reviewCount: 680,
    description: 'Intensive mechanized scrubbing, bathroom acid-free descaling, kitchen grease removal, balcony wash, and floor buffing.',
    image: 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301742/servicehub/static/services/cleaning.jpg',
    imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301742/servicehub/static/services/cleaning.jpg',
    featured: true,
  },
  {
    id: '6ac32f7674b9a3438ccd6840',
    _id: '6ac32f7674b9a3438ccd6840',
    name: 'Intense Kitchen Degreasing & Chimney Ultrasonic Scrub',
    slug: 'kitchen-chimney-degreasing',
    category: 'Deep Cleaning',
    categorySlug: 'cleaning',
    price: 1249,
    basePrice: 1249,
    duration: '120 mins',
    durationMinutes: 120,
    rating: 4.9,
    reviews: 340,
    reviewCount: 340,
    description: 'Baffle filter ultrasonic cleaning, stove oil carbonization removal, exhaust fan wash, tile scrub, and granite slab buffing.',
    image: 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301738/servicehub/static/services/cleaning-kitchen.jpg',
    imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301738/servicehub/static/services/cleaning-kitchen.jpg',
  },
  {
    id: '6ac32f7674b9a3438ccd6841',
    _id: '6ac32f7674b9a3438ccd6841',
    name: 'Bathroom Hard Water Stain Removal & Disinfection',
    slug: 'bathroom-hard-water-scrub',
    category: 'Deep Cleaning',
    categorySlug: 'cleaning',
    price: 599,
    basePrice: 599,
    duration: '60 mins',
    durationMinutes: 60,
    rating: 4.8,
    reviews: 490,
    reviewCount: 490,
    description: 'Anti-calc descaling on wall tiles, shower enclosure limescale removal, mirror buffing, and hospital-grade commode sanitization.',
    image: 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301736/servicehub/static/services/cleaning-bathroom.jpg',
    imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301736/servicehub/static/services/cleaning-bathroom.jpg',
  },
  {
    id: '6ac32f7674b9a3438ccd6842',
    _id: '6ac32f7674b9a3438ccd6842',
    name: 'Sofa & Fabric Upholstery 3-Step Foam Shampooing',
    slug: 'sofa-upholstery-shampooing',
    category: 'Deep Cleaning',
    categorySlug: 'cleaning',
    price: 899,
    basePrice: 899,
    duration: '90 mins',
    durationMinutes: 90,
    rating: 4.9,
    reviews: 380,
    reviewCount: 380,
    description: 'High-power dry vacuum extraction, organic active foam injection, stain scrubbing, and 95% moisture extraction.',
    image: 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301740/servicehub/static/services/cleaning-sofa.jpg',
    imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301740/servicehub/static/services/cleaning-sofa.jpg',
    featured: true,
  },
  {
    id: '6ac32f7674b9a3438ccd6843',
    _id: '6ac32f7674b9a3438ccd6843',
    name: 'Balcony Pressure Wash & Window Glass Buffing',
    slug: 'balcony-pressure-wash-glass-buffing',
    category: 'Deep Cleaning',
    categorySlug: 'cleaning',
    price: 449,
    basePrice: 449,
    duration: '45 mins',
    durationMinutes: 45,
    rating: 4.7,
    reviews: 220,
    reviewCount: 220,
    description: 'High-pressure water jet railing wash, pigeon mess disinfection, sliding window track cleaning, and streak-free buffing.',
    image: 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301725/servicehub/static/services/cleaning-balcony.jpg',
    imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301725/servicehub/static/services/cleaning-balcony.jpg',
  },
  {
    id: '6ac32f7674b9a3438ccd6844',
    _id: '6ac32f7674b9a3438ccd6844',
    name: 'Hardwood & Marble Floor Mechanized Polishing',
    slug: 'hardwood-marble-floor-polishing',
    category: 'Deep Cleaning',
    categorySlug: 'cleaning',
    price: 1699,
    basePrice: 1699,
    duration: '150 mins',
    durationMinutes: 150,
    rating: 4.9,
    reviews: 175,
    reviewCount: 175,
    description: 'Rotary scrubbing machine disc cleaning, crystallized wax polishing, hard water stain removal, and glossy sealant.',
    image: 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301737/servicehub/static/services/cleaning-floor.jpg',
    imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301737/servicehub/static/services/cleaning-floor.jpg',
  },

  // 3. ELECTRICAL & SMART WIRING
  {
    id: '6abcaea37e2f8b511ac005ca',
    _id: '6abcaea37e2f8b511ac005ca',
    name: 'Switchboard & Circuit Breaker Repair',
    slug: 'switchboard-circuit-repair',
    category: 'Electrician',
    categorySlug: 'electrician',
    price: 349,
    basePrice: 349,
    duration: '45 mins',
    durationMinutes: 45,
    rating: 4.8,
    reviews: 410,
    reviewCount: 410,
    description: 'Faulty switch & socket modular replacement, earthing test, MCB trip diagnostics, and short-circuit troubleshooting.',
    image: 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301746/servicehub/static/services/electrical.jpg',
    imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_1200/v1798301817/servicehub/catalog/photo-1621905251918-48416bd8575a.jpg',
    featured: true,
  },
  {
    id: '6ac32f7774b9a3438ccd6845',
    _id: '6ac32f7774b9a3438ccd6845',
    name: 'Full Home Electrical Safety Audit & Thermal DB Scan',
    slug: 'electrical-safety-audit',
    category: 'Electrician',
    categorySlug: 'electrician',
    price: 599,
    basePrice: 599,
    duration: '60 mins',
    durationMinutes: 60,
    rating: 4.9,
    reviews: 260,
    reviewCount: 260,
    description: 'Thermal imaging camera scan of main distribution box, earth leakage breaker testing, load balancing, and hazard report.',
    image: 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301743/servicehub/static/services/electrical-audit.jpg',
    imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301743/servicehub/static/services/electrical-audit.jpg',
  },
  {
    id: '6ac32f7774b9a3438ccd6846',
    _id: '6ac32f7774b9a3438ccd6846',
    name: 'Inverter & Heavy Battery Setup with Copper Wiring',
    slug: 'inverter-battery-setup',
    category: 'Electrician',
    categorySlug: 'electrician',
    price: 799,
    basePrice: 799,
    duration: '75 mins',
    durationMinutes: 75,
    rating: 4.9,
    reviews: 195,
    reviewCount: 195,
    description: 'Heavy-duty trolley assembly, pure copper terminal lug crimping, acid gravity check, and bypass switch calibration.',
    image: 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301745/servicehub/static/services/electrical-inverter.jpg',
    imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301745/servicehub/static/services/electrical-inverter.jpg',
  },
  {
    id: '6ac32f7774b9a3438ccd6847',
    _id: '6ac32f7774b9a3438ccd6847',
    name: 'Ceiling Fan & Designer Chandelier High-Rise Mounting',
    slug: 'ceiling-fan-chandelier-mounting',
    category: 'Electrician',
    categorySlug: 'electrician',
    price: 299,
    basePrice: 299,
    duration: '35 mins',
    durationMinutes: 35,
    rating: 4.8,
    reviews: 320,
    reviewCount: 320,
    description: 'Heavy ceiling fastener anchor drilling, electronic regulator pairing, blade balance weight balancing, and test spin.',
    image: 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301746/servicehub/static/services/electrical.jpg',
    imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_1200/v1798301779/servicehub/catalog/photo-1513694203232-719a280e022f.jpg',
  },
  {
    id: '6ac32f7774b9a3438ccd6848',
    _id: '6ac32f7774b9a3438ccd6848',
    name: 'Smart Home WiFi Switch & Automation Hub Setup',
    slug: 'smart-home-wifi-automation-setup',
    category: 'Electrician',
    categorySlug: 'electrician',
    price: 999,
    basePrice: 999,
    duration: '90 mins',
    durationMinutes: 90,
    rating: 4.9,
    reviews: 165,
    reviewCount: 165,
    description: 'Neutral wire conversion, smart touch switchboard wiring, mobile app pairing, Alexa/Google Assistant scene integration.',
    image: 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301746/servicehub/static/services/electrical.jpg',
    imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_1200/v1798301790/servicehub/catalog/photo-1558002038-1055907df827.jpg',
  },

  // 4. PLUMBING & DRAINAGE CARE
  {
    id: '6abcaea37e2f8b511ac005c8',
    _id: '6abcaea37e2f8b511ac005c8',
    name: 'Acoustic Leak Detection & Concealed Pipe Welding',
    slug: 'leak-detection-pipe-repair',
    category: 'Plumbing',
    categorySlug: 'plumbing',
    price: 499,
    basePrice: 499,
    duration: '60 mins',
    durationMinutes: 60,
    rating: 4.8,
    reviews: 510,
    reviewCount: 510,
    description: 'Acoustic ultrasound sensor hidden wall leak detection, CPVC/GI pipe heating welding, and hydrostatic pressure testing.',
    image: 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301753/servicehub/static/services/plumbing.jpg',
    imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_1200/v1798301807/servicehub/catalog/photo-1585704032915-c3400ca199e7.jpg',
    featured: true,
  },
  {
    id: '6ac32f7774b9a3438ccd6849',
    _id: '6ac32f7774b9a3438ccd6849',
    name: 'High-Pressure Jet Drain & Sewer Line Unclogging',
    slug: 'drain-unclogging-jet-clearing',
    category: 'Plumbing',
    categorySlug: 'plumbing',
    price: 649,
    basePrice: 649,
    duration: '45 mins',
    durationMinutes: 45,
    rating: 4.9,
    reviews: 370,
    reviewCount: 370,
    description: 'Motorized rotating steel snake auger clearing, heavy grease dissolution compound, and waste line sanitization.',
    image: 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301752/servicehub/static/services/plumbing-drain.jpg',
    imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301752/servicehub/static/services/plumbing-drain.jpg',
  },
  {
    id: '6ac32f7774b9a3438ccd684a',
    _id: '6ac32f7774b9a3438ccd684a',
    name: 'Bathroom CP Fitting, Mixer Tap & Diverter Install',
    slug: 'bathroom-cp-fitting-mixer-install',
    category: 'Plumbing',
    categorySlug: 'plumbing',
    price: 399,
    basePrice: 399,
    duration: '40 mins',
    durationMinutes: 40,
    rating: 4.8,
    reviews: 290,
    reviewCount: 290,
    description: 'Wall mixer installation, hot/cold water pressure adjustment, PTFE tape thread seal, and overhead rain shower mount.',
    image: 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301753/servicehub/static/services/plumbing.jpg',
    imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_1200/v1798301804/servicehub/catalog/photo-1584622781564-1d987f7333c1.jpg',
  },
  {
    id: '6ac32f7774b9a3438ccd684b',
    _id: '6ac32f7774b9a3438ccd684b',
    name: 'Overhead Water Tank Deep Scrubbing & UV Sanitization',
    slug: 'overhead-water-tank-cleaning',
    category: 'Plumbing',
    categorySlug: 'plumbing',
    price: 899,
    basePrice: 899,
    duration: '90 mins',
    durationMinutes: 90,
    rating: 4.9,
    reviews: 230,
    reviewCount: 230,
    description: 'Sludge slurry dewatering, mechanized rotary stiff brush scrubbing, anti-bacterial chlorine wash, and UV lamp exposure.',
    image: 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301753/servicehub/static/services/plumbing.jpg',
    imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_1200/v1798301773/servicehub/catalog/photo-1504307651254-35680f356dfd.jpg',
  },
  {
    id: '6ac32f7774b9a3438ccd684c',
    _id: '6ac32f7774b9a3438ccd684c',
    name: 'RO Water Purifier Membrane & Filter Replacement',
    slug: 'ro-water-purifier-filter-membrane-replacement',
    category: 'Plumbing',
    categorySlug: 'plumbing',
    price: 549,
    basePrice: 549,
    duration: '50 mins',
    durationMinutes: 50,
    rating: 4.8,
    reviews: 340,
    reviewCount: 340,
    description: 'Spun pre-filter cartridge swap, reverse osmosis 75 GPD membrane change, post-carbon polishing, and TDS water test.',
    image: 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301753/servicehub/static/services/plumbing.jpg',
    imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_1200/v1798301782/servicehub/catalog/photo-1521791136064-7986c2920216.jpg',
  },

  // 5. HAIRCUT & GROOMING / SALON & SPA
  {
    id: '6abcaea37e2f8b511ac005c4',
    _id: '6abcaea37e2f8b511ac005c4',
    name: 'Classic Precision Haircut & Styling',
    slug: 'classic-haircut-styling',
    category: 'Haircut & Grooming',
    categorySlug: 'haircut-grooming',
    price: 399,
    basePrice: 399,
    duration: '45 mins',
    durationMinutes: 45,
    rating: 4.8,
    reviews: 640,
    reviewCount: 640,
    description: 'Detailed facial profile consultation, ergonomic scissor taper, clean straight razor neckline edging, and hair tonic finish.',
    image: 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301722/servicehub/static/services/beauty.jpg',
    imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_1200/v1798301772/servicehub/catalog/photo-1503951914875-452162b0f3f1.jpg',
  },
  {
    id: '6abcaea37e2f8b511ac005c6',
    _id: '6abcaea37e2f8b511ac005c6',
    name: 'Premium Scissor Haircut & Beard Sculpting',
    slug: 'premium-haircut-beard-sculpting',
    category: 'Haircut & Grooming',
    categorySlug: 'haircut-grooming',
    price: 599,
    basePrice: 599,
    duration: '60 mins',
    durationMinutes: 60,
    rating: 4.9,
    reviews: 720,
    reviewCount: 720,
    description: 'Bespoke fade & scissor haircut, hot towel steaming, razor sharp cheek line trimming, and argan beard oil styling.',
    image: 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301747/servicehub/static/services/grooming-beard.jpg',
    imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301747/servicehub/static/services/grooming-beard.jpg',
    featured: true,
  },
  {
    id: '6ac32f7774b9a3438ccd684d',
    _id: '6ac32f7774b9a3438ccd684d',
    name: 'Activated Charcoal Detox Facial & Acupressure Head Massage',
    slug: 'detan-head-massage-facial',
    category: 'Haircut & Grooming',
    categorySlug: 'haircut-grooming',
    price: 799,
    basePrice: 799,
    duration: '60 mins',
    durationMinutes: 60,
    rating: 4.9,
    reviews: 310,
    reviewCount: 310,
    description: 'Activated charcoal micro-exfoliation, blackhead ultrasonic extraction, hydrating aloe face pack, and 20-min head massage.',
    image: 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301722/servicehub/static/services/beauty.jpg',
    imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_1200/v1798301786/servicehub/catalog/photo-1540555700478-4be289fbecef.jpg',
  },
  {
    id: '6ac32f7774b9a3438ccd684e',
    _id: '6ac32f7774b9a3438ccd684e',
    name: 'Deep Tissue Stress Relief Body Massage (60 Mins)',
    slug: 'deep-tissue-stress-relief-body-massage',
    category: 'Haircut & Grooming',
    categorySlug: 'haircut-grooming',
    price: 1399,
    basePrice: 1399,
    duration: '60 mins',
    durationMinutes: 60,
    rating: 4.9,
    reviews: 420,
    reviewCount: 420,
    description: 'Warm organic essential oils, neuromuscular trigger point muscle release, back stiffness therapy, and disposable spa kit.',
    image: 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301722/servicehub/static/services/beauty.jpg',
    imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_1200/v1798301788/servicehub/catalog/photo-1544161515-4ab6ce6db874.jpg',
  },
  {
    id: '6ac32f7774b9a3438ccd684f',
    _id: '6ac32f7774b9a3438ccd684f',
    name: 'Luxury Salon Hair Spa Keratin Smoothing Therapy',
    slug: 'keratin-hair-spa-smoothing-therapy',
    category: 'Haircut & Grooming',
    categorySlug: 'haircut-grooming',
    price: 1599,
    basePrice: 1599,
    duration: '90 mins',
    durationMinutes: 90,
    rating: 4.9,
    reviews: 280,
    reviewCount: 280,
    description: 'Hydrolyzed keratin protein cream infusion, nano-mist steam treatment, hair fiber seal, and blowout blowdry finish.',
    image: 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301722/servicehub/static/services/beauty.jpg',
    imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_1200/v1798301793/servicehub/catalog/photo-1560066984-138dadb4c035.jpg',
  },

  // 6. PEST CONTROL & SAFETY
  {
    id: '6ac32f7774b9a3438ccd6850',
    _id: '6ac32f7774b9a3438ccd6850',
    name: 'Cockroach & Ant Shield 2-Stage Bayer Gel Treatment',
    slug: 'cockroach-ant-pest-treatment',
    category: 'Pest Control & Safety',
    categorySlug: 'pest-control',
    price: 899,
    basePrice: 899,
    duration: '60 mins',
    durationMinutes: 60,
    rating: 4.9,
    reviews: 350,
    reviewCount: 350,
    description: 'Odorless Bayer Maxforce targeted gel dots in kitchen cabinets, crack & crevice anti-ant barrier spray, 90-day warranty.',
    image: 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301750/servicehub/static/services/pest-cockroach.jpg',
    imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301750/servicehub/static/services/pest-cockroach.jpg',
    featured: true,
  },
  {
    id: '6ac32f7774b9a3438ccd6851',
    _id: '6ac32f7774b9a3438ccd6851',
    name: 'Bed Bug Thermal & Permethrin Vapor Eradication',
    slug: 'bed-bug-thermal-vapor-treatment',
    category: 'Pest Control & Safety',
    categorySlug: 'pest-control',
    price: 1499,
    basePrice: 1499,
    duration: '90 mins',
    durationMinutes: 90,
    rating: 4.8,
    reviews: 230,
    reviewCount: 230,
    description: 'Mattress seam steam heating, synthetic pyrethroid micro-encapsulated spray, baseboard treatment, and 60-day warranty.',
    image: 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301749/servicehub/static/services/pest-bedbug.jpg',
    imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301749/servicehub/static/services/pest-bedbug.jpg',
  },
  {
    id: '6ac32f7774b9a3438ccd6852',
    _id: '6ac32f7774b9a3438ccd6852',
    name: 'Termite Drill & Anti-Termite Chemical Barrier',
    slug: 'termite-drill-chemical-barrier-treatment',
    category: 'Pest Control & Safety',
    categorySlug: 'pest-control',
    price: 2199,
    basePrice: 2199,
    duration: '120 mins',
    durationMinutes: 120,
    rating: 4.9,
    reviews: 190,
    reviewCount: 190,
    description: 'Precision drilling at 1-foot intervals along skirting walls, high-pressure termiticide chemical infusion, and wax hole sealing.',
    image: 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301751/servicehub/static/services/pest-termite.jpg',
    imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301751/servicehub/static/services/pest-termite.jpg',
  },

  // 7. CARPENTRY & FURNITURE ASSEMBLY
  {
    id: '6ac32f7774b9a3438ccd6853',
    _id: '6ac32f7774b9a3438ccd6853',
    name: 'Door Lock, Brass Handle & Concealed Hinge Repair',
    slug: 'door-lock-handle-hinge-repair',
    category: 'Carpentry & Furniture Repair',
    categorySlug: 'carpentry',
    price: 299,
    basePrice: 299,
    duration: '35 mins',
    durationMinutes: 35,
    rating: 4.8,
    reviews: 270,
    reviewCount: 270,
    description: 'Mortise lock cylinder replacement, sagging main door hinge plane alignment, strike plate adjustment, and lubrication.',
    image: 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301724/servicehub/static/services/carpentry-lock.jpg',
    imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301724/servicehub/static/services/carpentry-lock.jpg',
  },
  {
    id: 'srv-wardrobe-channel',
    _id: 'srv-wardrobe-channel',
    name: 'Custom Wardrobe Sliding Channel Alignment & Fix',
    slug: 'wardrobe-sliding-channel-alignment',
    category: 'Carpentry & Furniture Repair',
    categorySlug: 'carpentry',
    price: 499,
    basePrice: 499,
    duration: '50 mins',
    durationMinutes: 50,
    rating: 4.8,
    reviews: 215,
    reviewCount: 215,
    description: 'Heavy aluminum bottom track de-grit cleaning, ball bearing nylon roller replacement, soft-close dampener alignment.',
    image: 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301724/servicehub/static/services/carpentry-lock.jpg',
    imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301724/servicehub/static/services/carpentry-lock.jpg',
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
  { id: 'carpentry', label: 'Carpentry', labelHi: 'बढ़ई सेवा', icon: '🪚' },
];

export const getLocalFallbackUrl = (srv: any): string => {
  const cat = (srv?.category || srv?.categoryId?.name || srv?.categorySlug || '').toLowerCase();
  const name = (srv?.name || srv?.slug || '').toLowerCase();

  // 1. Deep Cleaning
  if (name.includes('kitchen') || name.includes('chimney') || name.includes('degreas') || name.includes('stove')) return 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301738/servicehub/static/services/cleaning-kitchen.jpg';
  if (name.includes('bathroom') || name.includes('descale') || name.includes('hard water') || name.includes('shower') || name.includes('tiles') || name.includes('commode')) return 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301736/servicehub/static/services/cleaning-bathroom.jpg';
  if (name.includes('balcony') || name.includes('glass buffing') || name.includes('pressure wash') || name.includes('window')) return 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301725/servicehub/static/services/cleaning-balcony.jpg';
  if (name.includes('floor') || name.includes('marble') || name.includes('hardwood') || name.includes('polishing') || name.includes('buffing')) return 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301737/servicehub/static/services/cleaning-floor.jpg';
  if (name.includes('sofa') || name.includes('upholstery') || name.includes('foam shampoo') || name.includes('couch')) return 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301740/servicehub/static/services/cleaning-sofa.jpg';
  if (cat.includes('clean') || cat.includes('sanit') || name.includes('bhk') || name.includes('deep home')) return 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301742/servicehub/static/services/cleaning.jpg';

  // 2. Appliances
  if (name.includes('fridge') || name.includes('refrigerator')) return 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301718/servicehub/static/services/appliance-fridge.jpg';
  if (name.includes('washing') || name.includes('dryer') || name.includes('drum de-scaling')) return 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301719/servicehub/static/services/appliance-washing.jpg';
  if (name.includes('pcb') || (name.includes('inverter') && (cat.includes('ac') || name.includes('ac')))) return 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301716/servicehub/static/services/ac-pcb.jpg';
  if (name.includes('split ac') || name.includes('ac install') || name.includes('dismantle')) return 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301712/servicehub/static/services/ac-install.jpg';
  if (name.includes('jet') || (name.includes('pump') && (cat.includes('ac') || name.includes('ac'))) || (name.includes('deep clean') && cat.includes('ac'))) return 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301714/servicehub/static/services/ac-jet-cleaning.jpg';
  if ((name.includes('gas') || name.includes('coolant') || name.includes('leak')) && (cat.includes('ac') || name.includes('ac'))) return 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301710/servicehub/static/services/ac-gas-leak.jpg';
  if (cat.includes('ac') || cat.includes('cool') || cat.includes('hvac')) return 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301717/servicehub/static/services/ac-repair.jpg';
  if (name.includes('microwave') || name.includes('oven') || cat.includes('appliance')) return 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301721/servicehub/static/services/appliance.jpg';

  // 3. Electrical
  if (name.includes('thermal') || name.includes('safety audit') || name.includes('db scan') || name.includes('audit')) return 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301743/servicehub/static/services/electrical-audit.jpg';
  if (name.includes('inverter') && (name.includes('battery') || name.includes('setup') || name.includes('wiring'))) return 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301745/servicehub/static/services/electrical-inverter.jpg';
  if (cat.includes('elect') || cat.includes('power') || cat.includes('switch') || cat.includes('circuit') || cat.includes('wire') || cat.includes('fan')) return 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301746/servicehub/static/services/electrical.jpg';

  // 4. Plumbing
  if (name.includes('drain') || name.includes('sewer') || name.includes('unclog') || name.includes('snake')) return 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301752/servicehub/static/services/plumbing-drain.jpg';
  if (cat.includes('plumb') || cat.includes('pipe') || cat.includes('leak')) return 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301753/servicehub/static/services/plumbing.jpg';

  // 5. Grooming
  if (name.includes('beard') || name.includes('sculpt') || name.includes('trim')) return 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301747/servicehub/static/services/grooming-beard.jpg';
  if (cat.includes('hair') || cat.includes('salon') || cat.includes('groom') || cat.includes('spa') || cat.includes('beauty') || cat.includes('massage') || cat.includes('facial')) return 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301722/servicehub/static/services/beauty.jpg';

  // 6. Pest Control
  if (name.includes('termite') || name.includes('chemical')) return 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301751/servicehub/static/services/pest-termite.jpg';
  if (name.includes('bed bug') || name.includes('bedbug') || name.includes('vapor')) return 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301749/servicehub/static/services/pest-bedbug.jpg';
  if (cat.includes('pest') || name.includes('cockroach') || name.includes('ant')) return 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301750/servicehub/static/services/pest-cockroach.jpg';

  // 7. Carpentry
  if (cat.includes('carpent') || name.includes('lock') || name.includes('hinge') || name.includes('wood') || name.includes('door') || name.includes('wardrobe')) return 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301724/servicehub/static/services/carpentry-lock.jpg';

  return 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301742/servicehub/static/services/cleaning.jpg';
};

export const getServiceImageUrl = (srv: any): string => {
  if (!srv) return 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301742/servicehub/static/services/cleaning.jpg';

  // 1. Direct explicit local path match (when it is a specific dedicated service image)
  if (srv.imageUrl && typeof srv.imageUrl === 'string' && srv.imageUrl.startsWith('/services/') && !srv.imageUrl.endsWith('https://res.cloudinary.com/cevbjkcc/image/upload/v1798301742/servicehub/static/services/cleaning.jpg') && !srv.imageUrl.endsWith('https://res.cloudinary.com/cevbjkcc/image/upload/v1798301721/servicehub/static/services/appliance.jpg') && !srv.imageUrl.endsWith('https://res.cloudinary.com/cevbjkcc/image/upload/v1798301746/servicehub/static/services/electrical.jpg') && !srv.imageUrl.endsWith('https://res.cloudinary.com/cevbjkcc/image/upload/v1798301753/servicehub/static/services/plumbing.jpg') && !srv.imageUrl.endsWith('https://res.cloudinary.com/cevbjkcc/image/upload/v1798301722/servicehub/static/services/beauty.jpg')) {
    return srv.imageUrl;
  }
  if (srv.image && typeof srv.image === 'string' && srv.image.startsWith('/services/') && !srv.image.endsWith('https://res.cloudinary.com/cevbjkcc/image/upload/v1798301742/servicehub/static/services/cleaning.jpg') && !srv.image.endsWith('https://res.cloudinary.com/cevbjkcc/image/upload/v1798301721/servicehub/static/services/appliance.jpg') && !srv.image.endsWith('https://res.cloudinary.com/cevbjkcc/image/upload/v1798301746/servicehub/static/services/electrical.jpg') && !srv.image.endsWith('https://res.cloudinary.com/cevbjkcc/image/upload/v1798301753/servicehub/static/services/plumbing.jpg') && !srv.image.endsWith('https://res.cloudinary.com/cevbjkcc/image/upload/v1798301722/servicehub/static/services/beauty.jpg')) {
    return srv.image;
  }

  // 2. Intelligent keyword match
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
