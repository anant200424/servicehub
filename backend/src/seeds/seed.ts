import mongoose from 'mongoose';
import { connectDB, disconnectDB } from '../config/db.js';
import { UserModel } from '../models/User.js';
import { CategoryModel } from '../models/Category.js';
import { ServiceModel } from '../models/Service.js';
import { ProviderModel } from '../models/Provider.js';
import { ProviderServiceModel } from '../models/ProviderService.js';
import { AvailabilityModel } from '../models/Availability.js';
import { AddressModel } from '../models/Address.js';
import { BookingModel } from '../models/Booking.js';
import { BookingStatusHistoryModel } from '../models/BookingStatusHistory.js';
import { PaymentModel } from '../models/Payment.js';
import { PaymentTransactionModel } from '../models/PaymentTransaction.js';
import { ReviewModel } from '../models/Review.js';
import { NotificationModel } from '../models/Notification.js';
import { AuditLogModel } from '../models/AuditLog.js';
import { NotificationService } from '../services/notificationService.js';
import { hashPassword } from '../utils/crypto.js';
import { ROLES } from '../constants/roles.js';
import { BOOKING_STATUS, PAYMENT_STATUS, PROVIDER_STATUS, USER_STATUS } from '../constants/status.js';

export async function seedDatabase(shouldDisconnect = false) {
  console.log('[Seed] Starting database seed...');
  if (mongoose.connection.readyState === 0) {
    await connectDB();
  }

  // Clear existing collections
  await Promise.all([
    UserModel.deleteMany({}),
    CategoryModel.deleteMany({}),
    ServiceModel.deleteMany({}),
    ProviderModel.deleteMany({}),
    ProviderServiceModel.deleteMany({}),
    AvailabilityModel.deleteMany({}),
    AddressModel.deleteMany({}),
    BookingModel.deleteMany({}),
    BookingStatusHistoryModel.deleteMany({}),
    PaymentModel.deleteMany({}),
    PaymentTransactionModel.deleteMany({}),
    ReviewModel.deleteMany({}),
    NotificationModel.deleteMany({}),
    AuditLogModel.deleteMany({}),
  ]);
  console.log('[Seed] Cleared existing collections.');

  // 1. Create Users
  const defaultPassword = await hashPassword('ServiceHub@2026');

  const admin = await UserModel.create({
    email: 'admin@servicehub.com',
    phone: '9876543210',
    passwordHash: defaultPassword,
    firstName: 'Platform',
    lastName: 'Admin',
    role: ROLES.ADMIN,
    isEmailVerified: true,
    status: USER_STATUS.ACTIVE,
  });

  const manager = await UserModel.create({
    email: 'manager@servicehub.com',
    phone: '9876543211',
    passwordHash: defaultPassword,
    firstName: 'Operations',
    lastName: 'Manager',
    role: ROLES.MANAGER,
    isEmailVerified: true,
    status: USER_STATUS.ACTIVE,
  });

  const customerAlex = await UserModel.create({
    email: 'alex@servicehub.com',
    phone: '9876543212',
    passwordHash: defaultPassword,
    firstName: 'Alex',
    lastName: 'Johnson',
    role: ROLES.CUSTOMER,
    isEmailVerified: true,
    status: USER_STATUS.ACTIVE,
  });

  const customerClient = await UserModel.create({
    email: 'client@servicehub.com',
    phone: '9876543214',
    passwordHash: defaultPassword,
    firstName: 'Client',
    lastName: 'User',
    role: ROLES.CUSTOMER,
    isEmailVerified: true,
    status: USER_STATUS.ACTIVE,
  });

  const customerPriya = await UserModel.create({
    email: 'priya@servicehub.com',
    phone: '9876543213',
    passwordHash: defaultPassword,
    firstName: 'Priya',
    lastName: 'Sharma',
    role: ROLES.CUSTOMER,
    isEmailVerified: true,
    status: USER_STATUS.ACTIVE,
  });

  // Provider Users
  const providerVikramDirectUser = await UserModel.create({
    email: 'vikram@servicehub.com',
    phone: '9876543219',
    passwordHash: defaultPassword,
    firstName: 'Vikram',
    lastName: 'Patel',
    role: ROLES.PROVIDER,
    isEmailVerified: true,
    status: USER_STATUS.ACTIVE,
    avatarUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_400/v1798301784/servicehub/catalog/photo-1534528741775-53994a69daeb.jpg',
  });

  const providerGeneralUser = await UserModel.create({
    email: 'provider@servicehub.com',
    phone: '9876543218',
    passwordHash: defaultPassword,
    firstName: 'Specialist',
    lastName: 'Partner',
    role: ROLES.PROVIDER,
    isEmailVerified: true,
    status: USER_STATUS.ACTIVE,
    avatarUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_400/v1798301775/servicehub/catalog/photo-1507003211169-0a1dd7228f2d.jpg',
  });

  const providerVikramUser = await UserModel.create({
    email: 'vikram.barber@servicehub.com',
    phone: '9876543220',
    passwordHash: defaultPassword,
    firstName: 'Vikram',
    lastName: 'Patel',
    role: ROLES.PROVIDER,
    isEmailVerified: true,
    status: USER_STATUS.ACTIVE,
    avatarUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_400/v1798301784/servicehub/catalog/photo-1534528741775-53994a69daeb.jpg',
  });

  const providerAnanyaUser = await UserModel.create({
    email: 'ananya.salon@servicehub.com',
    phone: '9876543221',
    passwordHash: defaultPassword,
    firstName: 'Ananya',
    lastName: 'Sen',
    role: ROLES.PROVIDER,
    isEmailVerified: true,
    status: USER_STATUS.ACTIVE,
    avatarUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_400/v1798301798/servicehub/catalog/photo-1580489944761-15a19d654956.jpg',
  });

  const providerSureshUser = await UserModel.create({
    email: 'suresh.plumber@servicehub.com',
    phone: '9876543222',
    passwordHash: defaultPassword,
    firstName: 'Suresh',
    lastName: 'Kumar',
    role: ROLES.PROVIDER,
    isEmailVerified: true,
    status: USER_STATUS.ACTIVE,
    avatarUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_400/v1798301775/servicehub/catalog/photo-1507003211169-0a1dd7228f2d.jpg',
  });

  const providerRameshUser = await UserModel.create({
    email: 'ramesh.electric@servicehub.com',
    phone: '9876543223',
    passwordHash: defaultPassword,
    firstName: 'Ramesh',
    lastName: 'Rao',
    role: ROLES.PROVIDER,
    isEmailVerified: true,
    status: USER_STATUS.ACTIVE,
    avatarUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_400/v1798301769/servicehub/catalog/photo-1500648767791-00dcc994a43e.jpg',
  });

  const providerSunitaUser = await UserModel.create({
    email: 'sunita.cleaning@servicehub.com',
    phone: '9876543224',
    passwordHash: defaultPassword,
    firstName: 'Sunita',
    lastName: 'Devi',
    role: ROLES.PROVIDER,
    isEmailVerified: true,
    status: USER_STATUS.ACTIVE,
    avatarUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_400/v1798301797/servicehub/catalog/photo-1573496359142-b8d87734a5a2.jpg',
  });

  const providerArshadUser = await UserModel.create({
    email: 'arshad.ac@servicehub.com',
    phone: '9876543225',
    passwordHash: defaultPassword,
    firstName: 'Arshad',
    lastName: 'Khan',
    role: ROLES.PROVIDER,
    isEmailVerified: true,
    status: USER_STATUS.ACTIVE,
    avatarUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_400/v1798301774/servicehub/catalog/photo-1506794778202-cad84cf45f1d.jpg',
  });

  const providerSunilUser = await UserModel.create({
    email: 'sunil.ac@servicehub.com',
    phone: '9876543226',
    passwordHash: defaultPassword,
    firstName: 'Sunil',
    lastName: 'Patil',
    role: ROLES.PROVIDER,
    isEmailVerified: true,
    status: USER_STATUS.ACTIVE,
    avatarUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_400/v1798301781/servicehub/catalog/photo-1519085360753-af0119f7cbe7.jpg',
  });

  const providerRajeshUser = await UserModel.create({
    email: 'rajesh.plumbing@servicehub.com',
    phone: '9876543227',
    passwordHash: defaultPassword,
    firstName: 'Rajesh',
    lastName: 'Gowda',
    role: ROLES.PROVIDER,
    isEmailVerified: true,
    status: USER_STATUS.ACTIVE,
    avatarUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_400/v1798301765/servicehub/catalog/photo-1472099645785-5658abf4ff4e.jpg',
  });

  const providerSantoshUser = await UserModel.create({
    email: 'santosh.plumbing@servicehub.com',
    phone: '9876543228',
    passwordHash: defaultPassword,
    firstName: 'Santosh',
    lastName: 'Nair',
    role: ROLES.PROVIDER,
    isEmailVerified: true,
    status: USER_STATUS.ACTIVE,
    avatarUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_400/v1798301783/servicehub/catalog/photo-1522075469751-3a6694fb2f61.jpg',
  });

  const providerManojUser = await UserModel.create({
    email: 'manoj.electric@servicehub.com',
    phone: '9876543229',
    passwordHash: defaultPassword,
    firstName: 'Manoj',
    lastName: 'Verma',
    role: ROLES.PROVIDER,
    isEmailVerified: true,
    status: USER_STATUS.ACTIVE,
    avatarUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_400/v1798301775/servicehub/catalog/photo-1507003211169-0a1dd7228f2d.jpg',
  });

  const providerDeepakUser = await UserModel.create({
    email: 'deepak.electric@servicehub.com',
    phone: '9876543230',
    passwordHash: defaultPassword,
    firstName: 'Deepak',
    lastName: 'Iyer',
    role: ROLES.PROVIDER,
    isEmailVerified: true,
    status: USER_STATUS.ACTIVE,
    avatarUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_400/v1798301769/servicehub/catalog/photo-1500648767791-00dcc994a43e.jpg',
  });

  const providerRahulUser = await UserModel.create({
    email: 'rahul.barber@servicehub.com',
    phone: '9876543231',
    passwordHash: defaultPassword,
    firstName: 'Rahul',
    lastName: 'Sharma',
    role: ROLES.PROVIDER,
    isEmailVerified: true,
    status: USER_STATUS.ACTIVE,
    avatarUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_400/v1798301781/servicehub/catalog/photo-1519085360753-af0119f7cbe7.jpg',
  });

  const providerArjunUser = await UserModel.create({
    email: 'arjun.salon@servicehub.com',
    phone: '9876543232',
    passwordHash: defaultPassword,
    firstName: 'Arjun',
    lastName: 'Mehta',
    role: ROLES.PROVIDER,
    isEmailVerified: true,
    status: USER_STATUS.ACTIVE,
    avatarUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_400/v1798301774/servicehub/catalog/photo-1506794778202-cad84cf45f1d.jpg',
  });

  const providerKavitaUser = await UserModel.create({
    email: 'kavita.clean@servicehub.com',
    phone: '9876543233',
    passwordHash: defaultPassword,
    firstName: 'Kavita',
    lastName: 'Deshmukh',
    role: ROLES.PROVIDER,
    isEmailVerified: true,
    status: USER_STATUS.ACTIVE,
    avatarUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_400/v1798301798/servicehub/catalog/photo-1580489944761-15a19d654956.jpg',
  });

  const providerRaviUser = await UserModel.create({
    email: 'ravi.clean@servicehub.com',
    phone: '9876543234',
    passwordHash: defaultPassword,
    firstName: 'Ravi',
    lastName: 'Shankar',
    role: ROLES.PROVIDER,
    isEmailVerified: true,
    status: USER_STATUS.ACTIVE,
    avatarUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_400/v1798301765/servicehub/catalog/photo-1472099645785-5658abf4ff4e.jpg',
  });

  console.log('[Seed] Users seeded successfully.');

  // 2. Create Categories
  const catHaircut = await CategoryModel.create({
    name: 'Haircut & Grooming',
    slug: 'haircut-grooming',
    description: 'Men & Women styling, fades, beard sculpting and grooming at your convenience.',
    icon: 'scissors',
    imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_800/v1798301772/servicehub/catalog/photo-1503951914875-452162b0f3f1.jpg',
    sortOrder: 1,
  });

  const catSalon = await CategoryModel.create({
    name: 'Salon & Spa',
    slug: 'salon-spa',
    description: 'Facials, relaxing massages, pedicures, and organic skin treatments.',
    icon: 'sparkles',
    imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_800/v1798301795/servicehub/catalog/photo-1560750588-73207b1ef5b8.jpg',
    sortOrder: 2,
  });

  const catPlumbing = await CategoryModel.create({
    name: 'Plumbing',
    slug: 'plumbing',
    description: 'Expert pipe repairs, tap fixes, drain declogging, and sanitary installations.',
    icon: 'wrench',
    imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_800/v1798301813/servicehub/catalog/photo-1607472586893-edb57bdc0e39.jpg',
    sortOrder: 3,
  });

  const catElectrician = await CategoryModel.create({
    name: 'Electrician',
    slug: 'electrician',
    description: 'Certified wiring, short-circuit diagnostics, fixture mounting, and switches.',
    icon: 'zap',
    imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_800/v1798301816/servicehub/catalog/photo-1621905251189-08b45d6a269e.jpg',
    sortOrder: 4,
  });

  const catCleaning = await CategoryModel.create({
    name: 'Deep Cleaning',
    slug: 'cleaning',
    description: 'Comprehensive home sanitization, kitchen grease removal, and sofa shampooing.',
    icon: 'spray-can',
    imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_800/v1798301801/servicehub/catalog/photo-1581578731548-c64695cc6952.jpg',
    sortOrder: 5,
  });

  const catAC = await CategoryModel.create({
    name: 'AC & Appliance Repair',
    slug: 'ac-repair',
    description: 'Jet pump servicing, gas recharging, washing machine and refrigerator fixes.',
    icon: 'wind',
    imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_800/v1798301818/servicehub/catalog/photo-1621905252507-b35492cc74b4.jpg',
    sortOrder: 6,
  });

  console.log('[Seed] Categories seeded successfully.');

  // 3. Create Services
  const srvClassicHaircut = await ServiceModel.create({
    categoryId: catHaircut._id,
    name: 'Classic Haircut & Styling',
    slug: 'classic-haircut-styling',
    description: 'Consultation, precision scissor haircut, clean neckline razor shave, and styled finish.',
    durationMinutes: 45,
    basePrice: 399,
    imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_1200/v1798301772/servicehub/catalog/photo-1503951914875-452162b0f3f1.jpg',
  });

  const srvBeardCombo = await ServiceModel.create({
    categoryId: catHaircut._id,
    name: 'Premium Haircut & Beard Sculpting',
    slug: 'premium-haircut-beard-sculpting',
    description: 'Signature haircut accompanied by hot towel treatment and razor-sharp beard edging.',
    durationMinutes: 60,
    basePrice: 599,
    imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_1200/v1798301819/servicehub/catalog/photo-1622286342621-4bd786c2447c.jpg',
  });

  const srvPipeRepair = await ServiceModel.create({
    categoryId: catPlumbing._id,
    name: 'Leak Detection & Pipe Repair',
    slug: 'leak-detection-pipe-repair',
    description: 'Rapid resolution for leaking joints, high-pressure pipes, and fixture leaks.',
    durationMinutes: 60,
    basePrice: 499,
    imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_1200/v1798301807/servicehub/catalog/photo-1585704032915-c3400ca199e7.jpg',
  });

  const srvSwitchboard = await ServiceModel.create({
    categoryId: catElectrician._id,
    name: 'Switchboard & Circuit Repair',
    slug: 'switchboard-circuit-repair',
    description: 'Complete inspection of faulty electrical points, MCB trips, and rewiring.',
    durationMinutes: 45,
    basePrice: 349,
    imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_1200/v1798301817/servicehub/catalog/photo-1621905251918-48416bd8575a.jpg',
  });

  const srvHomeClean = await ServiceModel.create({
    categoryId: catCleaning._id,
    name: 'Complete 2BHK Deep Cleaning',
    slug: 'complete-2bhk-deep-cleaning',
    description: 'Intensive mechanized scrubbing, bathroom descaling, balcony wash, and floor buffing.',
    durationMinutes: 180,
    basePrice: 1499,
    imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_1200/v1798301801/servicehub/catalog/photo-1581578731548-c64695cc6952.jpg',
  });

  const srvACJetService = await ServiceModel.create({
    categoryId: catAC._id,
    name: 'AC Jet Pump Deep Cleaning',
    slug: 'ac-jet-pump-deep-cleaning',
    description: 'Indoor coil high-pressure wash, outdoor condenser unit cleaning, and gas check.',
    durationMinutes: 60,
    basePrice: 699,
    imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_1200/v1798301818/servicehub/catalog/photo-1621905252507-b35492cc74b4.jpg',
  });

  console.log('[Seed] Services seeded successfully.');

  // 4. Create Providers
  const prvVikram = await ProviderModel.create({
    userId: providerVikramUser._id,
    businessName: 'The Grooming Lounge',
    bio: 'Master barber with over 8 years experience in precision fades, classic scissor work, and luxury beard care.',
    experienceYears: 8,
    rating: 4.9,
    reviewCount: 48,
    approvalStatus: PROVIDER_STATUS.APPROVED,
    serviceIds: [srvClassicHaircut._id, srvBeardCombo._id],
    city: 'Bengaluru',
    serviceAreaRadiusKm: 15,
  });

  await ProviderModel.create({
    userId: providerVikramDirectUser._id,
    businessName: 'Vikram Salon & Styling Pro',
    bio: 'Expert haircut, beard sculpting, and hair styling services.',
    experienceYears: 9,
    rating: 4.95,
    reviewCount: 65,
    approvalStatus: PROVIDER_STATUS.APPROVED,
    serviceIds: [srvClassicHaircut._id, srvBeardCombo._id],
    city: 'Bengaluru',
    serviceAreaRadiusKm: 20,
  });

  await ProviderModel.create({
    userId: providerGeneralUser._id,
    businessName: 'Prime Specialist Services',
    bio: 'Verified multi-domain home specialist partner.',
    experienceYears: 5,
    rating: 4.88,
    reviewCount: 40,
    approvalStatus: PROVIDER_STATUS.APPROVED,
    serviceIds: [srvHomeClean._id, srvSwitchboard._id],
    city: 'Bengaluru',
    serviceAreaRadiusKm: 15,
  });

  const prvAnanya = await ProviderModel.create({
    userId: providerAnanyaUser._id,
    businessName: 'Ananya Hair & Beauty Studio',
    bio: 'Certified styling artist specializing in contemporary cuts, blowouts, and restorative hair treatments.',
    experienceYears: 6,
    rating: 4.8,
    reviewCount: 35,
    approvalStatus: PROVIDER_STATUS.APPROVED,
    serviceIds: [srvClassicHaircut._id],
    city: 'Bengaluru',
    serviceAreaRadiusKm: 12,
  });

  const prvSuresh = await ProviderModel.create({
    userId: providerSureshUser._id,
    businessName: 'Apex Plumbing Solutions',
    bio: 'Licensed professional plumber with comprehensive equipment for water leak detection and sanitary fittings.',
    experienceYears: 10,
    rating: 4.9,
    reviewCount: 62,
    approvalStatus: PROVIDER_STATUS.APPROVED,
    serviceIds: [srvPipeRepair._id],
    city: 'Bengaluru',
    serviceAreaRadiusKm: 20,
  });

  const prvRamesh = await ProviderModel.create({
    userId: providerRameshUser._id,
    businessName: 'VoltCare Electrical Services',
    bio: 'Government certified wireman expert in household safety, circuit diagnosis, and modern lighting installations.',
    experienceYears: 7,
    rating: 4.7,
    reviewCount: 29,
    approvalStatus: PROVIDER_STATUS.APPROVED,
    serviceIds: [srvSwitchboard._id],
    city: 'Bengaluru',
    serviceAreaRadiusKm: 18,
  });

  const prvSunita = await ProviderModel.create({
    userId: providerSunitaUser._id,
    businessName: 'SparkleClean Home Care',
    bio: 'Dedicated team providing mechanized home sanitation, kitchen degreasing, and eco-friendly home hygiene.',
    experienceYears: 5,
    rating: 4.9,
    reviewCount: 54,
    approvalStatus: PROVIDER_STATUS.APPROVED,
    serviceIds: [srvHomeClean._id],
    city: 'Bengaluru',
    serviceAreaRadiusKm: 25,
  });

  const prvArshad = await ProviderModel.create({
    userId: providerArshadUser._id,
    businessName: 'CoolBreeze AC Care & Jet Wash',
    bio: 'Certified HVAC technician specializing in indoor coil jet cleaning, anti-bacterial foam wash, and gas pressure check.',
    experienceYears: 9,
    rating: 4.92,
    reviewCount: 84,
    approvalStatus: PROVIDER_STATUS.APPROVED,
    serviceIds: [srvACJetService._id],
    city: 'Bengaluru',
    serviceAreaRadiusKm: 25,
  });

  const prvSunil = await ProviderModel.create({
    userId: providerSunilUser._id,
    businessName: 'FrostTech Aircon Solutions',
    bio: 'Comprehensive air conditioner servicing, deep chemical coil cleaning, and compressor diagnostics.',
    experienceYears: 7,
    rating: 4.85,
    reviewCount: 42,
    approvalStatus: PROVIDER_STATUS.APPROVED,
    serviceIds: [srvACJetService._id],
    city: 'Bengaluru',
    serviceAreaRadiusKm: 20,
  });

  const prvRajesh = await ProviderModel.create({
    userId: providerRajeshUser._id,
    businessName: 'Kaveri Pipe & Leak Fixers',
    bio: 'Senior plumbing specialist with advanced thermal leak detectors and high-pressure drainage machines.',
    experienceYears: 11,
    rating: 4.94,
    reviewCount: 96,
    approvalStatus: PROVIDER_STATUS.APPROVED,
    serviceIds: [srvPipeRepair._id],
    city: 'Bengaluru',
    serviceAreaRadiusKm: 22,
  });

  const prvSantosh = await ProviderModel.create({
    userId: providerSantoshUser._id,
    businessName: 'QuickFlow Sanitary Works',
    bio: 'Rapid emergency plumbing, bathroom fitting overhauls, and tap pressure restoration.',
    experienceYears: 6,
    rating: 4.81,
    reviewCount: 38,
    approvalStatus: PROVIDER_STATUS.APPROVED,
    serviceIds: [srvPipeRepair._id],
    city: 'Bengaluru',
    serviceAreaRadiusKm: 16,
  });

  const prvManoj = await ProviderModel.create({
    userId: providerManojUser._id,
    businessName: 'SparkTech Home Wiring',
    bio: 'Specialist in smart home switchboards, MCB trip diagnostics, and concealed wall wiring.',
    experienceYears: 8,
    rating: 4.88,
    reviewCount: 63,
    approvalStatus: PROVIDER_STATUS.APPROVED,
    serviceIds: [srvSwitchboard._id],
    city: 'Bengaluru',
    serviceAreaRadiusKm: 20,
  });

  const prvDeepak = await ProviderModel.create({
    userId: providerDeepakUser._id,
    businessName: 'Apex Power Solutions',
    bio: 'Industrial-grade wiring expert for residential complexes, heavy appliance lines, and surge protection.',
    experienceYears: 12,
    rating: 4.96,
    reviewCount: 112,
    approvalStatus: PROVIDER_STATUS.APPROVED,
    serviceIds: [srvSwitchboard._id],
    city: 'Bengaluru',
    serviceAreaRadiusKm: 25,
  });

  const prvRahul = await ProviderModel.create({
    userId: providerRahulUser._id,
    businessName: 'Blade & Fade Studio',
    bio: 'Artisan stylist known for high-contrast skin fades, textured crops, and organic facial grooming.',
    experienceYears: 6,
    rating: 4.89,
    reviewCount: 57,
    approvalStatus: PROVIDER_STATUS.APPROVED,
    serviceIds: [srvClassicHaircut._id, srvBeardCombo._id],
    city: 'Bengaluru',
    serviceAreaRadiusKm: 15,
  });

  const prvArjun = await ProviderModel.create({
    userId: providerArjunUser._id,
    businessName: 'Mehta Express Grooming',
    bio: 'Punctual mobile barber providing salon-grade cuts, head massages, and beard trimming.',
    experienceYears: 5,
    rating: 4.84,
    reviewCount: 41,
    approvalStatus: PROVIDER_STATUS.APPROVED,
    serviceIds: [srvClassicHaircut._id],
    city: 'Bengaluru',
    serviceAreaRadiusKm: 14,
  });

  const prvKavita = await ProviderModel.create({
    userId: providerKavitaUser._id,
    businessName: 'CleanNest Premium Home Care',
    bio: 'Hospital-grade deep home sanitization, mechanized balcony buffing, and kitchen grease extraction.',
    experienceYears: 8,
    rating: 4.93,
    reviewCount: 78,
    approvalStatus: PROVIDER_STATUS.APPROVED,
    serviceIds: [srvHomeClean._id],
    city: 'Bengaluru',
    serviceAreaRadiusKm: 25,
  });

  const prvRavi = await ProviderModel.create({
    userId: providerRaviUser._id,
    businessName: 'EcoShine Mechanized Scrubbers',
    bio: 'High-power single-disc floor scrubbing, tile grout descaling, and upholstery steam cleaning.',
    experienceYears: 9,
    rating: 4.87,
    reviewCount: 65,
    approvalStatus: PROVIDER_STATUS.APPROVED,
    serviceIds: [srvHomeClean._id],
    city: 'Bengaluru',
    serviceAreaRadiusKm: 22,
  });

  await ProviderModel.updateMany({}, {
    $set: {
      isOnline: true,
      isAvailableToday: true,
      kycStatus: 'VERIFIED',
      verificationBadges: ['IDENTITY_VERIFIED', 'KYC_VERIFIED', 'ADMIN_APPROVED'],
      locationUpdatedAt: new Date(),
    },
  });

  console.log('[Seed] 15 Indian Providers seeded successfully with VERIFIED KYC and Online status.');

  // 5. Seed Provider Availability (Mon-Sat 09:00 - 19:00)
  const allProviders = [
    prvVikram,
    prvAnanya,
    prvSuresh,
    prvRamesh,
    prvSunita,
    prvArshad,
    prvSunil,
    prvRajesh,
    prvSantosh,
    prvManoj,
    prvDeepak,
    prvRahul,
    prvArjun,
    prvKavita,
    prvRavi,
  ];
  for (const prv of allProviders) {
    for (let day = 1; day <= 6; day++) {
      await AvailabilityModel.create({
        providerId: prv._id,
        dayOfWeek: day,
        startTime: '09:00',
        endTime: '19:00',
        slotDurationMinutes: 60,
        isActive: true,
      });
    }
  }

  // 6. Create Addresses for Customers
  const addrAlex = await AddressModel.create({
    userId: customerAlex._id,
    label: 'Home',
    street: 'Flat 402, Rosewood Apartments, 100ft Road, Indiranagar',
    landmark: 'Near Metro Station',
    city: 'Bengaluru',
    state: 'Karnataka',
    postalCode: '560038',
    isDefault: true,
  });

  const addrPriya = await AddressModel.create({
    userId: customerPriya._id,
    label: 'Apartment',
    street: 'Villa 14, Prestige Silver Crest, Green Glen Layout, Bellandur',
    landmark: 'Opposite Central Mall',
    city: 'Bengaluru',
    state: 'Karnataka',
    postalCode: '560103',
    isDefault: true,
  });

  console.log('[Seed] Addresses seeded successfully.');

  // 7. Seed Sample Bookings
  // Booking 1: Completed Haircut
  const bk1 = await BookingModel.create({
    bookingNumber: 'BK-2026-89410',
    customerId: customerAlex._id,
    providerId: prvVikram._id,
    serviceId: srvClassicHaircut._id,
    addressId: addrAlex._id,
    scheduledDate: '2026-09-20',
    scheduledTimeSlot: '10:00 - 11:00',
    status: BOOKING_STATUS.COMPLETED,
    totalAmount: 494, // 399 + 5% fee + 18% tax
    paymentStatus: PAYMENT_STATUS.PAID,
    notes: 'Please buzz intercom upon arrival',
  });

  const pay1 = await PaymentModel.create({
    bookingId: bk1._id,
    customerId: customerAlex._id,
    orderId: 'order_seed_001',
    paymentId: 'pay_seed_capture_001',
    amount: 494,
    status: PAYMENT_STATUS.PAID,
    gateway: 'RAZORPAY',
  });

  await PaymentTransactionModel.create({
    paymentId: pay1._id,
    event: 'payment.captured',
    idempotencyKey: 'tx_order_seed_001_pay_seed_capture_001',
    rawPayload: { orderId: 'order_seed_001', paymentId: 'pay_seed_capture_001', amount: 494, gateway: 'RAZORPAY' },
    status: 'CAPTURED',
  });

  await ReviewModel.create({
    bookingId: bk1._id,
    customerId: customerAlex._id,
    providerId: prvVikram._id,
    serviceId: srvClassicHaircut._id,
    rating: 5,
    comment: 'Exceptional service! Vikram arrived right on time with clean, sanitized tools. The haircut was top-notch.',
    providerReply: 'Thank you Alex! Always a pleasure serving you.',
  });

  // Booking 2: Active / Accepted Haircut for Alex
  const today = new Date().toISOString().split('T')[0];
  const bk2 = await BookingModel.create({
    bookingNumber: 'BK-2026-89412',
    customerId: customerAlex._id,
    providerId: prvVikram._id,
    serviceId: srvBeardCombo._id,
    addressId: addrAlex._id,
    scheduledDate: today,
    scheduledTimeSlot: '14:00 - 15:00',
    status: BOOKING_STATUS.ACCEPTED,
    totalAmount: 742,
    paymentStatus: PAYMENT_STATUS.PAID,
    completionOtp: '4829',
    notes: 'Skin fade with natural beard contour.',
  });

  const pay2 = await PaymentModel.create({
    bookingId: bk2._id,
    customerId: customerAlex._id,
    orderId: 'order_seed_002',
    paymentId: 'pay_seed_capture_002',
    amount: 742,
    status: PAYMENT_STATUS.PAID,
    gateway: 'RAZORPAY',
  });

  await PaymentTransactionModel.create({
    paymentId: pay2._id,
    event: 'payment.captured',
    idempotencyKey: 'tx_order_seed_002_pay_seed_capture_002',
    rawPayload: { orderId: 'order_seed_002', paymentId: 'pay_seed_capture_002', amount: 742, gateway: 'RAZORPAY' },
    status: 'CAPTURED',
  });

  // Booking 3: Pending Plumbing Request for Priya
  const bk3 = await BookingModel.create({
    bookingNumber: 'BK-2026-89415',
    customerId: customerPriya._id,
    providerId: prvSuresh._id,
    serviceId: srvPipeRepair._id,
    addressId: addrPriya._id,
    scheduledDate: today,
    scheduledTimeSlot: '16:00 - 17:00',
    status: BOOKING_STATUS.PENDING,
    totalAmount: 618,
    paymentStatus: PAYMENT_STATUS.PAID,
    completionOtp: '7192',
    notes: 'Under-sink kitchen drain pipe leaking slightly.',
  });

  const pay3 = await PaymentModel.create({
    bookingId: bk3._id,
    customerId: customerPriya._id,
    orderId: 'order_seed_003',
    paymentId: 'pay_seed_capture_003',
    amount: 618,
    status: PAYMENT_STATUS.PAID,
    gateway: 'RAZORPAY',
  });

  await PaymentTransactionModel.create({
    paymentId: pay3._id,
    event: 'payment.captured',
    idempotencyKey: 'tx_order_seed_003_pay_seed_capture_003',
    rawPayload: { orderId: 'order_seed_003', paymentId: 'pay_seed_capture_003', amount: 618, gateway: 'RAZORPAY' },
    status: 'CAPTURED',
  });

  // 8. Create Welcome Notifications
  await NotificationService.send(
    customerAlex._id.toString(),
    'Welcome to ServiceHub',
    'Explore trusted local professionals for grooming, home repairs, cleaning, and more.',
    'WELCOME'
  );

  await NotificationService.send(
    providerVikramUser._id.toString(),
    'New Booking Accepted',
    'Booking #BK-2026-89412 for Alex Johnson is scheduled for today at 14:00.',
    'BOOKING_UPDATE',
    { bookingId: bk2._id.toString() }
  );

  console.log('[Seed] Sample bookings and notifications seeded successfully.');
  console.log('\n=========================================');
  console.log('       SERVICEHUB SEED SUMMARY           ');
  console.log('=========================================');
  console.log('Admin Account:    admin@servicehub.com    / ServiceHub@2026');
  console.log('Manager Account:  manager@servicehub.com  / ServiceHub@2026');
  console.log('Customer Alex:    alex@servicehub.com     / ServiceHub@2026');
  console.log('Customer Priya:   priya@servicehub.com    / ServiceHub@2026');
  console.log('Provider Barber:  vikram.barber@servicehub.com / ServiceHub@2026');
  console.log('Provider Plumber: suresh.plumber@servicehub.com / ServiceHub@2026');
  console.log('=========================================\n');

  if (shouldDisconnect) {
    await disconnectDB();
  }
}

export async function runSeed() {
  return seedDatabase(true);
}

if (process.argv[1]?.endsWith('seed.ts') || process.argv[1]?.endsWith('seed.js')) {
  runSeed().catch((err) => {
    console.error('[Seed] Failed:', err);
    process.exit(1);
  });
}
