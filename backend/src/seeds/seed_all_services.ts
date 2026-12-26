import { connectDB, disconnectDB } from '../config/db.js';
import { CategoryModel } from '../models/Category.js';
import { ServiceModel } from '../models/Service.js';

const CATEGORIES_DATA = [
  {
    name: 'AC & Appliance Repair',
    slug: 'ac-repair',
    description: 'Jet pump servicing, gas recharging, washing machine and refrigerator fixes.',
    icon: 'wind',
    imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_1200/v1798301818/servicehub/catalog/photo-1621905252507-b35492cc74b4.jpg',
    sortOrder: 1,
  },
  {
    name: 'Deep Cleaning',
    slug: 'cleaning',
    description: 'Comprehensive home sanitization, kitchen grease removal, and sofa shampooing.',
    icon: 'spray-can',
    imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_1200/v1798301801/servicehub/catalog/photo-1581578731548-c64695cc6952.jpg',
    sortOrder: 2,
  },
  {
    name: 'Electrician',
    slug: 'electrician',
    description: 'Certified wiring, short-circuit diagnostics, fixture mounting, and switches.',
    icon: 'zap',
    imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_1200/v1798301817/servicehub/catalog/photo-1621905251918-48416bd8575a.jpg',
    sortOrder: 3,
  },
  {
    name: 'Plumbing',
    slug: 'plumbing',
    description: 'Expert pipe repairs, tap fixes, drain declogging, and sanitary installations.',
    icon: 'wrench',
    imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_1200/v1798301807/servicehub/catalog/photo-1585704032915-c3400ca199e7.jpg',
    sortOrder: 4,
  },
  {
    name: 'Haircut & Grooming',
    slug: 'haircut-grooming',
    description: 'Men & Women styling, fades, beard sculpting and grooming at your convenience.',
    icon: 'scissors',
    imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_1200/v1798301772/servicehub/catalog/photo-1503951914875-452162b0f3f1.jpg',
    sortOrder: 5,
  },
  {
    name: 'Salon & Spa',
    slug: 'salon-spa',
    description: 'Facials, relaxing massages, pedicures, and organic skin treatments.',
    icon: 'sparkles',
    imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_1200/v1798301786/servicehub/catalog/photo-1540555700478-4be289fbecef.jpg',
    sortOrder: 6,
  },
  {
    name: 'Pest Control & Safety',
    slug: 'pest-control',
    description: 'Cockroach, bed bug, termite, and mosquito eradication with non-toxic solutions.',
    icon: 'shield',
    imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_1200/v1798301820/servicehub/catalog/photo-1628177142898-93e36e4e3a50.jpg',
    sortOrder: 7,
  },
  {
    name: 'Carpentry & Furniture Repair',
    slug: 'carpentry',
    description: 'Master carpentry, door lock repairs, wardrobe fittings, and custom assembly.',
    icon: 'hammer',
    imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_1200/v1798301785/servicehub/catalog/photo-1538688525198-9b88f6f53126.jpg',
    sortOrder: 8,
  },
];

const SERVICES_DATA = [
  // AC & Appliance
  {
    catSlug: 'ac-repair',
    name: 'AC Jet Pump Deep Cleaning',
    slug: 'ac-jet-pump-deep-cleaning',
    description: 'Indoor coil high-pressure wash, outdoor condenser unit cleaning, filter sanitization, and gas pressure diagnostic check.',
    durationMinutes: 60,
    basePrice: 699,
    imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301714/servicehub/static/services/ac-jet-cleaning.jpg',
  },
  {
    catSlug: 'ac-repair',
    name: 'Master AC Gas Leak Repair & Coolant Top-Up',
    slug: 'ac-gas-leak-repair',
    description: 'Nitrogen pressure leak detection, copper brazing joint weld, full vacuumization, and pure R32/R410A gas recharge.',
    durationMinutes: 90,
    basePrice: 1899,
    imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301710/servicehub/static/services/ac-gas-leak.jpg',
  },
  {
    catSlug: 'ac-repair',
    name: 'Split AC Dismantle & Master Installation',
    slug: 'split-ac-installation',
    description: 'Standard wall-mount bracket drilling, core cut wall sleeve, copper flare fitting, vacuum leak check, and vibration test.',
    durationMinutes: 120,
    basePrice: 1299,
    imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301717/servicehub/static/services/ac-repair.jpg',
  },
  {
    catSlug: 'ac-repair',
    name: 'Inverter PCB Board Diagnostic & Circuit Fix',
    slug: 'inverter-pcb-board-diagnostic-repair',
    description: 'Microcontroller multimeter diagnostic, capacitor replacement, sensor soldering, and surge protection testing.',
    durationMinutes: 60,
    basePrice: 849,
    imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301717/servicehub/static/services/ac-repair.jpg',
  },
  {
    catSlug: 'ac-repair',
    name: 'Double-Door Refrigerator Gas Charging & Thermostat Fix',
    slug: 'refrigerator-gas-charging-thermostat-repair',
    description: 'Compressor relay replacement, capillary tube flushing, thermostat calibration, and magnetic door gasket sealing.',
    durationMinutes: 90,
    basePrice: 1149,
    imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301718/servicehub/static/services/appliance-fridge.jpg',
  },
  {
    catSlug: 'ac-repair',
    name: 'Front-Load Washing Machine Drum De-scaling & Repair',
    slug: 'washing-machine-drum-descaling-repair',
    description: 'Motor belt adjustment, drain pump unclogging, spider arm inspection, and high-temp descaling wash.',
    durationMinutes: 75,
    basePrice: 799,
    imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301719/servicehub/static/services/appliance-washing.jpg',
  },

  // Deep Cleaning
  {
    catSlug: 'cleaning',
    name: 'Complete 2BHK Deep Home Sanitization',
    slug: 'complete-2bhk-deep-cleaning',
    description: 'Intensive mechanized scrubbing, bathroom acid-free descaling, kitchen grease removal, balcony wash, and floor buffing.',
    durationMinutes: 180,
    basePrice: 1499,
    imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301742/servicehub/static/services/cleaning.jpg',
  },
  {
    catSlug: 'cleaning',
    name: 'Intense Kitchen Degreasing & Chimney Ultrasonic Scrub',
    slug: 'kitchen-chimney-degreasing',
    description: 'Baffle filter ultrasonic cleaning, stove oil carbonization removal, exhaust fan wash, tile scrub, and granite slab buffing.',
    durationMinutes: 120,
    basePrice: 1249,
    imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301738/servicehub/static/services/cleaning-kitchen.jpg',
  },
  {
    catSlug: 'cleaning',
    name: 'Bathroom Hard Water Stain Removal & Disinfection',
    slug: 'bathroom-hard-water-scrub',
    description: 'Anti-calc descaling on wall tiles, shower enclosure limescale removal, mirror buffing, and hospital-grade commode sanitization.',
    durationMinutes: 60,
    basePrice: 599,
    imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301736/servicehub/static/services/cleaning-bathroom.jpg',
  },
  {
    catSlug: 'cleaning',
    name: 'Sofa & Fabric Upholstery 3-Step Foam Shampooing',
    slug: 'sofa-upholstery-shampooing',
    description: 'High-power dry vacuum extraction, organic active foam injection, stain scrubbing, and 95% moisture extraction.',
    durationMinutes: 90,
    basePrice: 899,
    imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301740/servicehub/static/services/cleaning-sofa.jpg',
  },
  {
    catSlug: 'cleaning',
    name: 'Balcony Pressure Wash & Window Glass Buffing',
    slug: 'balcony-pressure-wash-glass-buffing',
    description: 'High-pressure water jet railing wash, pigeon mess disinfection, sliding window track cleaning, and streak-free buffing.',
    durationMinutes: 45,
    basePrice: 449,
    imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301725/servicehub/static/services/cleaning-balcony.jpg',
  },
  {
    catSlug: 'cleaning',
    name: 'Hardwood & Marble Floor Mechanized Polishing',
    slug: 'hardwood-marble-floor-polishing',
    description: 'Rotary scrubbing machine disc cleaning, crystallized wax polishing, hard water stain removal, and glossy sealant.',
    durationMinutes: 150,
    basePrice: 1699,
    imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301737/servicehub/static/services/cleaning-floor.jpg',
  },

  // Electrical
  {
    catSlug: 'electrician',
    name: 'Switchboard & Circuit Breaker Repair',
    slug: 'switchboard-circuit-repair',
    description: 'Faulty switch & socket modular replacement, earthing test, MCB trip diagnostics, and short-circuit troubleshooting.',
    durationMinutes: 45,
    basePrice: 349,
    imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_1200/v1798301817/servicehub/catalog/photo-1621905251918-48416bd8575a.jpg',
  },
  {
    catSlug: 'electrician',
    name: 'Full Home Electrical Safety Audit & Thermal DB Scan',
    slug: 'electrical-safety-audit',
    description: 'Thermal imaging camera scan of main distribution box, earth leakage breaker testing, load balancing, and hazard report.',
    durationMinutes: 60,
    basePrice: 599,
    imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301743/servicehub/static/services/electrical-audit.jpg',
  },
  {
    catSlug: 'electrician',
    name: 'Inverter & Heavy Battery Setup with Copper Wiring',
    slug: 'inverter-battery-setup',
    description: 'Heavy-duty trolley assembly, pure copper terminal lug crimping, acid gravity check, and bypass switch calibration.',
    durationMinutes: 75,
    basePrice: 799,
    imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301745/servicehub/static/services/electrical-inverter.jpg',
  },
  {
    catSlug: 'electrician',
    name: 'Ceiling Fan & Designer Chandelier High-Rise Mounting',
    slug: 'ceiling-fan-chandelier-mounting',
    description: 'Heavy ceiling fastener anchor drilling, electronic regulator pairing, blade balance weight balancing, and test spin.',
    durationMinutes: 35,
    basePrice: 299,
    imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_1200/v1798301779/servicehub/catalog/photo-1513694203232-719a280e022f.jpg',
  },
  {
    catSlug: 'electrician',
    name: 'Smart Home WiFi Switch & Automation Hub Setup',
    slug: 'smart-home-wifi-automation-setup',
    description: 'Neutral wire conversion, smart touch switchboard wiring, mobile app pairing, Alexa/Google Assistant scene integration.',
    durationMinutes: 90,
    basePrice: 999,
    imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_1200/v1798301790/servicehub/catalog/photo-1558002038-1055907df827.jpg',
  },

  // Plumbing
  {
    catSlug: 'plumbing',
    name: 'Acoustic Leak Detection & Concealed Pipe Welding',
    slug: 'leak-detection-pipe-repair',
    description: 'Acoustic ultrasound sensor hidden wall leak detection, CPVC/GI pipe heating welding, and hydrostatic pressure testing.',
    durationMinutes: 60,
    basePrice: 499,
    imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_1200/v1798301807/servicehub/catalog/photo-1585704032915-c3400ca199e7.jpg',
  },
  {
    catSlug: 'plumbing',
    name: 'High-Pressure Jet Drain & Sewer Line Unclogging',
    slug: 'drain-unclogging-jet-clearing',
    description: 'Motorized rotating steel snake auger clearing, heavy grease dissolution compound, and waste line sanitization.',
    durationMinutes: 45,
    basePrice: 649,
    imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301752/servicehub/static/services/plumbing-drain.jpg',
  },
  {
    catSlug: 'plumbing',
    name: 'Bathroom CP Fitting, Mixer Tap & Diverter Install',
    slug: 'bathroom-cp-fitting-mixer-install',
    description: 'Wall mixer installation, hot/cold water pressure adjustment, PTFE tape thread seal, and overhead rain shower mount.',
    durationMinutes: 40,
    basePrice: 399,
    imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_1200/v1798301804/servicehub/catalog/photo-1584622781564-1d987f7333c1.jpg',
  },
  {
    catSlug: 'plumbing',
    name: 'Overhead Water Tank Deep Scrubbing & UV Sanitization',
    slug: 'overhead-water-tank-cleaning',
    description: 'Sludge slurry dewatering, mechanized rotary stiff brush scrubbing, anti-bacterial chlorine wash, and UV lamp exposure.',
    durationMinutes: 90,
    basePrice: 899,
    imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_1200/v1798301773/servicehub/catalog/photo-1504307651254-35680f356dfd.jpg',
  },
  {
    catSlug: 'plumbing',
    name: 'RO Water Purifier Membrane & Filter Replacement',
    slug: 'ro-water-purifier-filter-membrane-replacement',
    description: 'Spun pre-filter cartridge swap, reverse osmosis 75 GPD membrane change, post-carbon polishing, and TDS water test.',
    durationMinutes: 50,
    basePrice: 549,
    imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_1200/v1798301782/servicehub/catalog/photo-1521791136064-7986c2920216.jpg',
  },

  // Haircut & Grooming / Salon
  {
    catSlug: 'haircut-grooming',
    name: 'Classic Precision Haircut & Styling',
    slug: 'classic-haircut-styling',
    description: 'Detailed facial profile consultation, ergonomic scissor taper, clean straight razor neckline edging, and hair tonic finish.',
    durationMinutes: 45,
    basePrice: 399,
    imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_1200/v1798301772/servicehub/catalog/photo-1503951914875-452162b0f3f1.jpg',
  },
  {
    catSlug: 'haircut-grooming',
    name: 'Premium Scissor Haircut & Beard Sculpting',
    slug: 'premium-haircut-beard-sculpting',
    description: 'Bespoke fade & scissor haircut, hot towel steaming, razor sharp cheek line trimming, and argan beard oil styling.',
    durationMinutes: 60,
    basePrice: 599,
    imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301747/servicehub/static/services/grooming-beard.jpg',
  },
  {
    catSlug: 'haircut-grooming',
    name: 'Activated Charcoal Detox Facial & Acupressure Head Massage',
    slug: 'detan-head-massage-facial',
    description: 'Activated charcoal micro-exfoliation, blackhead ultrasonic extraction, hydrating aloe face pack, and 20-min head massage.',
    durationMinutes: 60,
    basePrice: 799,
    imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_1200/v1798301786/servicehub/catalog/photo-1540555700478-4be289fbecef.jpg',
  },
  {
    catSlug: 'haircut-grooming',
    name: 'Deep Tissue Stress Relief Body Massage (60 Mins)',
    slug: 'deep-tissue-stress-relief-body-massage',
    description: 'Warm organic essential oils, neuromuscular trigger point muscle release, back stiffness therapy, and disposable spa kit.',
    durationMinutes: 60,
    basePrice: 1399,
    imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_1200/v1798301788/servicehub/catalog/photo-1544161515-4ab6ce6db874.jpg',
  },
  {
    catSlug: 'haircut-grooming',
    name: 'Luxury Salon Hair Spa Keratin Smoothing Therapy',
    slug: 'keratin-hair-spa-smoothing-therapy',
    description: 'Hydrolyzed keratin protein cream infusion, nano-mist steam treatment, hair fiber seal, and blowout blowdry finish.',
    durationMinutes: 90,
    basePrice: 1599,
    imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_1200/v1798301793/servicehub/catalog/photo-1560066984-138dadb4c035.jpg',
  },

  // Pest Control
  {
    catSlug: 'pest-control',
    name: 'Cockroach & Ant Shield 2-Stage Bayer Gel Treatment',
    slug: 'cockroach-ant-pest-treatment',
    description: 'Odorless Bayer Maxforce targeted gel dots in kitchen cabinets, crack & crevice anti-ant barrier spray, 90-day warranty.',
    durationMinutes: 60,
    basePrice: 899,
    imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_1200/v1798301820/servicehub/catalog/photo-1628177142898-93e36e4e3a50.jpg',
  },
  {
    catSlug: 'pest-control',
    name: 'Bed Bug Thermal & Permethrin Vapor Eradication',
    slug: 'bed-bug-thermal-vapor-treatment',
    description: 'Mattress seam steam heating, synthetic pyrethroid micro-encapsulated spray, baseboard treatment, and 60-day warranty.',
    durationMinutes: 90,
    basePrice: 1499,
    imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_1200/v1798301821/servicehub/catalog/photo-1632759145351-1d592919f522.jpg',
  },
  {
    catSlug: 'pest-control',
    name: 'Termite Drill & Anti-Termite Chemical Barrier',
    slug: 'termite-drill-chemical-barrier-treatment',
    description: 'Precision drilling at 1-foot intervals along skirting walls, high-pressure termiticide chemical infusion, and wax hole sealing.',
    durationMinutes: 120,
    basePrice: 2199,
    imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_1200/v1798301806/servicehub/catalog/photo-1584634731339-252c581abfc5.jpg',
  },

  // Carpentry
  {
    catSlug: 'carpentry',
    name: 'Door Lock, Brass Handle & Concealed Hinge Repair',
    slug: 'door-lock-handle-hinge-repair',
    description: 'Mortise lock cylinder replacement, sagging main door hinge plane alignment, strike plate adjustment, and lubrication.',
    durationMinutes: 35,
    basePrice: 299,
    imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_1200/v1798301785/servicehub/catalog/photo-1538688525198-9b88f6f53126.jpg',
  },
  {
    catSlug: 'carpentry',
    name: 'Custom Wardrobe Sliding Channel Alignment & Fix',
    slug: 'wardrobe-sliding-channel-alignment',
    description: 'Heavy aluminum bottom track de-grit cleaning, ball bearing nylon roller replacement, soft-close dampener alignment.',
    durationMinutes: 50,
    basePrice: 499,
    imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_1200/v1798301789/servicehub/catalog/photo-1556911220-e15b29be8c8f.jpg',
  },
];

async function seedAllServices() {
  console.log('[Seed] Connecting to MongoDB...');
  await connectDB();

  console.log('[Seed] Upserting categories...');
  const catMap = new Map();
  for (const cat of CATEGORIES_DATA) {
    const doc = await CategoryModel.findOneAndUpdate(
      { slug: cat.slug },
      { $set: cat },
      { upsert: true, new: true }
    );
    catMap.set(cat.slug, doc._id);
    console.log(`  ✓ Category: ${doc.name} (${doc.slug})`);
  }

  console.log('[Seed] Upserting 32 enterprise services...');
  for (const s of SERVICES_DATA) {
    const catId = catMap.get(s.catSlug);
    if (!catId) {
      console.warn(`Category not found for slug: ${s.catSlug}`);
      continue;
    }

    const servicePayload = {
      categoryId: catId,
      name: s.name,
      slug: s.slug,
      description: s.description,
      durationMinutes: s.durationMinutes,
      basePrice: s.basePrice,
      currency: 'INR',
      imageUrl: s.imageUrl,
      isActive: true,
    };

    await ServiceModel.findOneAndUpdate(
      { slug: s.slug },
      { $set: servicePayload },
      { upsert: true, new: true }
    );
    console.log(`  ✓ Service: ${s.name} (₹${s.basePrice})`);
  }

  console.log('[Seed] All categories and services successfully seeded into database!');
  await disconnectDB();
  process.exit(0);
}

seedAllServices().catch((err) => {
  console.error('[Seed Error]:', err);
  process.exit(1);
});
