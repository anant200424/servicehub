process.env.USE_MEMORY_DB = 'true';
process.env.NODE_ENV = 'test';

import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { connectDB, disconnectDB } from '../src/config/db.js';
import { SupportService } from '../src/services/supportService.js';
import { SupportTicketModel } from '../src/models/SupportTicket.js';
import { UserModel } from '../src/models/User.js';
import { ProviderModel } from '../src/models/Provider.js';
import { BookingModel } from '../src/models/Booking.js';
import { CategoryModel } from '../src/models/Category.js';
import { ServiceModel } from '../src/models/Service.js';
import { AddressModel } from '../src/models/Address.js';
import { OperationalAlertService } from '../src/services/operationalAlertService.js';
import { OperationalAlertModel } from '../src/models/OperationalAlert.js';
import { ALERT_TYPES, ALERT_STATUS } from '../src/constants/sla.js';

describe('ServiceHub Enterprise Support & Ticket Management Test Suite', () => {
  let adminUser: any;
  let supportStaffUser: any;
  let customerUser1: any;
  let customerUser2: any;
  let providerUser: any;
  let testProvider: any;
  let customer1Booking: any;
  let customer2Booking: any;

  before(async () => {
    await connectDB();

    // Clean test state
    await Promise.all([
      SupportTicketModel.deleteMany({}),
      UserModel.deleteMany({}),
      ProviderModel.deleteMany({}),
      BookingModel.deleteMany({}),
      CategoryModel.deleteMany({}),
      ServiceModel.deleteMany({}),
      AddressModel.deleteMany({}),
      OperationalAlertModel.deleteMany({}),
    ]);

    // 1. Create Admin & Support users
    adminUser = await UserModel.create({
      firstName: 'Master',
      lastName: 'Admin',
      email: 'master.admin@servicehub.com',
      passwordHash: 'dummy_hash',
      phone: '+919900000001',
      role: 'ADMIN',
      status: 'ACTIVE',
    });

    supportStaffUser = await UserModel.create({
      firstName: 'Support',
      lastName: 'Agent',
      email: 'agent1@servicehub.com',
      passwordHash: 'dummy_hash',
      phone: '+919900000002',
      role: 'ADMIN',
      status: 'ACTIVE',
    });

    // 2. Create Customers
    customerUser1 = await UserModel.create({
      firstName: 'Amit',
      lastName: 'Sharma',
      email: 'amit.sharma@example.com',
      passwordHash: 'dummy_hash',
      phone: '+919900000003',
      role: 'CUSTOMER',
      status: 'ACTIVE',
    });

    customerUser2 = await UserModel.create({
      firstName: 'Pooja',
      lastName: 'Patel',
      email: 'pooja.patel@example.com',
      passwordHash: 'dummy_hash',
      phone: '+919900000004',
      role: 'CUSTOMER',
      status: 'ACTIVE',
    });

    // 3. Create Provider
    providerUser = await UserModel.create({
      firstName: 'Ramesh',
      lastName: 'Yadav',
      email: 'ramesh.yadav@example.com',
      passwordHash: 'dummy_hash',
      phone: '+919900000005',
      role: 'PROVIDER',
      status: 'ACTIVE',
    });

    testProvider = await ProviderModel.create({
      userId: providerUser._id,
      businessName: 'Yadav HVAC Solutions',
      bio: 'Certified enterprise HVAC specialist with 10 years experience',
      approvalStatus: 'APPROVED',
      rating: 4.8,
      reviewCount: 15,
      experienceYears: 10,
      serviceAreaRadiusKm: 25,
      city: 'Delhi',
    });

    // 4. Create Category, Service & Addresses
    const testCategory = await CategoryModel.create({
      name: 'HVAC Services',
      slug: 'hvac-services',
      description: 'Air Conditioning and Climate',
      icon: 'wind',
      imageUrl: 'https://example.com/hvac.jpg',
    });

    const testService = await ServiceModel.create({
      categoryId: testCategory._id,
      name: 'AC Master Service',
      slug: 'ac-master-service',
      description: 'Comprehensive AC Deep Service',
      basePrice: 1500,
      durationMinutes: 90,
      currency: 'INR',
      imageUrl: 'https://example.com/ac.jpg',
    });

    const testAddress1 = await AddressModel.create({
      userId: customerUser1._id,
      label: 'Home',
      street: '101 Lotus Court',
      city: 'Delhi',
      state: 'Delhi',
      postalCode: '110001',
      country: 'IN',
      isDefault: true,
    });

    const testAddress2 = await AddressModel.create({
      userId: customerUser2._id,
      label: 'Home',
      street: '202 Sunshine Road',
      city: 'Delhi',
      state: 'Delhi',
      postalCode: '110002',
      country: 'IN',
      isDefault: true,
    });

    // 5. Create Bookings
    customer1Booking = await BookingModel.create({
      bookingNumber: 'BK-SUP-001',
      customerId: customerUser1._id,
      providerId: testProvider._id,
      serviceId: testService._id,
      addressId: testAddress1._id,
      scheduledDate: '2026-10-10',
      scheduledTimeSlot: '10:00 - 12:00',
      status: 'IN_PROGRESS',
      totalAmount: 1500,
      currency: 'INR',
      paymentStatus: 'PAID',
    });

    customer2Booking = await BookingModel.create({
      bookingNumber: 'BK-SUP-002',
      customerId: customerUser2._id,
      providerId: testProvider._id,
      serviceId: testService._id,
      addressId: testAddress2._id,
      scheduledDate: '2026-10-10',
      scheduledTimeSlot: '14:00 - 16:00',
      status: 'COMPLETED',
      totalAmount: 2200,
      currency: 'INR',
      paymentStatus: 'PAID',
    });
  });

  after(async () => {
    await disconnectDB();
  });

  let createdTicket1: any;

  it('1. Ticket creation: Customer can create ticket with human-friendly ID and correct status', async () => {
    const ticket = await SupportService.createTicket(
      String(customerUser1._id),
      customerUser1.role,
      {
        subject: 'AC cooling issue persists after service',
        description: 'The technician completed gas filling but cooling is still defective.',
        category: 'SERVICE_QUALITY',
        priority: 'HIGH',
      }
    );

    createdTicket1 = ticket;

    assert.ok(ticket);
    assert.match(ticket.ticketNumber, /^SUP-\d{4}-\d{6}$/);
    assert.equal(ticket.status, 'OPEN');
    assert.equal(ticket.priority, 'HIGH');
    assert.equal(ticket.createdByRole, 'CUSTOMER');
    assert.equal(ticket.customerId?.toString(), customerUser1._id.toString());
    assert.equal(ticket.messages.length, 1);
    assert.equal(ticket.messages[0].isInternal, false);
    assert.ok(ticket.activity && ticket.activity.length >= 1);
    assert.equal(ticket.activity[0].action, 'CREATED');
  });

  it('2. Booking ownership verification: Customer linking valid booking succeeds', async () => {
    const ticketWithBooking = await SupportService.createTicket(
      String(customerUser1._id),
      customerUser1.role,
      {
        subject: 'Defective parts invoice enquiry',
        description: 'Please clarify billing on my booking.',
        category: 'PAYMENT',
        priority: 'MEDIUM',
        bookingId: String(customer1Booking._id),
      }
    );

    assert.ok(ticketWithBooking);
    assert.equal(ticketWithBooking.bookingId?.toString(), customer1Booking._id.toString());
  });

  it('3. Security / IDOR prevention: Customer linking another user booking is rejected (403)', async () => {
    await assert.rejects(
      async () => {
        await SupportService.createTicket(
          String(customerUser1._id),
          customerUser1.role,
          {
            subject: 'Unauthorized access test',
            description: 'Attempting to attach customer 2 booking to customer 1 ticket',
            category: 'BOOKING',
            bookingId: String(customer2Booking._id), // Customer 1 does NOT own this
          }
        );
      },
      (err: any) => {
        assert.match(err.message, /Unauthorized: You can only link bookings/);
        return true;
      }
    );
  });

  it('4. Provider ticket creation: Provider can create operational issues', async () => {
    const providerTicket = await SupportService.createTicket(
      String(providerUser._id),
      providerUser.role,
      {
        subject: 'KYC Document re-verification delay',
        description: 'Updated PAN card was submitted 4 days ago but still shows pending.',
        category: 'KYC',
        priority: 'MEDIUM',
      }
    );

    assert.ok(providerTicket);
    assert.equal(providerTicket.createdByRole, 'PROVIDER');
    assert.equal(providerTicket.providerId?.toString(), testProvider._id.toString());
  });

  it('5. RBAC & Data Isolation: Customer sees ONLY their tickets; Admin sees all', async () => {
    // Customer 1 list
    const customer1Tickets = await SupportService.getTickets(
      { id: String(customerUser1._id), role: customerUser1.role },
      {}
    );
    assert.ok(customer1Tickets.items.length >= 2);
    for (const t of customer1Tickets.items) {
      assert.equal(String((t.createdBy as any)?._id || t.createdBy), customerUser1._id.toString());
    }

    // Customer 2 list (has 0 tickets created)
    const customer2Tickets = await SupportService.getTickets(
      { id: String(customerUser2._id), role: customerUser2.role },
      {}
    );
    assert.equal(customer2Tickets.items.length, 0);

    // Admin list
    const adminTickets = await SupportService.getTickets(
      { id: String(adminUser._id), role: adminUser.role },
      {}
    );
    assert.ok(adminTickets.items.length >= 3);
  });

  it('6. Direct Access IDOR Prevention: Customer cannot retrieve another customer ticket by ID', async () => {
    await assert.rejects(
      async () => {
        await SupportService.getTicketById(String(createdTicket1._id), {
          id: String(customerUser2._id),
          role: customerUser2.role,
        });
      },
      (err: any) => {
        assert.match(err.message, /Forbidden/);
        return true;
      }
    );
  });

  it('7. Internal Notes Confidentiality: Staff internal notes are NEVER exposed to customers', async () => {
    // Admin adds internal note
    const updatedByAdmin = await SupportService.addMessage(
      String(createdTicket1._id),
      { id: String(adminUser._id), role: adminUser.role },
      {
        message: 'Internal investigation: Dispatch team verified technician skipped vacuum pump check.',
        isInternal: true,
      }
    );

    assert.ok(updatedByAdmin);
    const internalMsg = updatedByAdmin.messages.find((m: any) => m.isInternal === true);
    assert.ok(internalMsg, 'Admin should see internal note');

    // Customer retrieves same ticket
    const viewedByCustomer = await SupportService.getTicketById(String(createdTicket1._id), {
      id: String(customerUser1._id),
      role: customerUser1.role,
    });
    const leakedNote = viewedByCustomer?.messages.find((m: any) => m.isInternal === true);
    assert.equal(leakedNote, undefined, 'Internal notes MUST be completely scrubbed for customer!');
  });

  it('8. Communication workflow & auto-state transitions', async () => {
    // Staff sends external message -> Status moves to WAITING_FOR_CUSTOMER
    const staffReply = await SupportService.addMessage(
      String(createdTicket1._id),
      { id: String(supportStaffUser._id), role: supportStaffUser.role },
      {
        message: 'Hello Amit, we have scheduled a free revisitation technician for tomorrow 10 AM.',
        isInternal: false,
      }
    );

    assert.equal(staffReply.status, 'WAITING_FOR_CUSTOMER');

    // Customer replies -> Status moves back to IN_PROGRESS
    const customerReply = await SupportService.addMessage(
      String(createdTicket1._id),
      { id: String(customerUser1._id), role: customerUser1.role },
      {
        message: 'Thank you, 10 AM works well for me.',
        isInternal: false,
      }
    );

    assert.equal(customerReply.status, 'IN_PROGRESS');
  });

  it('9. Ticket assignment and Priority modification by Staff', async () => {
    // Assign to support agent
    const assigned = await SupportService.assignTicket(
      String(createdTicket1._id),
      { id: String(adminUser._id), role: adminUser.role },
      String(supportStaffUser._id)
    );
    assert.equal(assigned.assignedTo?.toString(), supportStaffUser._id.toString());

    // Update Priority to URGENT
    const prioritized = await SupportService.updatePriority(
      String(createdTicket1._id),
      { id: String(adminUser._id), role: adminUser.role },
      'URGENT'
    );
    assert.equal(prioritized.priority, 'URGENT');
  });

  it('10. Ticket Resolution & Closure lifecycle', async () => {
    // Resolve ticket
    const resolved = await SupportService.updateStatus(
      String(createdTicket1._id),
      { id: String(adminUser._id), role: adminUser.role },
      'RESOLVED',
      'Free re-service completed satisfactorily. Customer confirmed cooling restored.'
    );
    assert.equal(resolved.status, 'RESOLVED');
    assert.ok(resolved.resolvedAt);
    assert.equal(resolved.resolvedBy?.toString(), adminUser._id.toString());
    assert.ok(resolved.resolutionNotes);

    // Close ticket
    const closed = await SupportService.updateStatus(
      String(createdTicket1._id),
      { id: String(adminUser._id), role: adminUser.role },
      'CLOSED'
    );
    assert.equal(closed.status, 'CLOSED');
    assert.ok(closed.closedAt);
  });

  it('11. Summary metrics calculations from real data', async () => {
    const summary = await SupportService.getSummary();
    assert.equal(typeof summary.total, 'number');
    assert.equal(typeof summary.open, 'number');
    assert.equal(typeof summary.inProgress, 'number');
    assert.equal(typeof summary.urgent, 'number');
    assert.equal(typeof summary.unassigned, 'number');
    assert.equal(typeof summary.waiting, 'number');
    assert.equal(typeof summary.resolvedToday, 'number');
    assert.ok(summary.total >= 3);
  });

  it('12. SLA & Operational Alert Integration: Urgent ticket breach triggers operational alert', async () => {
    // Create an urgent ticket with createdAt backdated 3 hours ago (> 2 hours timeout)
    const threeHoursAgo = new Date(Date.now() - 3 * 3600 * 1000);
    const breachedTicket = await SupportTicketModel.create({
      ticketNumber: 'SUP-999999',
      subject: 'Urgent gas leak detected after appliance repair',
      description: 'Customer smells gas from connection valve!',
      category: 'SERVICE_QUALITY',
      priority: 'URGENT',
      status: 'OPEN',
      createdBy: customerUser1._id,
      createdByRole: 'CUSTOMER',
      createdAt: threeHoursAgo,
      updatedAt: threeHoursAgo,
    });

    // Run SLA evaluator
    const evalResult = await OperationalAlertService.evaluateSlaAlerts();
    assert.ok(evalResult.created >= 1, 'Should create operational alert');

    const ticketAlert = await OperationalAlertModel.findOne({
      entityId: String(breachedTicket._id),
      type: ALERT_TYPES.SUPPORT_TICKET_BREACH,
    });

    assert.ok(ticketAlert, 'SLA engine should detect breached urgent support ticket');
    assert.equal(ticketAlert.severity, 'CRITICAL');
    assert.equal(ticketAlert.status, 'OPEN');

    // Resolving ticket auto-resolves the alert
    await SupportService.updateStatus(
      String(breachedTicket._id),
      { id: String(adminUser._id), role: adminUser.role },
      'RESOLVED',
      'Gas valve inspected and tightened immediately.'
    );

    await OperationalAlertService.evaluateSlaAlerts();
    const resolvedAlert = await OperationalAlertModel.findById(ticketAlert._id);
    assert.equal(resolvedAlert?.status, ALERT_STATUS.RESOLVED);
  });
});
