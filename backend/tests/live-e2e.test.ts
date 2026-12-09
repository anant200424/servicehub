import assert from 'node:assert/strict';
import crypto from 'node:crypto';

const BASE_URL = 'http://localhost:5000/api/v1';

async function request(path: string, options: { method?: string; token?: string; body?: any } = {}) {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (options.token) {
    headers['Authorization'] = `Bearer ${options.token}`;
  }

  const res = await fetch(`${BASE_URL}${path}`, {
    method: options.method || 'GET',
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  const json = (await res.json()) as Record<string, unknown>;
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} on ${path}: ${String(json.message || JSON.stringify(json))}`);
  }
  return json;
}

async function runLiveE2E() {
  console.log('--- Starting ServiceHub Live End-to-End API Flow ---');

  // Step 1: Health check
  const healthRes = await fetch('http://localhost:5000/health');
  const health = (await healthRes.json()) as { status?: string };
  assert.equal(health.status, 'UP', 'Health check should be UP');
  console.log('✓ Step 1: Backend Health Check PASSED');

  // Step 2: Customer Alex Login
  const loginAlex = await request('/auth/login', {
    method: 'POST',
    body: { email: 'alex@servicehub.com', password: 'ServiceHub@2026' },
  });
  assert.ok(loginAlex.data.accessToken, 'Access token should exist');
  const alexToken = loginAlex.data.accessToken;
  const alexId = loginAlex.data.user.id;
  console.log(`✓ Step 2: Customer Alex logged in successfully (User ID: ${alexId})`);

  // Step 3: Browse Categories and Services
  const categoriesRes = await request('/categories');
  assert.ok(categoriesRes.data.length >= 6, 'Should have 6 seeded categories');
  console.log(`✓ Step 3: Fetched ${categoriesRes.data.length} categories`);

  const haircutCategory = categoriesRes.data.find((c: any) => c.slug === 'haircut-grooming');
  assert.ok(haircutCategory, 'Haircut & Grooming category must exist');

  const catId = haircutCategory.id || haircutCategory._id;
  const servicesRes = await request(`/services?category=${catId}`);
  assert.ok(servicesRes.data.length > 0, 'Haircut services should exist');
  const haircutService = servicesRes.data.find((s: any) => s.slug === 'classic-haircut-styling');
  assert.ok(haircutService, 'Classic Haircut service must exist');
  console.log(`✓ Step 4: Found service "${haircutService.name}" (Base Price: ₹${haircutService.basePrice})`);

  // Step 4: Find Provider
  const srvId = haircutService.id || haircutService._id;
  const providersRes = await request(`/providers?serviceId=${srvId}`);
  assert.ok(providersRes.data.length > 0, 'Should find at least 1 provider for haircut');
  const provider = providersRes.data.find((p: any) => p.businessName === 'The Grooming Lounge') || providersRes.data[0];
  console.log(`✓ Step 5: Selected Vetted Provider "${provider.businessName}" (Rating: ${provider.rating}★)`);

  // Step 5: Get Customer Address
  const addressesRes = await request('/addresses', { token: alexToken });
  assert.ok(addressesRes.data.length > 0, 'Alex should have a seeded address');
  const alexAddress = addressesRes.data[0];
  console.log(`✓ Step 6: Selected Delivery Address: "${alexAddress.street}, ${alexAddress.city}"`);

  // Step 6: Create Booking
  const providerId = provider.id || provider._id;
  const serviceId = haircutService.id || haircutService._id;
  const addressId = alexAddress.id || alexAddress._id;
  const futureOffsetDays = 30 + Math.floor(Math.random() * 200);
  const scheduledDate = new Date(Date.now() + 86400000 * futureOffsetDays).toISOString().split('T')[0];
  const timeSlots = [
    '09:00 AM - 10:00 AM',
    '10:00 AM - 11:00 AM',
    '11:00 AM - 12:00 PM',
    '12:00 PM - 01:00 PM',
    '02:00 PM - 03:00 PM',
    '03:00 PM - 04:00 PM',
    '04:00 PM - 05:00 PM',
  ];
  const scheduledTimeSlot = timeSlots[Math.floor(Math.random() * timeSlots.length)];

  const createBookingRes = await request('/bookings', {
    method: 'POST',
    token: alexToken,
    body: {
      providerId,
      serviceId,
      addressId,
      scheduledDate,
      scheduledTimeSlot,
      notes: 'Please bring clean styling scissors.',
    },
  });
  const booking = createBookingRes.data;
  const bookingId = booking.id || booking._id;
  assert.ok(bookingId, 'Booking ID should be created');
  assert.equal(booking.status, 'PENDING');
  console.log(`✓ Step 7: Booking created successfully! Reference: ${booking.bookingNumber} (Status: ${booking.status})`);

  // Step 7: Create Authoritative Payment Order
  const createOrderRes = await request('/payments/create-order', {
    method: 'POST',
    token: alexToken,
    body: { bookingId },
  });
  const paymentOrder = createOrderRes.data;
  assert.ok(paymentOrder.orderId, 'Payment order ID should be generated');
  console.log(`✓ Step 8: Payment Order generated: ${paymentOrder.orderId} (Authoritative Amount: ₹${paymentOrder.amount})`);

  // Step 8: Verify Payment with Cryptographic HMAC Signature
  const razorpayPaymentId = `pay_sim_${Date.now()}`;
  const hmacSecret = 'rzp_secret_servicehub2026';
  const expectedPayload = `${paymentOrder.orderId}|${razorpayPaymentId}`;
  const validSignature = crypto.createHmac('sha256', hmacSecret).update(expectedPayload).digest('hex');

  const verifyPaymentRes = await request('/payments/verify', {
    method: 'POST',
    token: alexToken,
    body: {
      bookingId,
      orderId: paymentOrder.orderId,
      paymentId: razorpayPaymentId,
      signature: validSignature,
    },
  });
  assert.ok(verifyPaymentRes.data.payment, 'Payment verification should return payment object');
  console.log(`✓ Step 9: Payment HMAC Signature verified. Booking status transitioned to: ${verifyPaymentRes.data.booking.status}`);

  // Step 9: Provider Login & State Machine Execution
  // Note: For Vikram to see this booking, Vikram must be the provider of the booking
  const loginVikram = await request('/auth/login', {
    method: 'POST',
    body: { email: 'vikram.barber@servicehub.com', password: 'ServiceHub@2026' },
  });
  const vikramToken = loginVikram.data.accessToken;
  console.log(`✓ Step 10: Provider Vikram Patel logged in`);

  // State machine: from PENDING/CONFIRMED -> ACCEPTED -> ON_THE_WAY -> IN_PROGRESS -> COMPLETED
  // If payment transitioned it to CONFIRMED or it's PENDING:
  // Let's transition to ACCEPTED first
  const stepAccepted = await request(`/bookings/${bookingId}/status`, {
    method: 'PATCH',
    token: vikramToken,
    body: { status: 'ACCEPTED', notes: 'Booking accepted by provider' },
  });
  assert.equal(stepAccepted.data.status, 'ACCEPTED');
  console.log('✓ Step 11: State Machine Transition 1: ACCEPTED');

  // Transition: ON_THE_WAY
  const stepOnTheWay = await request(`/bookings/${bookingId}/status`, {
    method: 'PATCH',
    token: vikramToken,
    body: { status: 'ON_THE_WAY', notes: 'En route to customer location' },
  });
  assert.equal(stepOnTheWay.data.status, 'ON_THE_WAY');
  console.log('✓ Step 12: State Machine Transition 2: ON_THE_WAY');

  // Transition: IN_PROGRESS
  const stepInProgress = await request(`/bookings/${bookingId}/status`, {
    method: 'PATCH',
    token: vikramToken,
    body: { status: 'IN_PROGRESS', notes: 'Started haircut service' },
  });
  assert.equal(stepInProgress.data.status, 'IN_PROGRESS');
  console.log('✓ Step 13: State Machine Transition 3: IN_PROGRESS');

  // Transition: COMPLETED
  const stepCompleted = await request(`/bookings/${bookingId}/status`, {
    method: 'PATCH',
    token: vikramToken,
    body: { status: 'COMPLETED', notes: 'Haircut service finished successfully' },
  });
  assert.equal(stepCompleted.data.status, 'COMPLETED');
  console.log('✓ Step 14: State Machine Transition 4: COMPLETED');

  // Step 10: Customer Leaves a 5-Star Review
  const reviewRes = await request('/reviews', {
    method: 'POST',
    token: alexToken,
    body: {
      bookingId,
      rating: 5,
      comment: 'Exceptional haircut and styling! Highly professional and punctual.',
    },
  });
  assert.ok(reviewRes.data.id || reviewRes.data._id, 'Review should be saved');
  console.log('✓ Step 14: Customer Alex submitted 5★ review');

  // Step 11: Admin Login & Analytics Verification
  const loginAdmin = await request('/auth/login', {
    method: 'POST',
    body: { email: 'admin@servicehub.com', password: 'ServiceHub@2026' },
  });
  const adminToken = loginAdmin.data.accessToken;

  const analytics = await request('/admin/analytics/overview', { token: adminToken });
  assert.ok(analytics.data.totalBookings >= 1, 'Total bookings should be aggregated');
  assert.ok(analytics.data.totalRevenue >= 0, 'Total revenue should be aggregated');
  console.log(`✓ Step 15: Admin Analytics verified! Total Bookings: ${analytics.data.totalBookings}, Total Users: ${analytics.data.totalUsers}, Total Revenue: ₹${analytics.data.totalRevenue}`);

  // Step 12: Audit Logs
  const auditLogs = await request('/admin/audit-logs', { token: adminToken });
  assert.ok(auditLogs.data.length > 0, 'Audit logs should contain recent events');
  console.log(`✓ Step 16: Admin Audit Trail verified (${auditLogs.data.length} audited actions captured)`);

  console.log('\n======================================================');
  console.log('🎉 ALL 16 END-TO-END VERIFICATION STEPS PASSED (100%) ');
  console.log('======================================================');
}

runLiveE2E().catch((err) => {
  console.error('E2E Verification Failed:', err);
  process.exit(1);
});
