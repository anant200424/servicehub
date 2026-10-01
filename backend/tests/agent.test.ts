import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { toolRegistry } from '../src/services/toolRegistry.js';
import { confirmationService } from '../src/services/confirmationService.js';
import { agentService } from '../src/services/agentService.js';
import { connectDB, disconnectDB } from '../src/config/db.js';
import { UserModel } from '../src/models/User.js';
import { BookingModel } from '../src/models/Booking.js';
import { ServiceModel } from '../src/models/Service.js';
import mongoose from 'mongoose';

describe('AI Agent & Tool Registry Enterprise Automated Test Suite', () => {
  let testUserId: string;
  let otherUserId: string;
  let testBookingId: string;
  let testBookingNumber: string;

  before(async () => {
    await connectDB();
    testUserId = new mongoose.Types.ObjectId().toString();
    otherUserId = new mongoose.Types.ObjectId().toString();

    // Create a mock user with unique phone
    const uniquePhone = '9' + Date.now().toString().slice(-9);
    await UserModel.create({
      _id: testUserId,
      email: 'agent.tester@servicehub.com',
      passwordHash: '$2a$10$abcdefghijklmnopqrstuvwxyz1234567890123456789012345678',
      phone: uniquePhone,
      firstName: 'Agent',
      lastName: 'Tester',
      role: 'CUSTOMER',
      status: 'ACTIVE',
      isEmailVerified: true,
    });

    // Create a sample service
    const service = await ServiceModel.findOne({ isActive: true });

    // Create a booking owned by testUserId
    testBookingNumber = `BK-${Date.now().toString().slice(-5)}`;
    const booking = await BookingModel.create({
      bookingNumber: testBookingNumber,
      customerId: testUserId,
      providerId: new mongoose.Types.ObjectId(),
      serviceId: service?._id || new mongoose.Types.ObjectId(),
      addressId: new mongoose.Types.ObjectId(),
      scheduledDate: new Date(),
      scheduledTimeSlot: '14:00 - 15:00',
      status: 'PENDING',
      totalAmount: 646,
      pricing: { basePrice: 499, convenienceFee: 49, taxes: 98, total: 646 },
      completionOtp: '4821',
    });
    testBookingId = booking._id.toString();
  });

  after(async () => {
    await UserModel.deleteMany({ email: 'agent.tester@servicehub.com' });
    await BookingModel.deleteMany({ bookingNumber: testBookingNumber });
    await disconnectDB();
  });

  // 1. TOOL REGISTRY TESTS
  it('1. should register tools with strictly defined risk levels and schemas', () => {
    const tools = toolRegistry.getAllTools();
    assert.ok(tools.length >= 10, 'Must have at least 10 registered tools');

    const searchServicesTool = toolRegistry.getTool('searchServices');
    assert.ok(searchServicesTool);
    assert.equal(searchServicesTool?.riskLevel, 'READ');
    assert.equal(searchServicesTool?.requiresAuth, false);

    const createBookingTool = toolRegistry.getTool('createBooking');
    assert.ok(createBookingTool);
    assert.equal(createBookingTool?.riskLevel, 'CONFIRMATION_REQUIRED');
    assert.equal(createBookingTool?.requiresAuth, true);

    const cancelBookingTool = toolRegistry.getTool('cancelBooking');
    assert.ok(cancelBookingTool);
    assert.equal(cancelBookingTool?.riskLevel, 'CONFIRMATION_REQUIRED');
    assert.equal(cancelBookingTool?.requiresAuth, true);

    const payTool = toolRegistry.getTool('createPaymentOrder');
    assert.ok(payTool);
    assert.equal(payTool?.riskLevel, 'HIGH_RISK');
    assert.equal(payTool?.requiresAuth, true);
  });

  it('2. should disallow arbitrary unregistered tools', () => {
    assert.equal(toolRegistry.getTool('executeShellScript'), undefined);
    assert.equal(toolRegistry.getTool('dropDatabase'), undefined);
    assert.equal(toolRegistry.getTool('evalJavascript'), undefined);
  });

  // 2. AUTHENTICATION & AUTHORIZATION TESTS
  it('3. should block unauthenticated users from executing private tools', async () => {
    const getMyBookingsTool = toolRegistry.getTool('getMyBookings')!;
    await assert.rejects(
      async () => {
        await getMyBookingsTool.execute({}, { sessionId: 'sess_unauth' });
      },
      /Authentication required/
    );

    const createBookingTool = toolRegistry.getTool('createBooking')!;
    await assert.rejects(
      async () => {
        await createBookingTool.execute({ serviceId: '123' }, { sessionId: 'sess_unauth' });
      },
      /Authentication required/
    );
  });

  // 3. BOLA / IDOR OWNERSHIP SAFEGUARDS
  it('4. should prevent IDOR: user cannot view or cancel another user booking', async () => {
    const getBookingTool = toolRegistry.getTool('getBooking')!;
    // otherUserId tries to access testUserId's booking
    await assert.rejects(
      async () => {
        await getBookingTool.execute(
          { bookingIdOrNumber: testBookingNumber },
          { userId: otherUserId, userRole: 'CUSTOMER', sessionId: 'sess_hacker' }
        );
      },
      /authorization to view this booking/
    );

    const cancelBookingTool = toolRegistry.getTool('cancelBooking')!;
    await assert.rejects(
      async () => {
        await cancelBookingTool.execute(
          { bookingIdOrNumber: testBookingId },
          { userId: otherUserId, userRole: 'CUSTOMER', sessionId: 'sess_hacker' }
        );
      },
      /Unauthorized. You can only cancel your own bookings/
    );
  });

  // 4. CONFIRMATION TOKEN WORKFLOW & REPLAY PREVENTION
  it('5. should enforce confirmation token generation, validation, and single-use consumption', () => {
    const pending = confirmationService.createPendingAction(
      testUserId,
      'createBooking',
      { serviceId: 'srv_123', scheduledDate: '2026-09-26' },
      {
        title: 'Book Plumber Service',
        description: 'Book Plumber Service for Rs 499',
        estimatedPrice: 499,
      }
    );

    assert.ok(pending.actionId.startsWith('act_'));
    assert.equal(pending.userId, testUserId);
    assert.equal(pending.toolName, 'createBooking');

    // Retrieve pending action
    const retrieved = confirmationService.getPendingAction(pending.actionId, testUserId);
    assert.ok(retrieved);
    assert.equal(retrieved?.actionId, pending.actionId);

    // Another user cannot retrieve or consume this action token
    const unauthorizedAttempt = confirmationService.getPendingAction(pending.actionId, otherUserId);
    assert.equal(unauthorizedAttempt, null);

    // Consume action token (Single-use)
    const consumed = confirmationService.consumePendingAction(pending.actionId, testUserId);
    assert.ok(consumed);

    // Replay attempt must fail
    const replayAttempt = confirmationService.consumePendingAction(pending.actionId, testUserId);
    assert.equal(replayAttempt, null, 'Consumed token must not be reusable (Replay Prevention)');
  });

  it('6. should handle user cancellation of a pending high-risk action', () => {
    const pending = confirmationService.createPendingAction(
      testUserId,
      'cancelBooking',
      { bookingId: testBookingId },
      {
        title: 'Cancel Booking',
        description: `Cancel Booking #${testBookingNumber}`,
      }
    );

    const cancelled = confirmationService.cancelPendingAction(pending.actionId, testUserId);
    assert.equal(cancelled, true);

    // After cancellation, token cannot be consumed
    const consumed = confirmationService.consumePendingAction(pending.actionId, testUserId);
    assert.equal(consumed, null);
  });

  // 5. AGENT EXECUTION & STEP LIMIT
  it('7. should enforce AGENT_MAX_STEPS loop prevention', async () => {
    // Agent execution should never exceed max steps (8)
    const result = await agentService.execute('Show my bookings', {
      userId: testUserId,
      userRole: 'CUSTOMER',
      sessionId: 'sess_step_test',
    });

    assert.ok(result.toolsUsed.length <= 8, 'Tools used must not exceed AGENT_MAX_STEPS');
    assert.ok(result.answer.length > 0);
  });
});
