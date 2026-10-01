import mongoose from 'mongoose';
import { env } from '../backend/dist/config/env.js';

async function check() {
  await mongoose.connect(env.MONGODB_URI);
  const users = await mongoose.connection.collection('users').find({ role: { $in: ['ADMIN', 'SUPER_ADMIN'] } }).toArray();
  console.log('Admins found:', users.map(u => ({ id: u._id.toString(), email: u.email, role: u.role, status: u.status })));
  await mongoose.disconnect();
}
check().catch(console.error);
