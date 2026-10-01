import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { env } from '../dist/config/env.js';

async function seedAdmin() {
  await mongoose.connect(env.MONGODB_URI);
  console.log('[SeedAdmin] Connected to MongoDB.');

  const salt = await bcrypt.genSalt(12);
  const passwordHash = await bcrypt.hash('ServiceHub@2026', salt);

  const filter = { email: 'admin@servicehub.com' };
  const update = {
    $set: {
      email: 'admin@servicehub.com',
      passwordHash,
      firstName: 'Platform',
      lastName: 'Admin',
      phone: '9876543210',
      role: 'ADMIN',
      status: 'ACTIVE',
      isEmailVerified: true,
      isPhoneVerified: true,
      updatedAt: new Date(),
    },
    $setOnInsert: {
      createdAt: new Date(),
    },
  };

  const result = await mongoose.connection.collection('users').updateOne(filter, update, { upsert: true });
  console.log('[SeedAdmin] Admin user upserted:', result);

  const admin = await mongoose.connection.collection('users').findOne({ email: 'admin@servicehub.com' });
  console.log('[SeedAdmin] Verified admin in DB:', { id: admin._id.toString(), email: admin.email, role: admin.role });

  await mongoose.disconnect();
}

seedAdmin().catch(console.error);
