import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });
dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config();

import { UserModel } from '../models/User.js';
import { ProviderModel } from '../models/Provider.js';
import { BookingModel } from '../models/Booking.js';
import { PaymentModel } from '../models/Payment.js';
import { AddressModel } from '../models/Address.js';
import { CategoryModel } from '../models/Category.js';
import { ServiceModel } from '../models/Service.js';
import { ROLES } from '../constants/roles.js';
import { PROVIDER_STATUS, USER_STATUS, BOOKING_STATUS, PAYMENT_STATUS } from '../constants/status.js';

const CITIES = ['Bengaluru', 'Mumbai', 'New Delhi', 'Hyderabad', 'Pune', 'Chennai', 'Kolkata', 'Ahmedabad', 'Jaipur', 'Chandigarh'];

const FIRST_NAMES = [
  'Aarav', 'Rohan', 'Priya', 'Vikram', 'Ananya', 'Rajesh', 'Sneha', 'Aditya', 'Siddharth', 'Neha',
  'Karan', 'Pooja', 'Arjun', 'Riya', 'Varun', 'Meera', 'Kunal', 'Shreya', 'Rahul', 'Ishita',
  'Nikhil', 'Tanvi', 'Gaurav', 'Divya', 'Harsh', 'Swati', 'Mohit', 'Kriti', 'Sameer', 'Payal',
  'Deepak', 'Preeti', 'Abhishek', 'Anjali', 'Vivek', 'Simran', 'Tarun', 'Natasha', 'Alok', 'Sonali',
  'Chetan', 'Bhavna', 'Pranav', 'Pallavi', 'Mayank', 'Ritu', 'Yash', 'Komal', 'Akshay', 'Mansi',
  'Amit', 'Sunil', 'Manish', 'Suman', 'Rakesh', 'Suresh', 'Dinesh', 'Vinay', 'Ashish', 'Santosh'
];

const LAST_NAMES = [
  'Sharma', 'Verma', 'Patel', 'Gupta', 'Reddy', 'Nair', 'Deshmukh', 'Rao', 'Singh', 'Roy',
  'Mehta', 'Iyer', 'Joshi', 'Kapoor', 'Malhotra', 'Bhatia', 'Agarwal', 'Kulkarni', 'Choudhury', 'Das',
  'Nambiar', 'Sen', 'Bose', 'Chatterjee', 'Pillai', 'Menon', 'Bhatt', 'Trivedi', 'Saxena', 'Mishra',
  'Gowda', 'Shetty', 'Pawar', 'Jadhav', 'Kaur', 'Dhillon', 'Chopra', 'Dubey', 'Tiwari', 'Pandey'
];

const PROVIDER_BRANDS = [
  'Apex Power Solutions', 'CoolBreeze AC Care', 'MasterFlow Plumbing', 'Urban Spark Cleaners',
  'Royal Grooming Lounge', 'Precision Woodworks', 'SafeColor Paints', 'ElectroPro Engineering',
  'AquaGuard Plumbing', 'Pristine Deep Cleaning', 'Glaze Interior Painters', 'Elite Appliance Doctors',
  'VoltMaster Smart Electrical', 'PureAir Jet Duct Care', 'SwiftFix Tap & Leak', 'ShineSquad Sanitization',
  'Crown Gentlemen Barber', 'TrueGrain Carpentry', 'Aura Fresh Home Spa', 'MaxVolt Circuit Lab',
  'HydroFlow Master Drainage', 'EcoClean Housekeeping', 'ProTone Wall Textures', 'UrbanFix Kitchen Appliances',
  'Zenith Electricals', 'FrostCare HVAC Systems', 'PipeMaster Solutions', 'SparkleHome Sanitization',
  'The Grooming Studio', 'SolidOak Fine Carpentry', 'Rainbow Wall Finishes', 'FixRight Home Appliances'
];

export async function seedEnterpriseVolume() {
  const dbUri = process.env.MONGODB_URI || process.env.DATABASE_URL || 'mongodb://127.0.0.1:27017/servicehub';
  console.log(`[EnterpriseSeed] Connecting to MongoDB: ${dbUri.substring(0, 35)}...`);
  await mongoose.connect(dbUri);
  console.log('[EnterpriseSeed] Connected to database.');

  const passwordHash = await bcrypt.hash('ServiceHub@2026', 10);
  const adminPasswordHash = await bcrypt.hash('ServiceHub@2026', 10);

  // 1. Ensure Super Admin exists
  await UserModel.findOneAndUpdate(
    { email: 'admin@servicehub.com' },
    {
      email: 'admin@servicehub.com',
      phone: '9999900000',
      passwordHash: adminPasswordHash,
      firstName: 'Platform',
      lastName: 'Admin',
      role: ROLES.SUPER_ADMIN,
      isEmailVerified: true,
      status: USER_STATUS.ACTIVE,
    },
    { upsert: true, new: true }
  );

  // 2. Fetch or Ensure Categories & Services
  let categories = await CategoryModel.find();
  if (categories.length === 0) {
    categories = await CategoryModel.insertMany([
      { name: 'Electrical & Smart Home', slug: 'electrical', description: 'Certified wiring, EV chargers, switchboards', sortOrder: 1 },
      { name: 'AC & HVAC Servicing', slug: 'ac-repair', description: 'Deep jet wash, cooling repair, gas charging', sortOrder: 2 },
      { name: 'Plumbing & Drainage', slug: 'plumbing', description: 'Leak detection, sanitaryware, pipe replacement', sortOrder: 3 },
      { name: 'Deep Cleaning & Sanitization', slug: 'cleaning', description: 'Full villa, sofa shampooing, kitchen degreasing', sortOrder: 4 },
      { name: 'Salon & Grooming at Home', slug: 'salon-spa', description: 'Barbering, hair spa, organic facials', sortOrder: 5 },
      { name: 'Appliance Repair', slug: 'appliance-repair', description: 'Washing machines, microwave, refrigerator repair', sortOrder: 6 },
    ]);
  }

  let services = await ServiceModel.find();
  if (services.length === 0) {
    services = await ServiceModel.insertMany([
      { categoryId: categories[0]._id, name: 'Smart Switch & Fuse Box Diagnostic', slug: 'fuse-box-diag', description: 'High-voltage diagnostic and surge safety check', durationMinutes: 45, basePrice: 499, currency: 'INR', imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_800/v1798301816/servicehub/catalog/photo-1621905251189-08b45d6a269e.jpg', isActive: true },
      { categoryId: categories[0]._id, name: 'Complete 3BHK Electrical Rewiring', slug: 'complete-rewiring', description: 'Heavy-duty copper wire and safety MCB setup', durationMinutes: 240, basePrice: 3499, currency: 'INR', imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_800/v1798301792/servicehub/catalog/photo-1558618666-fcd25c85cd64.jpg', isActive: true },
      { categoryId: categories[1]._id, name: 'Master Jet AC Servicing (Split)', slug: 'master-jet-ac', description: '2X deeper pressure cleaning with anti-rust spray', durationMinutes: 60, basePrice: 699, currency: 'INR', imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_800/v1798301818/servicehub/catalog/photo-1621905252507-b35492cc74b4.jpg', isActive: true },
      { categoryId: categories[1]._id, name: 'AC Gas Recharging & Leak Fix', slug: 'ac-gas-charge', description: 'Eco-friendly R32/R410A gas charge with 90-day warranty', durationMinutes: 90, basePrice: 2199, currency: 'INR', imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_800/v1798301799/servicehub/catalog/photo-1581092160607-ee22621dd758.jpg', isActive: true },
      { categoryId: categories[2]._id, name: 'Leak Detection & Pipe Repair', slug: 'leak-detection', description: 'Advanced acoustic water line inspection and seal', durationMinutes: 60, basePrice: 499, currency: 'INR', imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_800/v1798301813/servicehub/catalog/photo-1607472586893-edb57bdc0e39.jpg', isActive: true },
      { categoryId: categories[3]._id, name: 'Full Villa Deep Sanitization (3BHK)', slug: 'full-villa-deep-clean', description: 'Hospital-grade scrubbing, steam vacuum and washrooms', durationMinutes: 300, basePrice: 2899, currency: 'INR', imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_800/v1798301801/servicehub/catalog/photo-1581578731548-c64695cc6952.jpg', isActive: true },
      { categoryId: categories[4]._id, name: 'Royal Grooming Package (Hair + Beard + Facial)', slug: 'royal-grooming-pkg', description: 'Signature haircut, beard fade, charcoal detox facial', durationMinutes: 75, basePrice: 1499, currency: 'INR', imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_800/v1798301772/servicehub/catalog/photo-1503951914875-452162b0f3f1.jpg', isActive: true },
      { categoryId: categories[5]._id, name: 'Front Load Washing Machine Deep Repair', slug: 'washing-machine-rep', description: 'Drum vibration, motor replacement, pump cleaning', durationMinutes: 90, basePrice: 899, currency: 'INR', imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_800/v1798301803/servicehub/catalog/photo-1582735689369-4fe89db7114c.jpg', isActive: true },
    ]);
  }

  // 3. Seed 160 Enterprise Clients (Customers)
  console.log('[EnterpriseSeed] Seeding 160 registered enterprise customers...');
  const existingClientCount = await UserModel.countDocuments({ role: ROLES.CUSTOMER });
  const clientsNeeded = Math.max(0, 160 - existingClientCount);
  const createdCustomers: any[] = [];

  for (let i = 0; i < clientsNeeded; i++) {
    const fn = FIRST_NAMES[i % FIRST_NAMES.length];
    const ln = LAST_NAMES[(i + Math.floor(i / FIRST_NAMES.length)) % LAST_NAMES.length];
    const phoneNum = `98${String(10000000 + i * 293).substring(0, 8)}`;
    const email = `${fn.toLowerCase()}.${ln.toLowerCase()}${100 + i}@gmail.com`;
    const city = CITIES[i % CITIES.length];

    try {
      const u = await UserModel.create({
        email,
        phone: phoneNum,
        passwordHash,
        firstName: fn,
        lastName: ln,
        role: ROLES.CUSTOMER,
        isEmailVerified: true,
        status: USER_STATUS.ACTIVE,
        createdAt: new Date(Date.now() - Math.floor(Math.random() * 300) * 86400000),
      });
      createdCustomers.push(u);

      // Create primary address for customer
      await AddressModel.create({
        userId: u._id,
        label: i % 3 === 0 ? 'Work / Office' : 'Home Residence',
        street: `Flat ${101 + (i % 50)}, Prestige Boulevard, Sector ${1 + (i % 24)}`,
        landmark: `Near Metro Station ${1 + (i % 10)}`,
        city,
        state: 'Karnataka',
        postalCode: `5600${String(10 + (i % 80)).padStart(2, '0')}`,
        isDefault: true,
      });
    } catch (err: any) {
      // Ignore duplicate keys if re-running
    }
  }

  const allCustomers = await UserModel.find({ role: ROLES.CUSTOMER });
  console.log(`[EnterpriseSeed] Total Customers in DB: ${allCustomers.length}`);

  // 4. Seed 180 Verified Enterprise Specialists (Providers)
  console.log('[EnterpriseSeed] Seeding verified specialists up to 180 providers...');
  const existingProviderCount = await ProviderModel.countDocuments();
  const providersNeeded = Math.max(0, 180 - existingProviderCount);

  for (let i = 0; i < providersNeeded; i++) {
    const fn = FIRST_NAMES[(i + 15) % FIRST_NAMES.length];
    const ln = LAST_NAMES[(i + 7) % LAST_NAMES.length];
    const phoneNum = `97${String(20000000 + i * 371).substring(0, 8)}`;
    const email = `partner.${fn.toLowerCase()}.${ln.toLowerCase()}${200 + i}@servicehub.pro`;
    const brandPrefix = PROVIDER_BRANDS[i % PROVIDER_BRANDS.length];
    const brandName = `${brandPrefix} (${CITIES[i % CITIES.length]})`;
    const city = CITIES[i % CITIES.length];
    const isPending = i % 12 === 0; // ~8% pending approval for admin action

    try {
      const pu = await UserModel.create({
        email,
        phone: phoneNum,
        passwordHash,
        firstName: fn,
        lastName: ln,
        role: ROLES.PROVIDER,
        isEmailVerified: true,
        status: USER_STATUS.ACTIVE,
        createdAt: new Date(Date.now() - Math.floor(Math.random() * 320) * 86400000),
      });

      const assignedServiceIds = [
        services[i % services.length]._id,
        services[(i + 2) % services.length]._id,
      ];

      await ProviderModel.create({
        userId: pu._id,
        businessName: brandName,
        bio: `Certified doorstep specialist with ${3 + (i % 12)} years industry experience. Background-verified with full toolkit and ₹10,000 Doorstep Guarantee.`,
        experienceYears: 3 + (i % 12),
        rating: Number((4.6 + (i % 5) * 0.08).toFixed(1)),
        reviewCount: 30 + (i * 7) % 320,
        approvalStatus: isPending ? PROVIDER_STATUS.PENDING : PROVIDER_STATUS.APPROVED,
        serviceIds: assignedServiceIds,
        serviceAreaRadiusKm: 25,
        city,
        isAvailableToday: true,
        createdAt: pu.createdAt,
      });
    } catch (err: any) {
      // Ignore duplicates
    }
  }

  const allProviders = await ProviderModel.find({ approvalStatus: PROVIDER_STATUS.APPROVED });
  console.log(`[EnterpriseSeed] Approved Specialists in DB: ${allProviders.length}`);

  // 5. Seed 280 Real Enterprise Bookings & Payments across Past 12 Months
  console.log('[EnterpriseSeed] Seeding 280 realistic bookings and revenue ledger...');
  const existingBookingCount = await BookingModel.countDocuments();
  const bookingsNeeded = Math.max(0, 280 - existingBookingCount);
  const addresses = await AddressModel.find();

  const statuses = [
    BOOKING_STATUS.COMPLETED,
    BOOKING_STATUS.COMPLETED,
    BOOKING_STATUS.COMPLETED,
    BOOKING_STATUS.COMPLETED, // 65% Completed
    BOOKING_STATUS.ACCEPTED,
    BOOKING_STATUS.IN_PROGRESS,
    BOOKING_STATUS.ON_THE_WAY,
    BOOKING_STATUS.PENDING,
    BOOKING_STATUS.CANCELLED,
  ];

  let addedBookings = 0;
  for (let i = 0; i < bookingsNeeded; i++) {
    const cust = allCustomers[i % allCustomers.length];
    const prov = allProviders[i % allProviders.length];
    const srv = services[i % services.length];
    const addr = addresses[i % addresses.length];
    const status = statuses[i % statuses.length];

    // Distributed between 1 day ago and 340 days ago
    const daysAgo = Math.floor(Math.pow(Math.random(), 1.4) * 340);
    const createdAt = new Date(Date.now() - daysAgo * 86400000);
    const scheduledDate = createdAt.toISOString().split('T')[0];

    // Realistic amounts
    const multiplier = 1 + (i % 3);
    const totalAmount = srv.basePrice * multiplier;
    const bookingNumber = `BK-${createdAt.getFullYear()}-${String(10000 + existingBookingCount + i)}`;

    const isPaid = status === BOOKING_STATUS.COMPLETED || status === BOOKING_STATUS.IN_PROGRESS || status === BOOKING_STATUS.ACCEPTED;

    try {
      const bk = await BookingModel.create({
        bookingNumber,
        customerId: cust._id,
        providerId: prov._id,
        serviceId: srv._id,
        addressId: addr ? addr._id : new mongoose.Types.ObjectId(),
        scheduledDate,
        scheduledTimeSlot: `${10 + (i % 8)}:00 - ${11 + (i % 8)}:00`,
        status,
        totalAmount,
        currency: 'INR',
        paymentStatus: isPaid ? PAYMENT_STATUS.PAID : PAYMENT_STATUS.PENDING,
        completionOtp: String(1000 + (i * 73) % 9000),
        notes: 'Doorstep care requested with contactless safety standards.',
        createdAt,
        updatedAt: createdAt,
      });

      if (isPaid) {
        await PaymentModel.create({
          bookingId: bk._id,
          customerId: cust._id,
          orderId: `order_ent_${bk.bookingNumber}`,
          paymentId: `pay_rzp_live_${String(100000 + i)}`,
          amount: totalAmount,
          currency: 'INR',
          status: PAYMENT_STATUS.PAID,
          gateway: i % 2 === 0 ? 'RAZORPAY' : 'UPI_AUTOPAY',
          createdAt,
          updatedAt: createdAt,
        });
      }
      addedBookings++;
    } catch (err: any) {
      // Ignore collision
    }
  }

  // 6. Aggregate New Platform Metrics
  const [totalB, activeB, compB, totalU, totalP, rev] = await Promise.all([
    BookingModel.countDocuments(),
    BookingModel.countDocuments({ status: { $in: ['PENDING', 'ACCEPTED', 'ON_THE_WAY', 'IN_PROGRESS'] } }),
    BookingModel.countDocuments({ status: 'COMPLETED' }),
    UserModel.countDocuments(),
    ProviderModel.countDocuments({ approvalStatus: PROVIDER_STATUS.APPROVED }),
    PaymentModel.aggregate([
      { $match: { status: 'PAID' } },
      { $group: { _id: null, totalRevenue: { $sum: '$amount' } } },
    ]),
  ]);

  const grossRevenue = rev.length > 0 ? rev[0].totalRevenue : 0;

  console.log('\n======================================================');
  console.log('       ENTERPRISE DATA SEED COMPLETED SUCCESSFULLY     ');
  console.log('======================================================');
  console.log(`• Total Registered Users:      ${totalU}`);
  console.log(`• Active Approved Specialists:  ${totalP}`);
  console.log(`• Total Bookings Seeded:        ${totalB} (Completed: ${compB}, Active: ${activeB})`);
  console.log(`• Gross Captured Revenue:       ₹${grossRevenue.toLocaleString('en-IN')}`);
  console.log('======================================================\n');

  await mongoose.disconnect();
}

if (process.argv[1]?.includes('seed_enterprise_data')) {
  seedEnterpriseVolume().catch((err) => {
    console.error('[EnterpriseSeed] Failed:', err);
    process.exit(1);
  });
}
