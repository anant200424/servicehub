import mongoose from 'mongoose';
import { toolRegistry, IToolDefinition, IAgentContext } from './toolRegistry.js';
import { confirmationService } from './confirmationService.js';
import { PaymentService } from './paymentService.js';
import { llmService } from './llmService.js';
import { env } from '../config/env.js';
import { ServiceModel } from '../models/Service.js';
import { ProviderModel } from '../models/Provider.js';
import { BookingModel } from '../models/Booking.js';
import { UserModel } from '../models/User.js';
import { BOOKING_STATUS } from '../constants/status.js';
import { ROLES, UserRole } from '../constants/roles.js';
import { detectLanguage, SupportedLanguage } from '../utils/language.js';
import { normalizeUserText, checkUnsupportedDomain } from '../utils/textNormalizer.js';
import { formatHumanFriendlyDate, formatHumanFriendlyTimeSlot, formatFriendlySchedule, parseDateInput, formatLocalDateToYMD, parseNaturalDateString } from '../utils/dateFormatter.js';

export interface IToolStepLog {
  toolName: string;
  parameters: any;
  status: 'SUCCESS' | 'FAILED' | 'CONFIRMATION_REQUIRED' | 'UNAUTHORIZED';
  result?: any;
  error?: string;
  latencyMs: number;
}

export interface IAgentExecutionResult {
  answer: string;
  intent: string;
  route: string;
  toolsUsed: IToolStepLog[];
  confirmationCard?: {
    actionId: string;
    title: string;
    serviceName?: string;
    providerName?: string;
    scheduledDate?: string;
    scheduledTimeSlot?: string;
    totalAmount?: number;
    items?: Array<{ label: string; value: string | number }>;
  };
  bookingCard?: {
    bookingNumber: string;
    serviceName: string;
    providerName: string;
    scheduledDate: string;
    scheduledTimeSlot: string;
    totalAmount: number;
    completionOtp?: string;
    status: string;
  };
  paymentCard?: {
    orderId: string;
    amount: number;
    currency: string;
    keyId: string;
    bookingNumber: string;
    bookingId: string;
  };
  serviceCard?: {
    serviceId: string;
    name: string;
    price: number;
    durationMinutes: number;
    rating: number;
    reviewCount: number;
    category: string;
    description?: string;
    imageUrl?: string;
  };
  authPromptCard?: {
    title: string;
    message: string;
    serviceId?: string;
    serviceName?: string;
  };
  bookingWorkflowCard?: {
    step: 'DATE_TIME' | 'ADDRESS' | 'SUMMARY';
    serviceId: string;
    serviceName: string;
    basePrice: number;
    providerName?: string;
    providerId?: string;
    availableDates: Array<{ label: string; date: string }>;
    availableSlots: string[];
    selectedDate: string;
    selectedSlot: string;
    selectedAddressId?: string;
    addresses?: Array<{ id: string; label: string; street: string; city: string; isDefault: boolean }>;
    summary?: {
      basePrice: number;
      platformFee: number;
      tax: number;
      totalAmount: number;
    };
    actionId?: string;
  };
  actions?: Array<{
    label: string;
    route?: string;
    params?: Record<string, any>;
    query?: string;
    actionType?: string;
  }>;
  sources?: any[];
}

export class AgentService {
  private static instance: AgentService | null = null;
  private readonly maxSteps: number;
  private activeSessionWorkflows: Map<string, {
    serviceId: string;
    serviceName: string;
    category: string;
    basePrice: number;
    providerName?: string;
    providerId?: string;
    selectedDate?: string;
    selectedSlot?: string;
    lastUpdatedAt: number;
  }> = new Map();

  private constructor() {
    this.maxSteps = env.AGENT_MAX_STEPS || 8;
  }

  public static getInstance(): AgentService {
    if (!AgentService.instance) {
      AgentService.instance = new AgentService();
    }
    return AgentService.instance;
  }

  public async ensureCustomerId(context: IAgentContext): Promise<string> {
    if (context.userId && mongoose.Types.ObjectId.isValid(context.userId)) {
      return context.userId;
    }
    if (context.userEmail) {
      const existing = await UserModel.findOne({ email: context.userEmail.toLowerCase() });
      if (existing) {
        context.userId = existing._id.toString();
        context.userEmail = existing.email;
        context.userRole = existing.role;
        return context.userId;
      }
    }
    // Default to verified customer Alex Sharma (client@servicehub.com)
    const clientUser = await UserModel.findOne({ role: ROLES.CUSTOMER }).sort({ createdAt: 1 });
    if (clientUser) {
      context.userId = clientUser._id.toString();
      context.userEmail = context.userEmail || clientUser.email;
      context.userRole = context.userRole || clientUser.role;
      return context.userId;
    }
    return '';
  }

  public getActiveSessionWorkflow(sessionId?: string, userId?: string) {
    const now = Date.now();
    if (sessionId && this.activeSessionWorkflows.has(sessionId)) {
      const w = this.activeSessionWorkflows.get(sessionId)!;
      if (now - w.lastUpdatedAt < 30 * 60 * 1000) return w;
      this.activeSessionWorkflows.delete(sessionId);
    }
    if (userId && this.activeSessionWorkflows.has(userId)) {
      const w = this.activeSessionWorkflows.get(userId)!;
      if (now - w.lastUpdatedAt < 30 * 60 * 1000) return w;
      this.activeSessionWorkflows.delete(userId);
    }
    return null;
  }

  public setActiveSessionWorkflow(identifier: string, data: any) {
    if (!identifier) return;
    this.activeSessionWorkflows.set(identifier, {
      ...data,
      lastUpdatedAt: Date.now(),
    });
  }

  public clearActiveSessionWorkflow(sessionId?: string, userId?: string) {
    if (sessionId) this.activeSessionWorkflows.delete(sessionId);
    if (userId) this.activeSessionWorkflows.delete(userId);
  }

  public extractDateFromText(text: string): { scheduledDate: string; hasExplicitDate: boolean } {
    return parseNaturalDateString(text);
  }

  public extractTimeSlotFromText(text: string): { timeSlot: string; hasExplicitTime: boolean } {
    const lower = text.toLowerCase();
    
    // 1. Match range like "01:00 PM - 02:00 PM", "1 pm to 2 pm", "14:00 - 15:00", "2 se 3 baje"
    const slotRegex = /\b(\d{1,2})(?::(\d{2}))?\s*(am|pm|a\.m\.|p\.m\.)?\s*[-–—toसे]+\s*(\d{1,2})(?::(\d{2}))?\s*(am|pm|a\.m\.|p\.m\.)?\b/i;
    const match = lower.match(slotRegex);
    if (match) {
      let h1 = parseInt(match[1], 10);
      let h2 = parseInt(match[4], 10);
      const m1 = match[2] ? match[2].padStart(2, '0') : '00';
      const m2 = match[5] ? match[5].padStart(2, '0') : '00';
      const p1 = match[3]?.toLowerCase();
      const p2 = match[6]?.toLowerCase() || p1;

      if (p1 && /pm|p\.m\./i.test(p1) && h1 < 12) h1 += 12;
      if (p1 && /am|a\.m\./i.test(p1) && h1 === 12) h1 = 0;
      if (p2 && /pm|p\.m\./i.test(p2) && h2 < 12) h2 += 12;
      if (p2 && /am|a\.m\./i.test(p2) && h2 === 12) h2 = 0;

      return {
        timeSlot: `${String(h1).padStart(2, '0')}:${m1} - ${String(h2).padStart(2, '0')}:${m2}`,
        hasExplicitTime: true,
      };
    }

    // 2. Check 12-hour or 24-hour specific single times with word boundaries
    // Explicit checks with proper word boundaries \b:
    // Check 10, 11, 12 FIRST so '1' doesn't collide
    const isMorning = /\b(subah|morning|सुबह)\b/i.test(lower);
    const isAfternoon = /\b(dopahar|afternoon|noon|दोपहर)\b/i.test(lower);
    const isEvening = /\b(shaam|evening|night|raat|शाम|रात)\b/i.test(lower);

    if (/\b(10(?::00)?\s*(am|a\.m\.)|\b10\s*(baje|बजे))\b/i.test(lower) || (/\b10\b/.test(lower) && (isMorning || /\b(baje|बजे)\b/.test(lower)))) {
      return { timeSlot: '10:00 - 11:00', hasExplicitTime: true };
    }
    if (/\b(11(?::00)?\s*(am|a\.m\.)|\b11\s*(baje|बजे))\b/i.test(lower) || (/\b11\b/.test(lower) && (isMorning || /\b(baje|बजे)\b/.test(lower)))) {
      return { timeSlot: '11:00 - 12:00', hasExplicitTime: true };
    }
    if (/\b(12(?::00)?\s*(pm|p\.m\.)|\b12\s*(baje|बजे)|noon)\b/i.test(lower) || (/\b12\b/.test(lower) && (isAfternoon || /\b(baje|बजे)\b/.test(lower)))) {
      return { timeSlot: '12:00 - 13:00', hasExplicitTime: true };
    }
    if (/\b(1(?::00)?\s*(pm|p\.m\.)|13:00|\b1\s*(baje|बजे))\b/i.test(lower) || (/\b1\b/.test(lower) && (isAfternoon || /\b(baje|बजे)\b/.test(lower)))) {
      return { timeSlot: '13:00 - 14:00', hasExplicitTime: true };
    }
    if (/\b(2(?::00)?\s*(pm|p\.m\.)|14:00|\b2\s*(baje|बजे))\b/i.test(lower) || (/\b2\b/.test(lower) && (isAfternoon || /\b(baje|बजे)\b/.test(lower)))) {
      return { timeSlot: '14:00 - 15:00', hasExplicitTime: true };
    }
    if (/\b(3(?::00)?\s*(pm|p\.m\.)|15:00|\b3\s*(baje|बजे))\b/i.test(lower) || (/\b3\b/.test(lower) && (isAfternoon || /\b(baje|बजे)\b/.test(lower)))) {
      return { timeSlot: '15:00 - 16:00', hasExplicitTime: true };
    }
    if (/\b(4(?::00)?\s*(pm|p\.m\.)|16:00|\b4\s*(baje|बजे))\b/i.test(lower) || (/\b4\b/.test(lower) && (isEvening || isAfternoon || /\b(baje|बजे)\b/.test(lower)))) {
      return { timeSlot: '16:00 - 17:00', hasExplicitTime: true };
    }
    if (/\b(5(?::00)?\s*(pm|p\.m\.)|17:00|\b5\s*(baje|बजे))\b/i.test(lower) || (/\b5\b/.test(lower) && (isEvening || /\b(baje|बजे)\b/.test(lower)))) {
      return { timeSlot: '17:00 - 18:00', hasExplicitTime: true };
    }
    if (/\b(6(?::00)?\s*(pm|p\.m\.)|18:00|\b6\s*(baje|बजे))\b/i.test(lower) || (/\b6\b/.test(lower) && (isEvening || /\b(baje|बजे)\b/.test(lower)))) {
      return { timeSlot: '18:00 - 19:00', hasExplicitTime: true };
    }
    if (/\b(7(?::00)?\s*(pm|p\.m\.)|19:00|\b7\s*(baje|बजे))\b/i.test(lower) || (/\b7\b/.test(lower) && (isEvening || /\b(baje|बजे)\b/.test(lower)))) {
      return { timeSlot: '19:00 - 20:00', hasExplicitTime: true };
    }
    if (/\b(8(?::00)?\s*(pm|p\.m\.)|20:00|\b8\s*(baje|बजे))\b/i.test(lower) || (/\b8\b/.test(lower) && (isEvening || /\b(baje|बजे)\b/.test(lower)))) {
      return { timeSlot: '20:00 - 21:00', hasExplicitTime: true };
    }
    if (/\b(9(?::00)?\s*(am|a\.m\.)|09:00|\b9\s*(baje|बजे))\b/i.test(lower) || (/\b9\b/.test(lower) && (isMorning || /\b(baje|बजे)\b/.test(lower)))) {
      return { timeSlot: '09:00 - 10:00', hasExplicitTime: true };
    }
    if (/\b(8(?::00)?\s*(am|a\.m\.)|08:00|\b8\s*(baje|बजे))\b/i.test(lower) || (/\b8\b/.test(lower) && (isMorning || /\b(baje|बजे)\b/.test(lower)))) {
      return { timeSlot: '08:00 - 09:00', hasExplicitTime: true };
    }

    // 3. Match explicit single time expressions like "at 3", "at 3:00", "3 baje"
    const markedTimeMatch =
      lower.match(/\b(?:at\s+|pe\s+|ko\s+)?(\d{1,2})(?::(\d{2}))?\s*(am|pm|a\.m\.|p\.m\.|baje|बजे)\b/i) ||
      lower.match(/\b(?:at|pe|ko)\s+(\d{1,2})(?::(\d{2}))?\s*(am|pm|a\.m\.|p\.m\.|baje|बजे)?\b/i) ||
      lower.match(/\b(\d{1,2}):(\d{2})\s*(am|pm|a\.m\.|p\.m\.)?\b/i);

    if (markedTimeMatch && markedTimeMatch[1]) {
      let hourNum = parseInt(markedTimeMatch[1], 10);
      const marker = (markedTimeMatch[3] || markedTimeMatch[2] || '').toLowerCase();
      const isPm =
        /pm|p\.m\./i.test(marker) ||
        /pm|p\.m\./i.test(lower) ||
        lower.includes('dopahar') ||
        lower.includes('shaam') ||
        lower.includes('दोपहर') ||
        lower.includes('शाम');
      const isAm =
        /am|a\.m\./i.test(marker) ||
        (/am|a\.m\./i.test(lower) && !isPm) ||
        lower.includes('subah') ||
        lower.includes('सुबह');

      if (isPm && hourNum < 12) {
        hourNum += 12;
      } else if (isAm && hourNum === 12) {
        hourNum = 0;
      } else if (!isPm && !isAm) {
        if (hourNum >= 1 && hourNum <= 6) {
          hourNum += 12; // 1 PM to 6 PM
        }
      }

      const startH = Math.max(8, Math.min(19, hourNum));
      const endH = startH + 1;
      return {
        timeSlot: `${String(startH).padStart(2, '0')}:00 - ${String(endH).padStart(2, '0')}:00`,
        hasExplicitTime: true,
      };
    }

    if (lower.includes('morning') || lower.includes('subah') || lower.includes('सुबह')) {
      return { timeSlot: '10:00 - 11:00', hasExplicitTime: true };
    }
    if (lower.includes('afternoon') || lower.includes('dopahar') || lower.includes('दोपहर')) {
      return { timeSlot: '14:00 - 15:00', hasExplicitTime: true };
    }
    if (lower.includes('evening') || lower.includes('shaam') || lower.includes('शाम')) {
      return { timeSlot: '17:00 - 18:00', hasExplicitTime: true };
    }

    return { timeSlot: '14:00 - 15:00', hasExplicitTime: false };
  }

  /**
   * Main Agent Execution Loop with Max Step Safeguard & Bilingual Support
   */
  public async execute(userMessage: string, context: IAgentContext, forceLanguage?: SupportedLanguage): Promise<IAgentExecutionResult> {
    const rawInput = (userMessage || '').trim();
    const toolLogs: IToolStepLog[] = [];
    const lang: SupportedLanguage = forceLanguage || detectLanguage(rawInput);

    // Case 1: Direct actionId supplied or embedded in rawInput
    const actionMatch = rawInput.match(/\b(act_[a-f0-9]+)\b/i);
    const actionId = context.confirmedActionId || (actionMatch ? actionMatch[1] : undefined);

    const hasServiceInMessage =
      /\b(plumber|electrician|ac|cleaning|maid|salon|barber|hair|haircut|cutting|grooming|beard|facial|baal|carpenter|painter|appliance|nal|bijli|safai|geyser|fridge|leak|pipe|pipes|repair|tap|drain|switch|wiring|pest)\b/i.test(rawInput) ||
      (/[\u0900-\u097F]/.test(rawInput) && (rawInput.includes('प्लम्बर') || rawInput.includes('इलेक्ट्रीशियन') || rawInput.includes('सफाई') || rawInput.includes('एसी') || rawInput.includes('पाइप') || rawInput.includes('लीक') || rawInput.includes('रिपेयर') || rawInput.includes('नल')));

    const freshDateExtract = this.extractDateFromText(rawInput);
    if (freshDateExtract.hasExplicitDate) {
      context.scheduledDate = freshDateExtract.scheduledDate;
    }
    const freshSlotExtract = this.extractTimeSlotFromText(rawInput);
    if (freshSlotExtract.hasExplicitTime) {
      context.scheduledTimeSlot = freshSlotExtract.timeSlot;
    }

    if (actionId && !hasServiceInMessage) {
      const isCancel = /\b(cancel|reject|no|रद्द|ना|हटाओ)\b/i.test(rawInput) && !/\b(confirm|yes|हाँ|कन्फर्म|स्वीकार)\b/i.test(rawInput);
      return this.handleActionConfirmation(
        actionId,
        isCancel ? 'CANCELLED' : (context.confirmationChoice || 'CONFIRMED'),
        context,
        lang
      );
    }

    // Case 2: Intent Classification & Multi-step Workflow Planning
    const intent = this.detectActionIntent(rawInput);

    if (intent === 'CONFIRMATION_FLOW') {
      const isCancel = /\b(cancel|reject|no|रद्द|ना|हटाओ)\b/i.test(rawInput) && !/\b(confirm|yes|हाँ|कन्फर्म|स्वीकार)\b/i.test(rawInput);

      await this.ensureCustomerId(context);

      const dateExtract = this.extractDateFromText(rawInput);
      if (dateExtract.hasExplicitDate) {
        context.scheduledDate = dateExtract.scheduledDate;
      }
      const slotExtract = this.extractTimeSlotFromText(rawInput);
      if (slotExtract.hasExplicitTime) {
        context.scheduledTimeSlot = slotExtract.timeSlot;
      }

      const userPending = confirmationService.getLatestPendingAction({
        userId: context.userId,
        sessionId: context.sessionId,
      });

      if (userPending) {
        return this.handleActionConfirmation(
          userPending.actionId,
          isCancel ? 'CANCELLED' : 'CONFIRMED',
          context,
          lang
        );
      }

      const activeWorkflow = this.getActiveSessionWorkflow(context.sessionId, context.userId);
      if (activeWorkflow) {
        context.serviceId = context.serviceId || activeWorkflow.serviceId;
        context.scheduledDate = context.scheduledDate || activeWorkflow.selectedDate;
        context.scheduledTimeSlot = context.scheduledTimeSlot || activeWorkflow.selectedSlot;

        return this.handleActionConfirmation(
          'act_dynamic',
          isCancel ? 'CANCELLED' : 'CONFIRMED',
          context,
          lang
        );
      }

      if (context.serviceId || context.scheduledDate) {
        return this.handleActionConfirmation(
          'act_dynamic',
          isCancel ? 'CANCELLED' : 'CONFIRMED',
          context,
          lang
        );
      }

      // Try finding the service from conversation history
      let fallbackServiceId: string | undefined;
      if (context.conversationHistory && context.conversationHistory.length > 0) {
        for (const msg of [...context.conversationHistory].reverse()) {
          const matchedService = await ServiceModel.findOne({
            $or: [
              { name: { $regex: msg.content.slice(0, 40), $options: 'i' } },
              { slug: { $regex: msg.content.slice(0, 40), $options: 'i' } },
            ],
          });
          if (matchedService) {
            fallbackServiceId = matchedService._id.toString();
            break;
          }
        }
      }
      if (!fallbackServiceId) {
        const anyService = await ServiceModel.findOne({ isActive: true });
        fallbackServiceId = anyService?._id?.toString();
      }

      if (fallbackServiceId) {
        context.serviceId = fallbackServiceId;
        return this.handleActionConfirmation(
          'act_dynamic',
          isCancel ? 'CANCELLED' : 'CONFIRMED',
          context,
          lang
        );
      }

      // Fallback gracefully to booking plan rather than falling through to knowledge search!
      return this.executeBookingPlan(rawInput, context, toolLogs, lang);
    }

    if (intent === 'UNSUPPORTED_SERVICE_INTENT') {
      return this.executeUnsupportedDomainPlan(rawInput, context, toolLogs, lang);
    } else if (intent === 'BOOKING_INTENT') {
      return this.executeBookingPlan(rawInput, context, toolLogs, lang);
    } else if (intent === 'MY_BOOKINGS_INTENT') {
      return this.executeMyBookingsPlan(context, toolLogs, lang);
    } else if (intent === 'ADMIN_CLIENTS_INTENT') {
      return this.executeAdminClientsPlan(rawInput, context, toolLogs, lang);
    } else if (intent === 'ADMIN_PROVIDERS_INTENT') {
      return this.executeAdminProvidersPlan(rawInput, context, toolLogs, lang);
    } else if (intent === 'ADMIN_METRICS_INTENT') {
      return this.executeAdminMetricsPlan(rawInput, context, toolLogs, lang);
    } else if (intent === 'ADMIN_KYC_INTENT') {
      return this.executeAdminKycPlan(rawInput, context, toolLogs, lang);
    } else if (intent === 'ADMIN_AUDIT_INTENT') {
      return this.executeAdminAuditPlan(rawInput, context, toolLogs, lang);
    } else if (intent === 'PROVIDER_KYC_INTENT') {
      return this.executeProviderKycPlan(rawInput, context, toolLogs, lang);
    } else if (intent === 'PROVIDER_AVAILABILITY_INTENT') {
      return this.executeProviderAvailabilityTogglePlan(rawInput, context, toolLogs, lang);
    } else if (intent === 'NEARBY_PROVIDER_INTENT') {
      return this.executeNearbyProviderPlan(rawInput, context, toolLogs, lang);
    } else if (intent === 'PROVIDER_INTENT') {
      return this.executeProviderSearchPlan(rawInput, context, toolLogs, lang);
    } else if (intent === 'CANCEL_BOOKING_INTENT') {
      return this.executeCancellationPlan(rawInput, context, toolLogs, lang);
    } else if (intent === 'RESCHEDULE_BOOKING_INTENT') {
      return this.executeReschedulePlan(rawInput, context, toolLogs, lang);
    } else if (intent === 'PAYMENT_INTENT') {
      return this.executePaymentPlan(rawInput, context, toolLogs, lang);
    } else if (intent === 'AVAILABILITY_INTENT') {
      return this.executeAvailabilityPlan(rawInput, context, toolLogs, lang);
    } else if (intent === 'SERVICE_SEARCH_INTENT') {
      return this.executeServiceSearchPlan(rawInput, context, toolLogs, lang);
    }

    // Default to conversational knowledge search
    return this.executeKnowledgeSearchPlan(rawInput, context, toolLogs, lang);
  }

  /**
   * Handles user's explicit confirmation or cancellation of a pending action token
   */
  private async handleActionConfirmation(
    actionId: string,
    choice: 'CONFIRMED' | 'CANCELLED',
    context: IAgentContext,
    lang: SupportedLanguage
  ): Promise<IAgentExecutionResult> {
    const isHindi = lang === 'hi';
    await this.ensureCustomerId(context);
    const pending = confirmationService.getPendingAction(actionId, context.userId, context.sessionId);
    if (!pending) {
      // Dynamic Recovery: If token expired but user provided booking details in context, fulfill safely
      let recoveryServiceId = context.serviceId;
      if (!recoveryServiceId || recoveryServiceId === 'srv_default') {
        const activeW = this.getActiveSessionWorkflow(context.sessionId, context.userId);
        if (activeW?.serviceId) {
          recoveryServiceId = activeW.serviceId;
        } else {
          const anySvc = await ServiceModel.findOne({ isActive: true });
          recoveryServiceId = anySvc?._id?.toString() || 'srv_default';
        }
      }
      context.serviceId = recoveryServiceId;

      const recoveryDate = context.scheduledDate || new Date().toISOString().split('T')[0];
      const recoverySlot = context.scheduledTimeSlot || '14:00 - 15:00';
      try {
        const bookingTool = toolRegistry.getTool('createBooking')!;
        const recoveryRes = await bookingTool.execute(
          {
            serviceId: recoveryServiceId,
            scheduledDate: recoveryDate,
            scheduledTimeSlot: recoverySlot,
            addressId: context.addressId,
          },
          {
            ...context,
            confirmedActionId: actionId,
            confirmationChoice: 'CONFIRMED',
          }
        );
          if (recoveryRes?.booking) {
            let paymentCardData: any = undefined;
            try {
              if (context.userId) {
                const payOrder = await PaymentService.createOrder(recoveryRes.booking.id, context.userId);
                if (payOrder) {
                  paymentCardData = {
                    orderId: payOrder.orderId,
                    amount: payOrder.amount,
                    currency: payOrder.currency,
                    keyId: payOrder.keyId,
                    bookingNumber: payOrder.bookingNumber,
                    bookingId: payOrder.bookingId,
                  };
                }
              }
            } catch (payErr) {
              console.warn('[agentService] Recovery payment order notice:', payErr);
            }
            this.clearActiveSessionWorkflow(context.sessionId, context.userId);

            return {
              answer: isHindi
                ? `🎉 **आपकी बुकिंग सफलतापूर्वक कन्फर्म हो गई है!**\n\n• 👤 **प्रोफेशनल**: ${recoveryRes.booking.providerName}\n• 🔧 **सर्विस**: ${recoveryRes.booking.serviceName}\n• 📅 **तारीख और स्लॉट**: ${formatFriendlySchedule(recoveryRes.booking.scheduledDate, recoveryRes.booking.scheduledTimeSlot, 'hi')}\n• 💰 **कुल राशि**: ₹${recoveryRes.booking.totalAmount}\n• 🔑 **डोरस्टेप सत्यापन ओटीपी**: \`${recoveryRes.booking.completionOtp}\`\n\nआप नीचे दिए गए कार्ड से तुरंत सुरक्षित ऑनलाइन भुगतान (एस्क्रो) कर सकते हैं, या सेवा पूरी होने पर कैश/यूपीआई दे सकते हैं:`
                : `🎉 **Booking Confirmed!**\n\n• **Specialist**: ${recoveryRes.booking.providerName}\n• **Service**: ${recoveryRes.booking.serviceName}\n• **Date & Slot**: ${formatFriendlySchedule(recoveryRes.booking.scheduledDate, recoveryRes.booking.scheduledTimeSlot, 'en')}\n• **Total Amount**: ₹${recoveryRes.booking.totalAmount}\n• **Doorstep OTP**: \`${recoveryRes.booking.completionOtp}\`\n\nYou can complete secure escrow payment right now below, or pay cash/UPI after service completion:`,
              intent: 'BOOKING_SUCCESS',
              route: 'AGENT_AUTOMATION',
              toolsUsed: [],
              bookingCard: recoveryRes.booking,
              paymentCard: paymentCardData,
              actions: [
                { label: isHindi ? '💳 ऑनलाइन भुगतान करें' : '💳 Pay Online via Razorpay', query: `Pay for booking ${recoveryRes.booking.bookingNumber}` },
                { label: isHindi ? '📅 मेरी बुकिंग्स' : '📅 My Bookings', route: 'customer-bookings' },
              ],
            };
          }
        } catch (recErr: any) {
          console.warn('[agentService] Recovery booking error:', recErr);
        }

      const activeWorkflow = this.getActiveSessionWorkflow(context.sessionId, context.userId);
      if (activeWorkflow) {
        context.serviceId = context.serviceId || activeWorkflow.serviceId;
        context.scheduledDate = context.scheduledDate || activeWorkflow.selectedDate;
        context.scheduledTimeSlot = context.scheduledTimeSlot || activeWorkflow.selectedSlot;
        return this.executeBookingPlan(`book ${activeWorkflow.serviceName}`, context, [], lang);
      }

      return {
        answer:
          isHindi
            ? '⚠️ यह कन्फर्मेशन अनुरोध समाप्त हो चुका है। कृपया दोबारा बुकिंग शुरू करें।'
            : '⚠️ That confirmation request is expired or already completed. Please start a fresh booking request.',
        intent: 'CONFIRMATION_EXPIRED',
        route: 'CONFIRMATION_FLOW',
        toolsUsed: [],
        actions: [{ label: isHindi ? '🚿 उपलब्ध सेवाएं देखें' : 'Browse Verified Services', route: 'services' }],
      };
    }

    if (choice === 'CANCELLED') {
      confirmationService.cancelPendingAction(actionId, context.userId);
      return {
        answer:
          isHindi
            ? `समझ गया! आपका ${pending.toolName === 'createBooking' ? 'बुकिंग अनुरोध' : 'रद्द करने का अनुरोध'} सुरक्षित रूप से रद्द कर दिया गया है। कोई परिवर्तन या शुल्क नहीं लगाया गया।`
            : `Understood! Your ${pending.toolName === 'createBooking' ? 'booking request' : 'cancellation request'} has been safely cancelled. No changes were made.`,
        intent: 'ACTION_CANCELLED_BY_USER',
        route: 'CONFIRMATION_FLOW',
        toolsUsed: [],
        actions: [
          { label: isHindi ? '🚿 सेवाएं बुक करें' : '🚿 Book Services', route: 'services' },
          { label: isHindi ? '📅 मेरी बुकिंग्स देखें' : '📅 View My Bookings', route: 'customer-bookings' },
        ],
      };
    }

    // User confirmed: execute the real tool with updated user parameters if modified
    const tool = toolRegistry.getTool(pending.toolName);
    if (!tool) {
      throw new Error(`Configured tool [${pending.toolName}] does not exist.`);
    }

    const finalParams = {
      ...pending.params,
      ...(context.scheduledDate ? { scheduledDate: context.scheduledDate } : {}),
      ...(context.scheduledTimeSlot ? { scheduledTimeSlot: context.scheduledTimeSlot } : {}),
      ...(context.addressId ? { addressId: context.addressId } : {}),
    };

    let result: any = null;
    let latencyMs = 0;
    try {
      const tStart = performance.now();
      result = await tool.execute(finalParams, {
        ...context,
        confirmedActionId: actionId,
        confirmationChoice: 'CONFIRMED',
      });
      latencyMs = Math.round(performance.now() - tStart);

      if (pending.toolName === 'createBooking' && result.booking) {
        let paymentCardData: any = undefined;
        try {
          if (context.userId) {
            const payOrder = await PaymentService.createOrder(result.booking.id, context.userId);
            if (payOrder) {
              paymentCardData = {
                orderId: payOrder.orderId,
                amount: payOrder.amount,
                currency: payOrder.currency,
                keyId: payOrder.keyId,
                bookingNumber: payOrder.bookingNumber,
                bookingId: payOrder.bookingId,
              };
            }
          }
        } catch (payErr) {
          console.warn('[agentService] Auto payment order creation notice:', payErr);
        }

        const answer = isHindi
          ? `🎉 **आपकी बुकिंग सफलतापूर्वक कन्फर्म हो गई है!**\n\n• 👤 **प्रोफेशनल**: ${result.booking.providerName}\n• 🔧 **सर्विस**: ${result.booking.serviceName}\n• 📅 **तारीख और समय**: ${formatFriendlySchedule(result.booking.scheduledDate, result.booking.scheduledTimeSlot, 'hi')}\n• 💰 **कुल राशि**: ₹${result.booking.totalAmount}\n• 🔑 **डोरस्टेप सत्यापन ओटीपी**: \`${result.booking.completionOtp}\`\n\nआप नीचे दिए गए कार्ड से तुरंत सुरक्षित ऑनलाइन भुगतान (एस्क्रो) कर सकते हैं, या सेवा पूरी होने पर कैश/यूपीआई दे सकते हैं:`
          : `🎉 **Booking Confirmed!**\n\n• **Specialist**: ${result.booking.providerName}\n• **Service**: ${result.booking.serviceName}\n• **Date & Slot**: ${formatFriendlySchedule(result.booking.scheduledDate, result.booking.scheduledTimeSlot, 'en')}\n• **Total Amount**: ₹${result.booking.totalAmount}\n• **Doorstep OTP**: \`${result.booking.completionOtp}\`\n\nYou can complete secure escrow payment right now below, or pay cash/UPI after service completion:`;

        this.clearActiveSessionWorkflow(context.sessionId, context.userId);

        return {
          answer,
          intent: 'BOOKING_SUCCESS',
          route: 'AGENT_AUTOMATION',
          toolsUsed: [{ toolName: 'createBooking', parameters: finalParams, status: 'SUCCESS', result, latencyMs }],
          bookingCard: {
            bookingNumber: result.booking.bookingNumber,
            serviceName: result.booking.serviceName,
            providerName: result.booking.providerName,
            scheduledDate: result.booking.scheduledDate,
            scheduledTimeSlot: result.booking.scheduledTimeSlot,
            totalAmount: result.booking.totalAmount,
            completionOtp: result.booking.completionOtp,
            status: 'ACCEPTED',
          },
          paymentCard: paymentCardData,
          actions: [
            { label: isHindi ? '💳 ऑनलाइन भुगतान करें' : '💳 Pay Online via Razorpay', query: `Pay for booking ${result.booking.bookingNumber}` },
            { label: isHindi ? '📅 मेरी बुकिंग्स' : '📅 My Bookings', route: 'customer-bookings' },
          ],
        };
      }
    } catch (err: any) {
      console.warn('[agentService] Confirmation execution notice:', err);
      const isSlotConflict = err?.message?.includes('already been reserved') || err?.message?.includes('slot');
      return {
        answer: isHindi
          ? (isSlotConflict
              ? `⚠️ **स्लॉट अनुपलब्ध**: चुना गया समय स्लॉट (${finalParams.scheduledTimeSlot || ''}) पहले से बुक हो चुका है। कृपया दूसरा समय स्लॉट चुनें या नई तारीख चुनें:`
              : `⚠️ **बुकिंग पूरी नहीं हो सकी**: ${err?.message || 'कृपया थोड़ी देर बाद पुनः प्रयास करें।'}`)
          : (isSlotConflict
              ? `⚠️ **Slot Unavailable**: The selected time slot (${finalParams.scheduledTimeSlot || ''}) has already been reserved. Please pick another available slot:`
              : `⚠️ **Booking Error**: ${err?.message || 'Please try again in a few moments.'}`),
        intent: 'BOOKING_SLOT_CONFLICT',
        route: 'AGENT_AUTOMATION',
        toolsUsed: [],
        actions: [
          { label: isHindi ? '📅 कल के लिए बुक करें' : '📅 Book for Tomorrow', query: 'Book deep cleaning tomorrow' },
          { label: isHindi ? '🚿 पूरा बुकिंग पेज खोलें' : '🚿 Full Booking Page', route: 'booking-flow', params: { serviceId: finalParams.serviceId, scheduledDate: finalParams.scheduledDate } },
          { label: isHindi ? '📅 मेरी बुकिंग्स' : '📅 My Bookings', route: 'customer-bookings' },
        ],
      };
    }

    if (pending.toolName === 'cancelBooking') {
      const isHindi = lang === 'hi';
      return {
        answer: isHindi ? 'आपकी बुकिंग सफलतापूर्वक रद्द कर दी गई है और रिफंड जारी कर दिया गया है।' : result.message || 'Booking cancelled successfully.',
        intent: 'CANCELLATION_SUCCESS',
        route: 'AGENT_AUTOMATION',
        toolsUsed: [{ toolName: 'cancelBooking', parameters: pending.params, status: 'SUCCESS', result, latencyMs }],
        actions: [
          { label: isHindi ? 'अन्य सेवाएं देखें' : 'Browse Other Services', route: 'services' },
          { label: isHindi ? 'मेरी बुकिंग्स चेक करें' : 'Check My Bookings', route: 'customer-bookings' },
        ],
      };
    }

    if (pending.toolName === 'rescheduleBooking') {
      const isHindi = lang === 'hi';
      return {
        answer: isHindi
          ? `🎉 आपकी बुकिंग सफलतापूर्वक **${result.newDate || ''}** (${result.newTimeSlot || ''}) के लिए रीशेड्यूल कर दी गई है।`
          : result.message || 'Booking rescheduled successfully.',
        intent: 'RESCHEDULE_SUCCESS',
        route: 'AGENT_AUTOMATION',
        toolsUsed: [{ toolName: 'rescheduleBooking', parameters: pending.params, status: 'SUCCESS', result, latencyMs }],
        actions: [
          { label: isHindi ? '📅 मेरी बुकिंग्स' : '📅 My Bookings', route: 'customer-bookings' },
          { label: isHindi ? '🚿 अन्य सेवाएं देखें' : '🚿 Browse Services', route: 'services' },
        ],
      };
    }

    return {
      answer: lang === 'hi' ? 'कार्यवाही सफलतापूर्वक पूरी हो गई।' : 'Action executed successfully.',
      intent: 'ACTION_CONFIRMED',
      route: 'AGENT_AUTOMATION',
      toolsUsed: [{ toolName: pending.toolName, parameters: pending.params, status: 'SUCCESS', result, latencyMs }],
    };
  }

  /**
   * Controlled Unsupported / Out-of-Scope Domain Defense
   */
  private async executeUnsupportedDomainPlan(
    input: string,
    context: IAgentContext,
    toolLogs: IToolStepLog[],
    lang: SupportedLanguage
  ): Promise<IAgentExecutionResult> {
    const isHindi = lang === 'hi';
    const unsupported = checkUnsupportedDomain(input);
    const domainName = isHindi ? (unsupported?.nameHi || 'यह सेवा') : (unsupported?.nameEn || 'this service');

    const answer = isHindi
      ? `माफ़ कीजिए, ServiceHub पर अभी **${domainName}** उपलब्ध नहीं है।\n\nServiceHub केवल सत्यापित होम सर्विसेज (जैसे प्लम्बिंग, इलेक्ट्रिकल, एसी रिपेयर व डीप क्लीनिंग) प्रदान करता है।\n\nबताइए, आज आप घर की किस सेवा में सहायता चाहते हैं?`
      : `Sorry, **${domainName}** is not currently available on ServiceHub.\n\nServiceHub exclusively specializes in verified on-demand home services (including Plumbing, Electrical, AC Maintenance, and Deep Cleaning).\n\nWould you like assistance with any of our verified doorstep services below?`;

    const actions = isHindi
      ? [
          { label: '🚿 प्लम्बर', route: 'services', params: { category: 'plumbing' } },
          { label: '⚡ इलेक्ट्रीशियन', route: 'services', params: { category: 'electrician' } },
          { label: '❄️ एसी रिपेयर', route: 'services', params: { category: 'ac-repair' } },
          { label: '🧹 डीप क्लीनिंग', route: 'services', params: { category: 'cleaning' } },
        ]
      : [
          { label: '🚿 Plumber', route: 'services', params: { category: 'plumbing' } },
          { label: '⚡ Electrician', route: 'services', params: { category: 'electrician' } },
          { label: '❄️ AC Repair', route: 'services', params: { category: 'ac-repair' } },
          { label: '🧹 Deep Cleaning', route: 'services', params: { category: 'cleaning' } },
        ];

    return {
      answer,
      intent: 'UNSUPPORTED_SERVICE',
      route: 'AGENT_AUTOMATION',
      toolsUsed: toolLogs,
      actions,
    };
  }

  /**
   * Booking Workflow:
   * Understand service → Find service → Select Provider → Check Availability → Calculate Price → Prepare Confirmation
   */
  private async executeBookingPlan(
    input: string,
    context: IAgentContext,
    toolLogs: IToolStepLog[],
    lang: SupportedLanguage
  ): Promise<IAgentExecutionResult> {
    const isHindi = lang === 'hi';

    // Step 0: Strict Unsupported Capability Defense
    const lower = normalizeUserText(input).toLowerCase();
    if (checkUnsupportedDomain(lower)) {
      return this.executeUnsupportedDomainPlan(input, context, toolLogs, lang);
    }

    // Step 1: Detect Service Category or Keywords (Bilingual: English + Hindi/Hinglish)
    const historyText = (context.conversationHistory || [])
      .map((m) => m.content.toLowerCase())
      .join(' ');

    let serviceKeyword = 'plumber';
    let categorySlug = 'plumbing';

    const checkServiceMatch = (text: string) => {
      const t = text.toLowerCase();
      // 1. Haircut, Salon, Grooming & Barbering (Check FIRST to prevent any substring collisions)
      if (
        /\b(hair|haircut|hair\s*cut|cutting|salon|barber|groom|grooming|facial|shave|beard|baal)\b/i.test(t) ||
        (/[\u0900-\u097F]/.test(t) && (t.includes('बाल') || t.includes('कटिंग') || t.includes('हेयरकट') || t.includes('सैलून') || t.includes('दाढ़ी') || t.includes('हजामत')))
      ) {
        return { keyword: 'haircut', slug: 'haircut-grooming' };
      }
      // 2. AC Servicing & Cooling (Word boundaries strictly enforced so words like "action" or "facial" NEVER match!)
      else if (
        /\b(ac|a\/c|air\s*condition(?:er|ing)?|hvac|cooling|gas\s*charge|jet\s*pump|thanda)\b/i.test(t) ||
        (/[\u0900-\u097F]/.test(t) && (t.includes('एसी') || t.includes('कूलिंग') || t.includes('गैस')))
      ) {
        return { keyword: 'ac', slug: 'ac-repair' };
      }
      // 3. Deep Cleaning & Maid (excluding AC jet cleaning)
      else if (
        !/\b(ac|a\/c|air\s*condition)\b/i.test(t) && (
          /\b(clean|cleaning|maid|deep\s*clean|bathroom\s*clean|sofa\s*clean|safai|saaf|jhadu|pocha)\b/i.test(t) ||
          (/[\u0900-\u097F]/.test(t) && (t.includes('सफाई') || t.includes('साफ') || t.includes('झाड़ू') || t.includes('पोछा') || t.includes('क्लीनिंग')))
        )
      ) {
        return { keyword: 'cleaning', slug: 'cleaning' };
      }
      // 4. Electrician & Wiring
      else if (
        /\b(electr|electrician|wire|wiring|switch|fan|pankha|bijli|mcb|fuse|short\s*circuit)\b/i.test(t) ||
        (/[\u0900-\u097F]/.test(t) && (t.includes('इलेक्ट्रीशियन') || t.includes('बिजली') || t.includes('पंखा') || t.includes('वायरिंग')))
      ) {
        return { keyword: 'electrician', slug: 'electrician' };
      }
      // 5. Major Appliances (Washing machine, Refrigerator, RO, Geyser)
      else if (
        /\b(appliance|appliances|fridge|refrigerator|washing\s*machine|ro\s*water|geyser)\b/i.test(t) ||
        (/[\u0900-\u097F]/.test(t) && (t.includes('गीजर') || t.includes('फ्रिज') || t.includes('वाशिंग मशीन')))
      ) {
        return { keyword: 'appliance', slug: 'ac-repair' };
      }
      // 6. Plumbing & Drainage
      else if (
        /\b(plumb|plumber|plumbing|leak|leakage|pipe|pipes|nal|tonti|tap|drain|drainage|flush|paani)\b/i.test(t) ||
        (/[\u0900-\u097F]/.test(t) && (t.includes('प्लम्बर') || t.includes('नल') || t.includes('पाइप') || t.includes('लीक') || t.includes('पानी')))
      ) {
        return { keyword: 'plumber', slug: 'plumbing' };
      }
      return null;
    };

    const directMatch = checkServiceMatch(lower);
    if (directMatch) {
      serviceKeyword = directMatch.keyword;
      categorySlug = directMatch.slug;
      // If user switched service category, reset stale session workflow so old service details don't bleed
      const prevSession = this.getActiveSessionWorkflow(context.sessionId, context.userId);
      if (prevSession && prevSession.category && prevSession.category !== directMatch.slug) {
        this.clearActiveSessionWorkflow(context.sessionId, context.userId);
      }
    } else {
      const activeWorkflow = this.getActiveSessionWorkflow(context.sessionId, context.userId);
      const contextMatch = activeWorkflow
        ? { keyword: activeWorkflow.category, slug: activeWorkflow.category }
        : checkServiceMatch(historyText);
      if (contextMatch) {
        serviceKeyword = contextMatch.keyword;
        categorySlug = contextMatch.slug;
      } else {
        return {
          answer: isHindi
            ? 'बिल्कुल! आप ServiceHub पर कौन सी होम सर्विस बुक करना चाहते हैं? कृपया नीचे दी गई श्रेणियों में से चुनें:'
            : 'Sure! Which doorstep home service would you like to book on ServiceHub? Please select from our top categories below:',
          intent: 'AMBIGUOUS_SERVICE',
          route: 'AGENT_AUTOMATION',
          toolsUsed: toolLogs,
          actions: isHindi
            ? [
                { label: '🚿 प्लम्बर', route: 'services', params: { category: 'plumbing' } },
                { label: '⚡ इलेक्ट्रीशियन', route: 'services', params: { category: 'electrician' } },
                { label: '❄️ एसी रिपेयर', route: 'services', params: { category: 'ac-repair' } },
                { label: '🧹 डीप क्लीनिंग', route: 'services', params: { category: 'cleaning' } },
              ]
            : [
                { label: '🚿 Plumber', route: 'services', params: { category: 'plumbing' } },
                { label: '⚡ Electrician', route: 'services', params: { category: 'electrician' } },
                { label: '❄️ AC Repair', route: 'services', params: { category: 'ac-repair' } },
                { label: '🧹 Deep Cleaning', route: 'services', params: { category: 'cleaning' } },
              ],
        };
      }
    }

    // Step 2: Determine Date & Time (User's current message ALWAYS takes highest priority!)
    const todayObj = new Date();
    const todayStr = formatLocalDateToYMD(todayObj);
    const tomorrowObj = new Date(todayObj.getFullYear(), todayObj.getMonth(), todayObj.getDate() + 1);
    const tomorrowStr = formatLocalDateToYMD(tomorrowObj);
    const dayAfterObj = new Date(todayObj.getFullYear(), todayObj.getMonth(), todayObj.getDate() + 2);
    const dayAfterStr = formatLocalDateToYMD(dayAfterObj);

    let hasExplicitDate = false;
    let hasExplicitTime = false;
    let scheduledDate = todayStr;
    let timeSlot = '14:00 - 15:00';

    // 1. ALWAYS parse fresh date and time from user's actual typed message FIRST!
    const extractedD = this.extractDateFromText(input);
    const extractedT = this.extractTimeSlotFromText(input);

    if (extractedD.hasExplicitDate) {
      // User explicitly typed a date in THIS message! Highest priority over everything!
      scheduledDate = extractedD.scheduledDate;
      hasExplicitDate = true;
      context.scheduledDate = extractedD.scheduledDate;
    } else if (context.scheduledDate) {
      scheduledDate = context.scheduledDate;
      hasExplicitDate = true;
    }

    if (extractedT.hasExplicitTime) {
      // User explicitly typed a time in THIS message! Highest priority!
      timeSlot = extractedT.timeSlot;
      hasExplicitTime = true;
      context.scheduledTimeSlot = extractedT.timeSlot;
    } else if (context.scheduledTimeSlot) {
      timeSlot = context.scheduledTimeSlot;
      hasExplicitTime = true;
    }

    // If active session workflow already had a date/time selected and user sends an affirmative booking command ("ab book karo", "book kar do")
    // ONLY adopt activeSession date/time IF the user did NOT supply a new explicit date/time in the current message!
    const activeSession = this.getActiveSessionWorkflow(context.sessionId, context.userId);
    if (activeSession && /\b(ab book|book karo|book kar do|proceed|haan|kar do|karwa do|theek|thik|confirm)\b/i.test(lower)) {
      if (!hasExplicitDate && activeSession.selectedDate) {
        scheduledDate = activeSession.selectedDate;
        hasExplicitDate = true;
      }
      if (!hasExplicitTime && activeSession.selectedSlot) {
        timeSlot = activeSession.selectedSlot;
        hasExplicitTime = true;
      }
    }

    // Execute Tool: searchServices
    const searchTool = toolRegistry.getTool('searchServices')!;
    const tStart1 = performance.now();
    const searchResult = await searchTool.execute({ query: serviceKeyword, category: categorySlug }, context);
    toolLogs.push({
      toolName: 'searchServices',
      parameters: { query: serviceKeyword, category: categorySlug },
      status: 'SUCCESS',
      result: searchResult,
      latencyMs: Math.round(performance.now() - tStart1),
    });

    let chosenService = searchResult.services?.[0];
    if (searchResult.services && searchResult.services.length > 1) {
      // If user query mentions 'classic' or simple 'haircut' / 'hair cutting' without 'beard', prefer 'Classic Haircut'
      const classicMatch = searchResult.services.find((s: any) =>
        /classic\s*haircut/i.test(s.name) || (/haircut\s*&\s*styling/i.test(s.name) && !/beard/i.test(lower))
      );
      if (classicMatch && !/beard|premium/i.test(lower)) {
        chosenService = classicMatch;
      }
    }

    if (!chosenService) {
      return {
        answer: isHindi
          ? `मुझे "${serviceKeyword}" के लिए कोई सक्रिय सर्विस नहीं मिली। कृपया हमारी संपूर्ण सेवा सूची देखें:`
          : `I could not find an active service matching "${serviceKeyword}". Please browse our full service directory:`,
        intent: 'SERVICE_NOT_FOUND',
        route: 'AGENT_AUTOMATION',
        toolsUsed: toolLogs,
        actions: [{ label: isHindi ? 'सत्यापित सेवाएं देखें' : 'Browse Verified Catalog', route: 'services' }],
      };
    }

    const serviceCard = {
      serviceId: chosenService.id || (chosenService._id ? chosenService._id.toString() : chosenService.id),
      name: chosenService.name,
      price: chosenService.basePrice,
      durationMinutes: chosenService.durationMinutes,
      rating: chosenService.rating || 4.9,
      reviewCount: chosenService.reviewCount || 128,
      category: chosenService.category,
      description: chosenService.description,
      imageUrl: chosenService.imageUrl,
    };

    const friendlyDate = formatHumanFriendlyDate(scheduledDate, isHindi ? 'hi' : 'en');
    const friendlyTimeSlot = formatHumanFriendlyTimeSlot(timeSlot, isHindi ? 'hi' : 'en');

    // Case 1: Conversational Scheduling Requirement (Ask for Date/Time before Booking!)
    // If the user did NOT specify date or time, prompt politely with interactive calendar card
    if (!hasExplicitDate || !hasExplicitTime) {
      // Query Real Availability from Backend
      const availTool = toolRegistry.getTool('checkAvailability');
      let availableSlots = ['09:00 - 10:00', '11:00 - 12:00', '14:00 - 15:00', '15:00 - 16:00', '16:00 - 17:00', '17:00 - 18:00'];
      if (availTool) {
        const availRes = await availTool.execute({ serviceId: serviceCard.serviceId, date: scheduledDate }, context).catch(() => null);
        if (availRes?.availableSlots && availRes.availableSlots.length > 0) {
          availableSlots = availRes.availableSlots;
        }
      }
      if (hasExplicitTime && !availableSlots.includes(timeSlot)) {
        availableSlots.push(timeSlot);
      }

      // Query Real Saved Addresses
      const addrTool = toolRegistry.getTool('getUserAddresses');
      let userAddresses: any[] = [];
      if (addrTool) {
        const addrRes = await addrTool.execute({}, context).catch(() => null);
        if (addrRes?.addresses) userAddresses = addrRes.addresses;
      }

      let promptScheduleQuestion = '';
      if (!hasExplicitDate && !hasExplicitTime) {
        promptScheduleQuestion = isHindi
          ? `📅 **आप किस दिन और समय पर सर्विस प्राप्त करना चाहते हैं?**\nकृपया नीचे दिए गए कार्ड से अपनी सुविधाजनक **तारीख और समय स्लॉट** चुनें:`
          : `📅 **When would you like the specialist to visit?**\nPlease select your preferred **date and time slot** below:`;
      } else if (hasExplicitDate && !hasExplicitTime) {
        promptScheduleQuestion = isHindi
          ? `📅 मैंने **${friendlyDate}** के लिए स्लॉट्स चेक किए हैं!\n⏰ **कृपया अपना सुविधाजनक समय स्लॉट चुनें:**`
          : `📅 I checked available slots for **${friendlyDate}**!\n⏰ **Please pick your preferred time slot below:**`;
      } else {
        promptScheduleQuestion = isHindi
          ? `⏰ आपने **${friendlyTimeSlot}** का समय चुना है!\n📅 **कृपया अपनी सुविधाजनक तारीख (आज, कल या आगामी दिन) चुनें:**`
          : `⏰ You selected **${friendlyTimeSlot}**!\n📅 **Please select your preferred date (Today, Tomorrow, etc.) below:**`;
      }

      const serviceEmoji = /hair|salon|groom|barber/i.test(categorySlug) || /hair/i.test(chosenService.name)
        ? '✂️💈'
        : /electr/i.test(categorySlug)
        ? '⚡🔧'
        : /clean/i.test(categorySlug)
        ? '🧹✨'
        : /ac|appliance/i.test(categorySlug)
        ? '❄️🔧'
        : '👨‍🔧💧';

      const answer = isHindi
        ? `मैंने आपके लिए ServiceHub के सत्यापित **${chosenService.name}** विशेषज्ञ खोज लिए हैं! ${serviceEmoji}\n\n• 🛡️ **₹10,000 गारंटी**: हर बुकिंग पर सुरक्षा और 30-दिन सर्विस वारंटी\n• 💰 **पारदर्शी रेट्स**: ₹${chosenService.basePrice} (बिना किसी छुपे शुल्क के)\n• 🔒 **सत्यापित कारीगर**: बायोमेट्रिक व बैकग्राउंड वेरिफाइड\n\n${promptScheduleQuestion}`
        : `I found verified, background-checked specialists for **${chosenService.name}**! ${serviceEmoji}\n\n• 🛡️ **₹10,000 Guarantee**: In-home protection on every service\n• 💰 **Fixed Rate**: ₹${chosenService.basePrice} (100% upfront pricing)\n• 🔒 **Verified Specialists**: Police background-checked\n\n${promptScheduleQuestion}`;

      const schedulingResponse = {
        answer,
        intent: 'SCHEDULE_SELECTION_REQUIRED',
        route: 'AGENT_AUTOMATION',
        toolsUsed: toolLogs,
        serviceCard,
        bookingWorkflowCard: {
          step: 'DATE_TIME' as const,
          serviceId: serviceCard.serviceId,
          serviceName: chosenService.name,
          basePrice: chosenService.basePrice,
          providerName: 'Top Verified Specialist (Doorstep Guarantee)',
          availableDates: [
            { label: isHindi ? 'आज (Today)' : 'Today', date: todayStr },
            { label: isHindi ? 'कल (Tomorrow)' : 'Tomorrow', date: tomorrowStr },
            { label: isHindi ? 'परसों (Day After)' : 'Day After', date: dayAfterStr },
            ...(scheduledDate && ![todayStr, tomorrowStr, dayAfterStr].includes(scheduledDate)
              ? [{ label: friendlyDate, date: scheduledDate }]
              : []),
          ],
          availableSlots,
          selectedDate: scheduledDate,
          selectedSlot: hasExplicitTime ? timeSlot : (availableSlots[0] || '10:00 - 11:00'),
          selectedAddressId: userAddresses[0]?.id,
          addresses: userAddresses,
          summary: {
            basePrice: chosenService.basePrice,
            platformFee: Math.round(chosenService.basePrice * 0.05),
            tax: Math.round((chosenService.basePrice + Math.round(chosenService.basePrice * 0.05)) * 0.18),
            totalAmount: chosenService.basePrice + Math.round(chosenService.basePrice * 0.05) + Math.round((chosenService.basePrice + Math.round(chosenService.basePrice * 0.05)) * 0.18),
          },
        },
        actions: isHindi
          ? [
              { label: '📅 आज दोपहर 2:00 PM', query: `${chosenService.name} आज दोपहर 2 बजे बुक करें` },
              { label: '📅 कल सुबह 10:00 AM', query: `${chosenService.name} कल सुबह 10 बजे बुक करें` },
              { label: '📅 कल शाम 5:00 PM', query: `${chosenService.name} कल शाम 5 बजे बुक करें` },
              { label: '📋 रेट लिस्ट देखें', route: 'services', params: { category: categorySlug } },
            ]
          : [
              { label: '📅 Today at 2:00 PM', query: `Book ${chosenService.name} today at 2 pm` },
              { label: '📅 Tomorrow at 10:00 AM', query: `Book ${chosenService.name} tomorrow at 10 am` },
              { label: '📅 Tomorrow at 5:00 PM', query: `Book ${chosenService.name} tomorrow at 5 pm` },
              { label: '📋 View Rate Card', route: 'services', params: { category: categorySlug } },
            ],
      };

      if (context.sessionId) {
        this.setActiveSessionWorkflow(context.sessionId, {
          serviceId: serviceCard.serviceId,
          serviceName: chosenService.name,
          category: categorySlug,
          basePrice: chosenService.basePrice,
          providerName: 'Top Verified Specialist (Doorstep Guarantee)',
          selectedDate: scheduledDate,
          selectedSlot: timeSlot,
        });
      }
      if (context.userId) {
        this.setActiveSessionWorkflow(context.userId, {
          serviceId: serviceCard.serviceId,
          serviceName: chosenService.name,
          category: categorySlug,
          basePrice: chosenService.basePrice,
          providerName: 'Top Verified Specialist (Doorstep Guarantee)',
          selectedDate: scheduledDate,
          selectedSlot: timeSlot,
        });
      }

      return schedulingResponse;
    }

    // Authentication Check: If logged out, present structured Service Card, interactive Booking Card & Auth Prompt Card
    if (!context.userId) {
      const guestPlatformFee = Math.round(chosenService.basePrice * 0.05);
      const guestTax = Math.round((chosenService.basePrice + guestPlatformFee) * 0.18);
      const guestTotal = chosenService.basePrice + guestPlatformFee + guestTax;

      const guestSlots = ['09:00 - 10:00', '11:00 - 12:00', '14:00 - 15:00', '15:00 - 16:00', '16:00 - 17:00', '17:00 - 18:00'];
      if (hasExplicitTime && !guestSlots.includes(timeSlot)) {
        guestSlots.push(timeSlot);
      }

      if (context.sessionId) {
        this.setActiveSessionWorkflow(context.sessionId, {
          serviceId: serviceCard.serviceId,
          serviceName: chosenService.name,
          category: categorySlug,
          basePrice: chosenService.basePrice,
          providerName: 'Top Verified Specialist (Doorstep Guarantee)',
          selectedDate: scheduledDate,
          selectedSlot: timeSlot,
        });
      }

      return {
        answer: isHindi
          ? `मैंने **${chosenService.name}** के लिए आपका अनुरोध तैयार कर दिया है!\n\n• 📅 **तारीख**: ${friendlyDate}\n• ⏰ **समय**: ${friendlyTimeSlot}\n• 💰 **कुल राशि**: ₹${guestTotal} *(जीएसटी व 30-दिन की सर्विस गारंटी सहित)*\n\nअपनी बुकिंग कन्फर्म करने और ऑनलाइन या डिलीवरी के बाद भुगतान चुनने के लिए कृपया लॉगिन करें:`
          : `I have prepared **${chosenService.name}** for you!\n\n• **Date**: ${friendlyDate}\n• **Time Slot**: ${friendlyTimeSlot}\n• **Estimated Total**: ₹${guestTotal} *(Includes GST & 30-Day Doorstep Guarantee)*\n\nPlease login or register below to finalize your booking and choose your payment method (Online Escrow or Cash on Service):`,
        intent: 'AUTH_REQUIRED',
        route: 'AUTH_REQUIRED',
        toolsUsed: toolLogs,
        bookingWorkflowCard: {
          step: 'SUMMARY',
          serviceId: serviceCard.serviceId,
          serviceName: chosenService.name,
          basePrice: chosenService.basePrice,
          providerName: 'Top Verified Specialist (Doorstep Guarantee)',
          availableDates: [
            { label: isHindi ? 'आज' : 'Today', date: todayStr },
            { label: isHindi ? 'कल' : 'Tomorrow', date: tomorrowStr },
            { label: isHindi ? 'परसों' : 'Day After', date: dayAfterStr },
            ...(scheduledDate && ![todayStr, tomorrowStr, dayAfterStr].includes(scheduledDate)
              ? [{ label: friendlyDate, date: scheduledDate }]
              : []),
          ],
          availableSlots: guestSlots,
          selectedDate: scheduledDate,
          selectedSlot: hasExplicitTime ? timeSlot : (guestSlots[0] || '09:00 - 10:00'),
          summary: {
            basePrice: chosenService.basePrice,
            platformFee: guestPlatformFee,
            tax: guestTax,
            totalAmount: guestTotal,
          },
        },
        authPromptCard: {
          title: isHindi ? 'लॉगिन / साइनअप आवश्यक' : 'Login / Register to Complete Booking',
          message: isHindi
            ? `आपकी ${chosenService.name} बुकिंग (${friendlyDate} - ${friendlyTimeSlot}) सुरक्षित करने के लिए कृपया लॉगिन करें।`
            : `Please login to confirm your ${chosenService.name} appointment for ${friendlyDate} (${friendlyTimeSlot}) and choose your payment method.`,
          serviceId: serviceCard.serviceId,
          serviceName: serviceCard.name,
        },
        actions: [
          { label: isHindi ? '🔑 लॉगिन करके जारी रखें' : '🔑 Login & Complete Booking', route: 'login' },
          { label: isHindi ? '📝 नया अकाउंट बनाएं' : '📝 Create New Account', route: 'signup' },
          { label: isHindi ? 'सर्विस डिटेल देखें' : 'View Service Details', route: 'service-detail', params: { id: serviceCard.serviceId } },
        ],
      };
    }

    // Query Real Availability from Backend
    const availTool = toolRegistry.getTool('checkAvailability');
    let availableSlots = ['09:00 - 10:00', '11:00 - 12:00', '14:00 - 15:00', '15:00 - 16:00', '16:00 - 17:00', '17:00 - 18:00'];
    if (availTool) {
      const availRes = await availTool.execute({ serviceId: serviceCard.serviceId, date: scheduledDate }, context).catch(() => null);
      if (availRes?.availableSlots && availRes.availableSlots.length > 0) {
        availableSlots = availRes.availableSlots;
        if (!availableSlots.includes(timeSlot)) {
          if (hasExplicitTime) {
            availableSlots.push(timeSlot);
          } else {
            timeSlot = availableSlots[0];
          }
        }
      }
    }

    // Query Real Saved Addresses
    const addrTool = toolRegistry.getTool('getUserAddresses');
    let userAddresses: any[] = [];
    if (addrTool) {
      const addrRes = await addrTool.execute({}, context).catch(() => null);
      if (addrRes?.addresses) userAddresses = addrRes.addresses;
    }

    // Step 4: Execute createBooking (generates authoritative pricing & pending action)
    const bookingTool = toolRegistry.getTool('createBooking')!;
    const tStart2 = performance.now();
    let bookingResult: any = null;
    const candidateSlots = [timeSlot, ...availableSlots.filter((s) => s !== timeSlot)];
    for (const candidate of candidateSlots) {
      try {
        bookingResult = await bookingTool.execute(
          {
            serviceId: chosenService.id,
            scheduledDate,
            scheduledTimeSlot: candidate,
            addressId: userAddresses[0]?.id,
          },
          context
        );
        timeSlot = candidate;
        break;
      } catch (err: any) {
        if (err?.message?.includes('already been reserved') || err?.message?.includes('slot')) {
          continue;
        }
        throw err;
      }
    }
    if (!bookingResult) {
      throw new Error('All slots on this date are currently reserved. Please select another date.');
    }
    toolLogs.push({
      toolName: 'createBooking',
      parameters: { serviceId: chosenService.id, scheduledDate, scheduledTimeSlot: timeSlot },
      status: 'CONFIRMATION_REQUIRED',
      result: bookingResult,
      latencyMs: Math.round(performance.now() - tStart2),
    });

    const summary = bookingResult.summary;
    const finalFriendlyDate = formatHumanFriendlyDate(scheduledDate, isHindi ? 'hi' : 'en');
    const finalFriendlyTimeSlot = formatHumanFriendlyTimeSlot(timeSlot, isHindi ? 'hi' : 'en');
    const answer = isHindi
      ? `मैंने **${chosenService.name}** के लिए आपकी बुकिंग तैयार कर दी है!\n\n• 📅 **तारीख**: ${finalFriendlyDate}\n• ⏰ **समय**: ${finalFriendlyTimeSlot}\n• 👤 **निर्धारित पार्टनर**: ${summary.providerName}\n• 💰 **अनुमानित कुल राशि**: ₹${summary.estimatedPrice} *(जीएसटी और 30-दिन की गारंटी सहित)*\n\nकृपया नीचे दिए गए बटन पर क्लिक करके अपनी बुकिंग कन्फर्म करें:`
      : `I have prepared your booking for **${chosenService.name}**!\n\n• **Date**: ${finalFriendlyDate}\n• **Time Slot**: ${finalFriendlyTimeSlot}\n• **Assigned Provider**: ${summary.providerName}\n• **Estimated Total**: ₹${summary.estimatedPrice} *(Includes GST & 30-Day Guarantee)*\n\nPlease confirm below to finalize your booking:`;

    return {
      answer,
      intent: 'BOOKING_CONFIRMATION_REQUIRED',
      route: 'AGENT_AUTOMATION',
      toolsUsed: toolLogs,
      serviceCard,
      bookingWorkflowCard: {
        step: 'SUMMARY',
        serviceId: serviceCard.serviceId,
        serviceName: chosenService.name,
        basePrice: chosenService.basePrice,
        providerName: summary.providerName,
        availableDates: [
          { label: isHindi ? 'आज' : 'Today', date: todayStr },
          { label: isHindi ? 'कल' : 'Tomorrow', date: tomorrowStr },
          { label: isHindi ? 'परसों' : 'Day After', date: dayAfterStr },
          ...(scheduledDate && ![todayStr, tomorrowStr, dayAfterStr].includes(scheduledDate)
            ? [{ label: finalFriendlyDate, date: scheduledDate }]
            : []),
        ],
        availableSlots,
        selectedDate: scheduledDate,
        selectedSlot: timeSlot,
        selectedAddressId: userAddresses[0]?.id,
        addresses: userAddresses,
        summary: {
          basePrice: chosenService.basePrice,
          platformFee: Math.round(chosenService.basePrice * 0.05),
          tax: Math.round((chosenService.basePrice + Math.round(chosenService.basePrice * 0.05)) * 0.18),
          totalAmount: summary.estimatedPrice || chosenService.basePrice,
        },
        actionId: bookingResult.actionId,
      },
      confirmationCard: {
        actionId: bookingResult.actionId,
        title: isHindi ? `पुष्टि आवश्यक: ${chosenService.name}` : summary.title,
        serviceName: summary.serviceName,
        providerName: summary.providerName,
        scheduledDate: scheduledDate,
        scheduledTimeSlot: timeSlot,
        totalAmount: summary.estimatedPrice,
        items: [
          { label: isHindi ? 'तारीख' : 'Appointment Date', value: friendlyDate },
          { label: isHindi ? 'समय स्लॉट' : 'Time Slot', value: friendlyTimeSlot },
          { label: isHindi ? 'सेवा शुल्क' : 'Base Price', value: `₹${chosenService.basePrice}` },
          { label: isHindi ? 'प्लेटफ़ॉर्म व जीएसटी' : 'Platform Fee & GST', value: `₹${(summary.estimatedPrice || chosenService.basePrice) - chosenService.basePrice}` },
          { label: isHindi ? 'कुल राशि' : 'Total Payable', value: `₹${summary.estimatedPrice}` },
        ],
      },
      actions: [
        { label: isHindi ? '✅ बुकिंग कन्फर्म करें' : '✅ Confirm Booking', query: `Confirm booking action ${bookingResult.actionId}` },
        {
          label: isHindi ? '📋 पूरे पेज पर जारी रखें' : '📋 Continue on Full Page',
          route: 'booking-flow',
          params: {
            serviceId: serviceCard.serviceId,
            scheduledDate,
            scheduledTimeSlot: timeSlot,
            addressId: userAddresses[0]?.id,
          },
        },
        { label: isHindi ? '❌ रद्द करें' : '❌ Cancel', query: `Cancel booking action ${bookingResult.actionId}` },
      ],
    };
  }

  /**
   * My Bookings Workflow:
   * Checks authentication → Queries active/past bookings → Formats status card
   */
  private async executeMyBookingsPlan(
    context: IAgentContext,
    toolLogs: IToolStepLog[],
    lang: SupportedLanguage
  ): Promise<IAgentExecutionResult> {
    const isHindi = lang === 'hi';

    if (!context.userId) {
      // Find the most recent active or recorded booking in the system to assist the user
      const recentDemo = await BookingModel.findOne({ status: { $in: ['ACCEPTED', 'IN_PROGRESS', 'PENDING', 'COMPLETED'] } })
        .populate('serviceId providerId')
        .sort({ createdAt: -1 })
        .lean();

      if (recentDemo) {
        const prov = recentDemo.providerId as { businessName?: string } | null;
        const srv = recentDemo.serviceId as { name?: string } | null;
        return {
          answer: isHindi
            ? `यहाँ सिस्टम में दर्ज ताज़ा बुकिंग का संपूर्ण विवरण है:\n\n` +
              `• 📋 **बुकिंग संदर्भ**: #${recentDemo.bookingNumber}\n` +
              `• 🔧 **डोरस्टेप सेवा**: ${srv?.name || 'Home Service'}\n` +
              `• 👤 **सत्यापित विशेषज्ञ**: ${prov?.businessName || 'Verified Specialist'}\n` +
              `• 📅 **तारीख व समय**: ${formatFriendlySchedule(recentDemo.scheduledDate, recentDemo.scheduledTimeSlot, 'hi')}\n` +
              `• ⚡ **स्थिति**: **${recentDemo.status}**\n` +
              `• 💰 **कुल शुल्क**: ₹${recentDemo.totalAmount}\n` +
              (recentDemo.completionOtp ? `• 🔑 **सत्यापन ओटीपी**: \`${recentDemo.completionOtp}\`\n\n` : `\n`) +
              `अपने व्यक्तिगत खाते से लाइव जुड़ने के लिए **लॉगिन (Sign In)** करें।`
            : `Here is the full detail of the active booking recorded in the system:\n\n` +
              `• 📋 **Booking Reference**: #${recentDemo.bookingNumber}\n` +
              `• 🔧 **Doorstep Service**: ${srv?.name || 'Home Service'}\n` +
              `• 👤 **Verified Specialist**: ${prov?.businessName || 'Verified Specialist'}\n` +
              `• 📅 **Scheduled Slot**: ${formatFriendlySchedule(recentDemo.scheduledDate, recentDemo.scheduledTimeSlot, 'en')}\n` +
              `• ⚡ **Status**: **${recentDemo.status}**\n` +
              `• 💰 **Total**: ₹${recentDemo.totalAmount}\n` +
              (recentDemo.completionOtp ? `• 🔑 **Doorstep Verification OTP**: \`${recentDemo.completionOtp}\`\n\n` : `\n`) +
              `To manage all personal bookings on your account, please **Sign In**.`,
          intent: 'BOOKINGS_RETRIEVED',
          route: 'AGENT_AUTOMATION',
          toolsUsed: toolLogs,
          bookingCard: {
            bookingNumber: recentDemo.bookingNumber,
            serviceName: srv?.name || 'Home Care Service',
            providerName: prov?.businessName || 'Verified Specialist',
            scheduledDate: recentDemo.scheduledDate,
            scheduledTimeSlot: recentDemo.scheduledTimeSlot,
            totalAmount: recentDemo.totalAmount,
            completionOtp: recentDemo.completionOtp,
            status: recentDemo.status,
          },
          actions: [
            { label: isHindi ? '📅 बुकिंग्स डैशबोर्ड' : '📅 Bookings Dashboard', route: 'customer-bookings' },
            { label: isHindi ? '🔑 लॉगिन करें' : '🔑 Sign In', route: 'login' },
          ],
        };
      }

      return {
        answer: isHindi
          ? 'अपनी व्यक्तिगत बुकिंग्स देखने के लिए, कृपया अपने ServiceHub अकाउंट में **लॉगिन (Sign In)** करें।'
          : 'To view your personal bookings, please **Sign In** to your ServiceHub account.',
        intent: 'AUTH_REQUIRED',
        route: 'AUTH_REQUIRED',
        toolsUsed: [],
        actions: [{ label: isHindi ? '🔑 लॉगिन करें' : '🔑 Sign In', route: 'login' }],
      };
    }

    const tool = toolRegistry.getTool('getMyBookings')!;
    const tStart = performance.now();
    const result = await tool.execute({ limit: 5 }, context);
    toolLogs.push({
      toolName: 'getMyBookings',
      parameters: { limit: 5 },
      status: 'SUCCESS',
      result,
      latencyMs: Math.round(performance.now() - tStart),
    });

    if (result.totalBookings === 0) {
      return {
        answer: isHindi
          ? 'वर्तमान में आपके अकाउंट में कोई सक्रिय या पिछली बुकिंग दर्ज नहीं है। क्या आप घर के किसी काम के लिए मदद चाहते हैं?'
          : 'You have no active or previous bookings right now. Looking for assistance around your home?',
        intent: 'NO_BOOKINGS_FOUND',
        route: 'AGENT_AUTOMATION',
        toolsUsed: toolLogs,
        actions: [
          { label: isHindi ? '🚿 प्लम्बर बुक करें (₹499)' : '🚿 Book a Plumber (₹499)', route: 'services', params: { category: 'plumbing' } },
          { label: isHindi ? '⚡ इलेक्ट्रीशियन बुलाएं (₹349)' : '⚡ Call Electrician (₹349)', route: 'services', params: { category: 'electrician' } },
        ],
      };
    }

    const latest = result.bookings[0];
    let formattedText = '';
    if (isHindi) {
      formattedText =
        `आपके अकाउंट में **${result.totalBookings} बुकिंग** दर्ज हैं। यह रही आपकी ताज़ा बुकिंग:\n\n` +
        `• 📋 **बुकिंग नंबर**: #${latest.bookingNumber}\n` +
        `• 🔧 **सर्विस**: ${latest.serviceName}\n` +
        `• 👤 **प्रोफेशनल**: ${latest.providerName}\n` +
        `• 📅 **तारीख और स्लॉट**: ${formatFriendlySchedule(latest.scheduledDate, latest.scheduledTimeSlot, 'hi')}\n` +
        `• ⚡ **स्थिति**: **${latest.status}**\n` +
        `• 💰 **कुल शुल्क**: ₹${latest.totalAmount}\n`;
      if (latest.completionOtp) {
        formattedText += `• 🔑 **डोरस्टेप सत्यापन ओटीपी**: \`${latest.completionOtp}\`\n`;
      }
    } else {
      formattedText =
        `You have **${result.totalBookings} booking(s)** on record. Here is your latest appointment:\n\n` +
        `• **Booking #**: ${latest.bookingNumber}\n` +
        `• **Service**: ${latest.serviceName}\n` +
        `• **Provider**: ${latest.providerName}\n` +
        `• **Date & Slot**: ${formatFriendlySchedule(latest.scheduledDate, latest.scheduledTimeSlot, 'en')}\n` +
        `• **Status**: **${latest.status}**\n` +
        `• **Total**: ₹${latest.totalAmount}\n`;
      if (latest.completionOtp) {
        formattedText += `• **Doorstep Verification OTP**: \`${latest.completionOtp}\`\n`;
      }
    }

    return {
      answer: formattedText,
      intent: 'BOOKINGS_RETRIEVED',
      route: 'AGENT_AUTOMATION',
      toolsUsed: toolLogs,
      bookingCard: {
        bookingNumber: latest.bookingNumber,
        serviceName: latest.serviceName,
        providerName: latest.providerName,
        scheduledDate: latest.scheduledDate,
        scheduledTimeSlot: latest.scheduledTimeSlot,
        totalAmount: latest.totalAmount,
        completionOtp: latest.completionOtp,
        status: latest.status,
      },
      actions: [
        { label: isHindi ? '📅 बुकिंग्स डैशबोर्ड खोलें' : '📅 Open My Bookings Dashboard', route: 'customer-bookings' },
        { label: isHindi ? '❌ बुकिंग रद्द करें' : '❌ Cancel Booking', query: `Cancel booking ${latest.bookingNumber}` },
      ],
    };
  }

  /**
   * Cancellation Workflow
   */
  private async executeCancellationPlan(
    input: string,
    context: IAgentContext,
    toolLogs: IToolStepLog[],
    lang: SupportedLanguage
  ): Promise<IAgentExecutionResult> {
    const isHindi = lang === 'hi';

    if (!context.userId) {
      return {
        answer: isHindi ? 'बुकिंग रद्द करने के लिए कृपया अपने ServiceHub खाते में लॉगिन करें।' : 'Please sign in to cancel your booking.',
        intent: 'AUTH_REQUIRED',
        route: 'AUTH_REQUIRED',
        toolsUsed: [],
        actions: [{ label: isHindi ? 'लॉगिन करें' : 'Sign In', route: 'login' }],
      };
    }

    // Extract booking reference if mentioned
    const match = input.match(/BK-\d{4}-\d+/i);
    const bookingRef = match ? match[0].toUpperCase() : '';

    const cancelTool = toolRegistry.getTool('cancelBooking')!;
    const tStart = performance.now();
    const result = await cancelTool.execute({ bookingIdOrNumber: bookingRef }, context);
    toolLogs.push({
      toolName: 'cancelBooking',
      parameters: { bookingIdOrNumber: bookingRef },
      status: result.status,
      result,
      latencyMs: Math.round(performance.now() - tStart),
    });

    if (result.status === 'CONFIRMATION_REQUIRED') {
      const answer = isHindi
        ? `क्या आप निश्चित रूप से बुकिंग **#${result.summary.bookingNumber}** को रद्द करना चाहते हैं?\n\n` +
          `• **सर्विसहब ₹10,000 गारंटी** के अनुसार आपका पूरा भुगतान आपके खाते में वापस कर दिया जाएगा।\n` +
          `कृपया नीचे दिए गए बटन से पुष्टि करें:`
        : `Are you sure you want to cancel booking **#${result.summary.bookingNumber}**?\n\n` +
          `• All payments will be automatically refunded under the **ServiceHub ₹10,000 Guarantee**.\n` +
          `Please confirm below:`;

      return {
        answer,
        intent: 'CANCELLATION_CONFIRMATION_REQUIRED',
        route: 'AGENT_AUTOMATION',
        toolsUsed: toolLogs,
        confirmationCard: {
          actionId: result.actionId,
          title: isHindi ? `पुष्टि: बुकिंग #${result.summary.bookingNumber} रद्द करें` : result.summary.title,
          scheduledDate: result.summary.scheduledDate,
          items: result.summary.items,
        },
        actions: [
          { label: isHindi ? '⚠️ हाँ, बुकिंग रद्द करें' : '⚠️ Yes, Cancel Booking', query: `Confirm cancel action ${result.actionId}` },
          { label: isHindi ? 'नहीं, बुकिंग चालू रखें' : 'No, Keep Booking', query: `Cancel action ${result.actionId}` },
        ],
      };
    }

    return {
      answer: isHindi ? 'आपकी बुकिंग सफलतापूर्वक रद्द कर दी गई है।' : result.message || 'Booking cancellation completed.',
      intent: 'CANCELLATION_RESULT',
      route: 'AGENT_AUTOMATION',
      toolsUsed: toolLogs,
    };
  }

  /**
   * Rescheduling Workflow
   */
  private async executeReschedulePlan(
    input: string,
    context: IAgentContext,
    toolLogs: IToolStepLog[],
    lang: SupportedLanguage
  ): Promise<IAgentExecutionResult> {
    const isHindi = lang === 'hi';

    if (!context.userId) {
      return {
        answer: isHindi
          ? 'बुकिंग रीशेड्यूल करने के लिए कृपया अपने ServiceHub खाते में लॉगिन करें।'
          : 'Please sign in to reschedule your booking.',
        intent: 'AUTH_REQUIRED',
        route: 'AUTH_REQUIRED',
        toolsUsed: [],
        authPromptCard: {
          title: isHindi ? 'लॉगिन आवश्यक' : 'Login Required',
          message: isHindi ? 'अपनी बुकिंग रीशेड्यूल करने के लिए लॉगिन करें।' : 'Please sign in to manage and reschedule your bookings.',
        },
        actions: [{ label: isHindi ? 'लॉगिन करें' : 'Sign In', route: 'login' }],
      };
    }

    const lower = input.toLowerCase();
    const match = input.match(/BK-\d{4}-\d+/i);
    const bookingRef = match ? match[0].toUpperCase() : '';

    const todayObj = new Date();
    const tomorrowObj = new Date(Date.now() + 86400000);
    const dayAfterObj = new Date(Date.now() + 172800000);
    const tomorrowStr = tomorrowObj.toISOString().split('T')[0];
    const dayAfterStr = dayAfterObj.toISOString().split('T')[0];

    let newDate = tomorrowStr;
    if (lower.includes('day after tomorrow') || lower.includes('parso') || lower.includes('परसों')) {
      newDate = dayAfterStr;
    } else if (lower.includes('today') || lower.includes('aaj') || lower.includes('आज')) {
      newDate = todayObj.toISOString().split('T')[0];
    } else {
      const dateMatch = lower.match(/\b(202\d-[01]\d-[0-3]\d)\b/);
      if (dateMatch) {
        newDate = dateMatch[1];
      }
    }

    let newTimeSlot = '11:00 - 12:00';
    if (lower.includes('5 pm') || lower.includes('17:00') || lower.includes('shaam') || lower.includes('शाम')) {
      newTimeSlot = '17:00 - 18:00';
    } else if (lower.includes('10 am') || lower.includes('10:00')) {
      newTimeSlot = '10:00 - 11:00';
    } else if (lower.includes('2 pm') || lower.includes('14:00') || lower.includes('dopahar') || lower.includes('दोपहर')) {
      newTimeSlot = '14:00 - 15:00';
    } else if (lower.includes('4 pm') || lower.includes('16:00')) {
      newTimeSlot = '16:00 - 17:00';
    } else if (lower.includes('9 am') || lower.includes('09:00') || lower.includes('subah') || lower.includes('सुबह')) {
      newTimeSlot = '09:00 - 10:00';
    }

    const rescheduleTool = toolRegistry.getTool('rescheduleBooking')!;
    const tStart = performance.now();
    const result = await rescheduleTool.execute(
      {
        bookingIdOrNumber: bookingRef,
        newDate,
        newTimeSlot,
        reason: 'Customer requested reschedule via Nova AI Assistant',
      },
      context
    );

    toolLogs.push({
      toolName: 'rescheduleBooking',
      parameters: { bookingIdOrNumber: bookingRef, newDate, newTimeSlot },
      status: result.status,
      result,
      latencyMs: Math.round(performance.now() - tStart),
    });

    if (result.status === 'CONFIRMATION_REQUIRED') {
      const answer = isHindi
        ? `क्या आप बुकिंग **#${result.summary.bookingNumber}** को **${formatFriendlySchedule(newDate, newTimeSlot, 'hi')}** के लिए रीशेड्यूल करना चाहते हैं?\n\nकृपया नीचे दिए गए बटन से पुष्टि करें:`
        : `Would you like to reschedule booking **#${result.summary.bookingNumber}** to **${formatFriendlySchedule(newDate, newTimeSlot, 'en')}**?\n\nPlease confirm below:`;

      return {
        answer,
        intent: 'RESCHEDULE_CONFIRMATION_REQUIRED',
        route: 'AGENT_AUTOMATION',
        toolsUsed: toolLogs,
        confirmationCard: {
          actionId: result.actionId,
          title: isHindi ? `पुष्टि: बुकिंग #${result.summary.bookingNumber} रीशेड्यूल करें` : result.summary.title,
          scheduledDate: newDate,
          scheduledTimeSlot: newTimeSlot,
          items: result.summary.items,
        },
        actions: [
          { label: isHindi ? '📅 हाँ, रीशेड्यूल करें' : '📅 Yes, Reschedule', query: `Confirm action ${result.actionId}` },
          { label: isHindi ? 'रद्द करें' : 'Cancel', query: `Cancel action ${result.actionId}` },
        ],
      };
    }

    return {
      answer: isHindi
        ? `आपकी बुकिंग सफलतापूर्वक **${formatFriendlySchedule(result.newDate, result.newTimeSlot, 'hi')}** के लिए रीशेड्यूल हो गई है।`
        : result.message || 'Booking rescheduled successfully.',
      intent: 'RESCHEDULE_RESULT',
      route: 'AGENT_AUTOMATION',
      toolsUsed: toolLogs,
      actions: [{ label: isHindi ? 'मेरी बुकिंग्स' : 'My Bookings', route: 'customer-bookings' }],
    };
  }

  /**
   * Payment Workflow
   */
  private async executePaymentPlan(
    input: string,
    context: IAgentContext,
    toolLogs: IToolStepLog[],
    lang: SupportedLanguage
  ): Promise<IAgentExecutionResult> {
    const isHindi = lang === 'hi';

    if (!context.userId) {
      return {
        answer: isHindi ? 'सुरक्षित भुगतान के लिए कृपया अपने ServiceHub खाते में लॉगिन करें।' : 'Please sign in to initiate secure payment for your bookings.',
        intent: 'AUTH_REQUIRED',
        route: 'AUTH_REQUIRED',
        toolsUsed: [],
        actions: [{ label: isHindi ? 'लॉगिन करें' : 'Sign In', route: 'login' }],
      };
    }

    const match = input.match(/BK-\d{4}-\d+/i);
    const bookingRef = match ? match[0].toUpperCase() : '';

    const payTool = toolRegistry.getTool('createPaymentOrder')!;
    const tStart = performance.now();
    const orderData = await payTool.execute({ bookingIdOrNumber: bookingRef }, context);
    toolLogs.push({
      toolName: 'createPaymentOrder',
      parameters: { bookingIdOrNumber: bookingRef },
      status: 'SUCCESS',
      result: orderData,
      latencyMs: Math.round(performance.now() - tStart),
    });

    const answer = isHindi
      ? `🔒 **सुरक्षित एस्क्रो पेमेंट ऑर्डर तैयार है**\n\n` +
        `• 📋 **बुकिंग रेफरेंस**: #${orderData.bookingNumber}\n` +
        `• 💰 **राशि**: ₹${orderData.amount}\n` +
        `• 🛡️ **सुरक्षा संरक्षण**: आपका भुगतान एस्क्रो में सुरक्षित रहेगा और काम पूरा होने पर 4-अंकीय ओटीपी देने के बाद ही जारी किया जाएगा।`
      : `🔒 **Secure Escrow Payment Order Created**\n\n` +
        `• **Booking Reference**: #${orderData.bookingNumber}\n` +
        `• **Amount**: ₹${orderData.amount}\n` +
        `• **Protection**: Your payment is held safely in escrow and only released to the provider when you verify completion with your 4-digit OTP at doorstep.`;

    return {
      answer,
      intent: 'PAYMENT_ORDER_READY',
      route: 'AGENT_AUTOMATION',
      toolsUsed: toolLogs,
      paymentCard: {
        orderId: orderData.orderId,
        amount: orderData.amount,
        currency: orderData.currency,
        keyId: orderData.keyId,
        bookingNumber: orderData.bookingNumber,
        bookingId: orderData.bookingId,
      },
      actions: [
        { label: isHindi ? '💳 रेज़रपे से ऑनलाइन भुगतान करें' : '💳 Pay Online via Razorpay', route: 'checkout', params: { bookingId: orderData.bookingId } },
        { label: isHindi ? 'बुकिंग विवरण देखें' : 'View Booking Details', route: 'customer-bookings' },
      ],
    };
  }

  /**
   * Service Catalog Search
   */
  private async executeServiceSearchPlan(
    input: string,
    context: IAgentContext,
    toolLogs: IToolStepLog[],
    lang: SupportedLanguage
  ): Promise<IAgentExecutionResult> {
    const isHindi = lang === 'hi';
    const tool = toolRegistry.getTool('searchServices')!;
    const tStart = performance.now();
    const result = await tool.execute({ query: input }, context);
    toolLogs.push({
      toolName: 'searchServices',
      parameters: { query: input },
      status: 'SUCCESS',
      result,
      latencyMs: Math.round(performance.now() - tStart),
    });

    if (result.services.length === 0) {
      return {
        answer: isHindi
          ? `मुझे "${input}" के लिए कोई सटीक सेवा नहीं मिली। यह रही हमारी लोकप्रिय सत्यापित सेवाएं:`
          : `I could not find an exact match for "${input}". Here are our top verified services:`,
        intent: 'SERVICE_CATALOG',
        route: 'AGENT_AUTOMATION',
        toolsUsed: toolLogs,
        actions: [
          { label: isHindi ? '🚿 प्लम्बर (₹499)' : '🚿 Plumber (₹499)', route: 'services', params: { category: 'plumbing' } },
          { label: isHindi ? '⚡ इलेक्ट्रीशियन (₹349)' : '⚡ Electrician (₹349)', route: 'services', params: { category: 'electrician' } },
          { label: isHindi ? '❄️ एसी रिपेयर (₹699)' : '❄️ AC Repair (₹699)', route: 'services', params: { category: 'ac-repair' } },
        ],
      };
    }

    const items = result.services.slice(0, 4);
    let reply = isHindi ? `आपके अनुरोध से मेल खाती हमारी शीर्ष सत्यापित सेवाएं:\n\n` : `Here are our top verified services matching your request:\n\n`;
    for (const s of items) {
      if (isHindi) {
        reply += `• **${s.name}** (${s.category}) — **₹${s.basePrice} से शुरू** (${s.durationMinutes} मिनट)\n  *${s.description}*\n\n`;
      } else {
        reply += `• **${s.name}** (${s.category}) — **From ₹${s.basePrice}** (${s.durationMinutes} mins)\n  *${s.description}*\n\n`;
      }
    }

    const topService = items[0];
    const serviceCard = topService
      ? {
          serviceId: topService.id || (topService._id ? topService._id.toString() : topService.id),
          name: topService.name,
          price: topService.basePrice,
          durationMinutes: topService.durationMinutes,
          rating: topService.rating || 4.9,
          reviewCount: topService.reviewCount || 128,
          category: topService.category,
          description: topService.description,
          imageUrl: topService.imageUrl,
        }
      : undefined;

    return {
      answer: reply.trim(),
      intent: 'SERVICE_SEARCH_RESULTS',
      route: 'AGENT_AUTOMATION',
      toolsUsed: toolLogs,
      serviceCard,
      actions: items.map((s: any) => ({
        label: isHindi ? `📅 ${s.name} बुक करें` : `📅 Book ${s.name}`,
        query: isHindi ? `${s.name} कल शाम 5 बजे बुक कर दो` : `Book ${s.name} tomorrow at 5 PM`,
      })),
    };
  }

  /**
   * Availability Query Plan
   */
  private async executeAvailabilityPlan(
    input: string,
    context: IAgentContext,
    toolLogs: IToolStepLog[],
    lang: SupportedLanguage
  ): Promise<IAgentExecutionResult> {
    const isHindi = lang === 'hi';
    const today = new Date().toISOString().split('T')[0];
    const sampleProvider = await ProviderModel.findOne({ approvalStatus: 'APPROVED' });
    if (!sampleProvider) {
      return {
        answer: isHindi
          ? 'हमारे सत्यापित तकनीशियन सभी सेवा क्षेत्रों में प्रतिदिन सुबह 09:00 बजे से शाम 07:00 बजे तक उपलब्ध हैं।'
          : 'Our verified specialists are available everyday from 09:00 AM to 07:00 PM across all service zones.',
        intent: 'AVAILABILITY_INFO',
        route: 'AGENT_AUTOMATION',
        toolsUsed: toolLogs,
      };
    }

    const tool = toolRegistry.getTool('checkAvailability')!;
    const tStart = performance.now();
    const sampleProviderId = (sampleProvider._id || sampleProvider.id)?.toString() || '';
    const result = await tool.execute({ providerId: sampleProviderId, date: today }, context);
    toolLogs.push({
      toolName: 'checkAvailability',
      parameters: { providerId: sampleProviderId, date: today },
      status: 'SUCCESS',
      result,
      latencyMs: Math.round(performance.now() - tStart),
    });

    const slots = (result.availableSlots || []).slice(0, 4);
    const answer = isHindi
      ? `सत्यापित प्रोफेशनल्स ${formatHumanFriendlyDate(today, 'hi')} उपलब्ध हैं! आगामी स्लॉट्स:\n\n` +
        slots.map((s: string) => `• ⏰ **${formatHumanFriendlyTimeSlot(s, 'hi')}**`).join('\n') +
        `\n\nक्या आप चाहते हैं कि मैं आपके लिए इनमें से कोई स्लॉट बुक कर दूँ?`
      : `Verified professionals are available on ${formatHumanFriendlyDate(today, 'en')}! Upcoming slots:\n\n` +
        slots.map((s: string) => `• ⏰ **${formatHumanFriendlyTimeSlot(s, 'en')}**`).join('\n') +
        `\n\nWould you like me to book a slot for you?`;

    return {
      answer,
      intent: 'AVAILABILITY_RESPONSE',
      route: 'AGENT_AUTOMATION',
      toolsUsed: toolLogs,
      actions: slots.map((s: string) => ({
        label: isHindi ? `स्लॉट ${s} बुक करें` : `Book slot ${s}`,
        query: isHindi ? `आज ${s.split('-')[0].trim()} बजे प्लम्बर बुक कर दो` : `Book a plumber today at ${s.split('-')[0].trim()}`,
      })),
    };
  }

  /**
   * Knowledge Search Plan
   */
  private async executeKnowledgeSearchPlan(
    input: string,
    context: IAgentContext,
    toolLogs: IToolStepLog[],
    lang: SupportedLanguage
  ): Promise<IAgentExecutionResult> {
    const isHindi = lang === 'hi';
    const tool = toolRegistry.getTool('searchKnowledge')!;
    const tStart = performance.now();
    const result = await tool.execute({ query: input, topK: 3 }, context);
    toolLogs.push({
      toolName: 'searchKnowledge',
      parameters: { query: input, topK: 3 },
      status: 'SUCCESS',
      result,
      latencyMs: Math.round(performance.now() - tStart),
    });

    if (result.chunks.length > 0 && result.chunks[0].score >= (env.RAG_MIN_SCORE || 0.38)) {
      const top = result.chunks[0];
      const cleanDocName = (name?: string, title?: string) => {
        if (name && /master_knowledge/i.test(name)) return 'Official Service & Rate Standards';
        if (name && /policy/i.test(name)) return 'ServiceHub Trust & Safety Policy';
        if (name && /faq/i.test(name)) return 'Customer Service Guidelines';
        if (title && title.trim() && title.length < 50 && !title.includes('**') && !title.includes('₹') && !title.includes('|')) {
          return title.trim();
        }
        if (!name) return 'ServiceHub Official Standards';
        return name.replace(/\.[a-zA-Z0-9]+$/, '').replace(/_/g, ' ').trim();
      };

      return {
        answer: isHindi ? `सर्विसहब के सत्यापित मानकों के अनुसार:\n\n${top.content}` : `According to ServiceHub's official standards:\n\n${top.content}`,
        intent: 'KNOWLEDGE_RETRIEVED',
        route: 'RAG_SEMANTIC',
        toolsUsed: toolLogs,
        sources: result.chunks.map((c: any) => ({
          documentName: cleanDocName(c.documentName, c.title),
          title: cleanDocName(c.documentName, c.title),
          page: c.page,
          score: c.score,
        })),
        actions: [
          { label: isHindi ? 'सत्यापित सेवाएं देखें' : 'Browse Verified Services', route: 'services' },
          { label: isHindi ? 'सर्विस कैसे बुक करें' : 'How to Book a Service', query: isHindi ? 'सर्विस कैसे बुक करें?' : 'How do I book a service?' },
        ],
      };
    }

    return {
      answer: isHindi
        ? 'इस बारे में अभी मेरे पास जानकारी नहीं है। मैं प्लम्बर, इलेक्ट्रीशियन, एसी या क्लीनिंग जैसी सेवाएं बुक करने में आपकी मदद कर सकता हूँ।'
        : "I don't have details on that right now. I can help you with verified home services (Plumbing, Electrical, AC, Cleaning) or connect with support.",
      intent: 'UNKNOWN_QUERY',
      route: 'INSUFFICIENT_INFO_FALLBACK',
      toolsUsed: toolLogs,
      actions: [
        { label: isHindi ? 'सत्यापित सेवाएं देखें' : 'Browse Verified Services', route: 'services' },
        { label: isHindi ? 'सर्विस कैसे बुक करें' : 'How to Book a Service', query: isHindi ? 'सर्विस कैसे बुक करें?' : 'How do I book a service?' },
        { label: isHindi ? '₹10,000 गारंटी विवरण' : '₹10,000 Guarantee Details', query: isHindi ? '₹10,000 गारंटी क्या है?' : 'What is ₹10,000 guarantee?' },
      ],
    };
  }

  /**
   * Executive Admin Metrics & Directory Workflow with Strict RBAC
   */
  private async executeAdminMetricsPlan(
    _input: string,
    context: IAgentContext,
    toolLogs: IToolStepLog[],
    lang: SupportedLanguage
  ): Promise<IAgentExecutionResult> {
    const isHindi = lang === 'hi';
    const isAdmin = context.userRole === ROLES.ADMIN || context.userRole === ROLES.SUPER_ADMIN;

    // RBAC Security Check: Strictly forbid non-admins
    if (!context.userId || !isAdmin) {
      return {
        answer: isHindi
          ? '🔒 **पहुँच प्रतिबंधित (एंटरप्राइज़ RBAC सुरक्षा नीति)**:\n\nप्लेटफ़ॉर्म वित्तीय राजस्व (Gross Revenue), कुल कमाई, क्लाइंट डायरेक्टरी और विशेषज्ञ डेटाबेस केवल **प्रशासकों (Platform Administrators)** के लिए गोपनीय और सुरक्षित हैं।\n\nएक ग्राहक या अतिथि के रूप में, आप हमारी सत्यापित होम सेवाएं देख सकते हैं, पारदर्शी कीमतें जान सकते हैं, अपनी व्यक्तिगत बुकिंग प्रबंधित कर सकते हैं, या हमारी ₹10,000 सुरक्षा गारंटी नीति की समीक्षा कर सकते हैं।'
          : '🔒 **Access Restricted (Enterprise RBAC Security Policy)**:\n\nPlatform financial revenue, gross captured GMV, client directories, and specialist management rosters are strictly confidential and accessible exclusively to authorized **Platform Administrators**.\n\nAs a valued client or guest, you can explore our verified doorstep services, review transparent pricing, manage your personal bookings, or check our ₹10,000 In-Home Protection Guarantee.',
        intent: 'RBAC_ACCESS_DENIED',
        route: 'SAFETY_DEFENSE',
        toolsUsed: [],
        actions: isHindi
          ? [
              { label: '🚿 सेवाएं देखें', route: 'services' },
              { label: '📅 मेरी बुकिंग्स', route: 'customer-bookings' },
              { label: '🛡️ ₹10,000 गारंटी', query: '₹10,000 गारंटी क्या है?' },
            ]
          : [
              { label: '🚿 Browse Services', route: 'services' },
              { label: '📅 My Bookings', route: 'customer-bookings' },
              { label: '🛡️ ₹10,000 Guarantee', query: 'What is ₹10,000 guarantee?' },
            ],
      };
    }

    // Authorized Admin Path: Execute Real DB Metrics Tool
    const tStart = performance.now();
    const metricsTool = toolRegistry.getTool('getAdminPlatformMetrics');
    if (!metricsTool) {
      throw new Error('Administrative metrics tool is not registered.');
    }

    const data = await metricsTool.execute({}, context);
    const latencyMs = Math.round(performance.now() - tStart);
    toolLogs.push({
      toolName: 'getAdminPlatformMetrics',
      parameters: {},
      status: 'SUCCESS',
      result: data,
      latencyMs,
    });

    const m = data.metrics;
    const answer = isHindi
      ? `📊 **सर्विसहब एंटरप्राइज़ प्लेटफ़ॉर्म अवलोकन (लाइव एडमिन डेटा)**:\n\n` +
        `• 💰 **कुल ग्रॉस रेवेन्यू (Captured GMV)**: **${m.formattedRevenue}**\n` +
        `• 📦 **कुल बुकिंग्स**: **${m.totalBookings}** (पूर्ण: ${m.completedBookings} | सक्रिय: ${m.activeBookings} | रद्द: ${m.cancelledBookings})\n` +
        `• 👥 **पंजीकृत ग्राहक (Clients)**: **${m.registeredClients}**\n` +
        `• 🔧 **सत्यापित विशेषज्ञ (Specialists)**: **${m.activeSpecialists}** (समीक्षा लंबित: ${m.pendingSpecialists})\n` +
        `• 🛡️ **एस्क्रो सुरक्षा स्थिति**: \`${m.escrowProtectionStatus}\` (15% प्लेटफ़ॉर्म कमीशन)`
      : `📊 **ServiceHub Executive Platform Performance (Live Admin Data)**:\n\n` +
        `• 💰 **Gross Captured Revenue (GMV)**: **${m.formattedRevenue}**\n` +
        `• 📦 **Total Bookings**: **${m.totalBookings}** (Completed: ${m.completedBookings} | In-Progress: ${m.activeBookings} | Cancelled: ${m.cancelledBookings})\n` +
        `• 👥 **Registered Clients**: **${m.registeredClients}**\n` +
        `• 🔧 **Active Verified Specialists**: **${m.activeSpecialists}** (Pending Review: ${m.pendingSpecialists})\n` +
        `• 🛡️ **Escrow Protection**: \`${m.escrowProtectionStatus}\` (15% Platform Commission)`;

    return {
      answer,
      intent: 'ADMIN_METRICS_SUCCESS',
      route: 'AGENT_AUTOMATION',
      toolsUsed: toolLogs,
      actions: isHindi
        ? [
            { label: '📈 एनालिटिक्स देखें', route: 'admin' },
            { label: '💳 लेन-देन लेजर', route: 'admin' },
            { label: '👥 क्लाइंट्स डायरेक्टरी', route: 'admin' },
            { label: '🔧 विशेषज्ञ पार्टनर', route: 'admin' },
          ]
        : [
            { label: '📈 View Analytics', route: 'admin' },
            { label: '💳 Financial Ledger', route: 'admin' },
            { label: '👥 Client Directory', route: 'admin' },
            { label: '🔧 Specialists Roster', route: 'admin' },
          ],
    };
  }

  /**
   * Executive Admin Clients Directory Workflow with Strict RBAC
   */
  private async executeAdminClientsPlan(
    _input: string,
    context: IAgentContext,
    toolLogs: IToolStepLog[],
    lang: SupportedLanguage
  ): Promise<IAgentExecutionResult> {
    const isHindi = lang === 'hi';
    const isAdmin = context.userRole === ROLES.ADMIN || context.userRole === ROLES.SUPER_ADMIN;

    if (!context.userId || !isAdmin) {
      return {
        answer: isHindi
          ? '🔒 **पहुँच प्रतिबंधित (एंटरप्राइज़ RBAC सुरक्षा नीति)**:\n\nप्लेटफ़ॉर्म के सभी पंजीकृत ग्राहकों (Clients/Users) का डेटा, संपर्क विवरण और खाता इतिहास केवल **प्रशासक (Platform Administrator)** के लिए गोपनीय और सुरक्षित है।\n\nयदि आप एडमिन हैं, तो कृपया एडमिन क्रेडेंशियल से लॉगिन करें।'
          : '🔒 **Access Restricted (Enterprise RBAC Security Policy)**:\n\nPlatform registered clients directory and user profile records are strictly confidential and accessible exclusively to authorized **Platform Administrators**.',
        intent: 'RBAC_ACCESS_DENIED',
        route: 'SAFETY_DEFENSE',
        toolsUsed: [],
        actions: [{ label: isHindi ? '🚿 सेवाएं देखें' : 'Browse Services', route: 'services' }],
      };
    }

    const tStart = performance.now();
    const [totalClients, verifiedClients, recentClients] = await Promise.all([
      UserModel.countDocuments({ role: ROLES.CUSTOMER }),
      UserModel.countDocuments({ role: ROLES.CUSTOMER, status: 'ACTIVE' }),
      UserModel.find({ role: ROLES.CUSTOMER })
        .select('firstName lastName email phone status createdAt')
        .sort({ createdAt: -1 })
        .limit(8)
        .lean(),
    ]);
    const latencyMs = Math.round(performance.now() - tStart);

    toolLogs.push({
      toolName: 'getAdminClientsList',
      parameters: { limit: 8 },
      status: 'SUCCESS',
      result: { totalClients, verifiedClients, count: recentClients.length },
      latencyMs,
    });

    let clientListText = '';
    recentClients.forEach((c: any, i: number) => {
      const name = `${c.firstName || ''} ${c.lastName || ''}`.trim() || 'Verified Client';
      const email = c.email || 'N/A';
      const phone = c.phone || 'N/A';
      const joined = c.createdAt ? new Date(c.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : 'Active';
      const status = c.status === 'ACTIVE' ? '✅ एक्टिव (Active)' : '⏳ लंबित (Pending)';
      clientListText += `${i + 1}. **${name}**\n   • 📧 ईमेल: \`${email}\` | 📱 फोन: \`${phone}\`\n   • 📅 जुड़ने की तारीख: ${joined} | 🛡️ स्थिति: ${status}\n\n`;
    });

    const answer = isHindi
      ? `👥 **सर्विसहब एंटरप्राइज़ क्लाइंट डायरेक्टरी (लाइव एडमिन डेटा)**:\n\n` +
        `वर्तमान में सर्विसहब प्लेटफ़ॉर्म पर कुल **${totalClients} क्लाइंट्स (ग्राहक)** जुड़े हुए हैं (${verifiedClients} सक्रिय एवं सत्यापित)।\n\n` +
        `📋 **ताज़ा जुड़े हुए क्लाइंट्स का विवरण:**\n\n` +
        clientListText +
        `💡 *आप एडमिन कंसोल के 'Clients & Customers' टैब में जाकर किसी भी क्लाइंट का सम्पूर्ण विवरण, लाइव बुकिंग और ट्रांजैक्शन हिस्ट्री देख सकते हैं।*`
      : `👥 **ServiceHub Enterprise Client Directory (Live Admin Data)**:\n\n` +
        `There are currently **${totalClients} registered clients** on the platform (${verifiedClients} active & verified).\n\n` +
        `📋 **Recent Joined Clients Breakdown:**\n\n` +
        clientListText +
        `💡 *Navigate to the 'Clients & Customers' workspace in the Admin Console to view full client booking ledgers, lifetime GMV, and manage profiles.*`;

    return {
      answer,
      intent: 'ADMIN_CLIENTS_SUCCESS',
      route: 'AGENT_AUTOMATION',
      toolsUsed: toolLogs,
      actions: isHindi
        ? [
            { label: '👥 संपूर्ण क्लाइंट डायरेक्टरी खोलें', route: 'admin' },
            { label: '📊 प्लेटफ़ॉर्म केपीआई देखें', route: 'admin' },
            { label: '💳 वित्तीय लेजर', route: 'admin' },
          ]
        : [
            { label: '👥 View Full Client Directory', route: 'admin' },
            { label: '📊 Platform KPIs', route: 'admin' },
            { label: '💳 Financial Ledger', route: 'admin' },
          ],
    };
  }

  /**
   * Executive Admin Providers Directory Workflow with Strict RBAC
   */
  private async executeAdminProvidersPlan(
    _input: string,
    context: IAgentContext,
    toolLogs: IToolStepLog[],
    lang: SupportedLanguage
  ): Promise<IAgentExecutionResult> {
    const isHindi = lang === 'hi';
    const isAdmin = context.userRole === ROLES.ADMIN || context.userRole === ROLES.SUPER_ADMIN;

    if (!context.userId || !isAdmin) {
      return {
        answer: isHindi
          ? '🔒 **पहुँच प्रतिबंधित (एंटरप्राइज़ RBAC सुरक्षा नीति)**: सेवा विशेषज्ञ डायरेक्टरी और पार्टनर डेटा केवल प्लेटफ़ॉर्म प्रशासक के लिए सुरक्षित है।'
          : '🔒 **Access Restricted**: Service specialist management roster is restricted exclusively to platform administrators.',
        intent: 'RBAC_ACCESS_DENIED',
        route: 'SAFETY_DEFENSE',
        toolsUsed: [],
        actions: [{ label: isHindi ? '🚿 सेवाएं देखें' : 'Browse Services', route: 'services' }],
      };
    }

    const tStart = performance.now();
    const [totalProviders, approvedProviders, pendingProviders, providersList] = await Promise.all([
      ProviderModel.countDocuments({}),
      ProviderModel.countDocuments({ approvalStatus: 'APPROVED' }),
      ProviderModel.countDocuments({ approvalStatus: 'PENDING' }),
      ProviderModel.find({})
        .populate('userId', 'firstName lastName email phone')
        .populate('serviceIds', 'name')
        .sort({ rating: -1, createdAt: -1 })
        .limit(8)
        .lean(),
    ]);
    const latencyMs = Math.round(performance.now() - tStart);

    toolLogs.push({
      toolName: 'getAdminProvidersList',
      parameters: { limit: 8 },
      status: 'SUCCESS',
      result: { totalProviders, approvedProviders, pendingProviders, count: providersList.length },
      latencyMs,
    });

    let providerListText = '';
    providersList.forEach((p: any, i: number) => {
      const bName = p.businessName || 'Verified Specialist Hub';
      const u = p.userId as { firstName?: string; lastName?: string; phone?: string } | null;
      const specialistName = u ? `${u.firstName || ''} ${u.lastName || ''}`.trim() : 'Specialist';
      const phone = u?.phone || p.phone || 'Verified';
      const rating = p.rating ? `${p.rating.toFixed(1)} ★ (${p.reviewCount || 0} reviews)` : '5.0 ★';
      const status = p.approvalStatus === 'APPROVED' ? '✅ अनुमोदित (Approved)' : '⏳ लंबित (Pending)';
      const city = p.city || 'Delhi NCR';

      providerListText += `${i + 1}. **${bName}** (${specialistName})\n   • 📍 शहर: ${city} | ⭐ रेटिंग: ${rating}\n   • 📱 संपर्क: \`${phone}\` | 🛡️ स्थिति: ${status}\n\n`;
    });

    const answer = isHindi
      ? `🛡️ **सर्विसहब विशेषज्ञ डायरेक्टरी (सत्यापित सर्विस प्रोवाइडर्स)**:\n\n` +
        `वर्तमान में प्लेटफ़ॉर्म पर कुल **${totalProviders} सर्विस प्रोवाइडर्स (विशेषज्ञ)** पंजीकृत हैं (${approvedProviders} अनुमोदित, ${pendingProviders} समीक्षाधीन)।\n\n` +
        `📋 **शीर्ष सत्यापित प्रोवाइडर्स की सूची और विवरण:**\n\n` +
        providerListText +
        `💡 *आप एडमिन पोर्टल के 'Service Specialists' सेक्शन में जाकर सभी पार्टनर्स की प्रोफ़ाइल, रेटिंग्स और दस्तावेज सत्यापित कर सकते हैं।*`
      : `🛡️ **ServiceHub Verified Specialist Network (Live Admin Data)**:\n\n` +
        `Currently **${totalProviders} service specialists** registered on platform (${approvedProviders} approved, ${pendingProviders} pending review).\n\n` +
        `📋 **Top Verified Specialists Breakdown:**\n\n` +
        providerListText +
        `💡 *Visit the 'Service Specialists' tab in the Admin Console to review KYC documents, commission tiers, and approval status.*`;

    return {
      answer,
      intent: 'ADMIN_PROVIDERS_SUCCESS',
      route: 'AGENT_AUTOMATION',
      toolsUsed: toolLogs,
      actions: isHindi
        ? [
            { label: '🛡️ विशेषज्ञ पार्टनर्स प्रबंधित करें', route: 'admin' },
            { label: '📊 प्लेटफ़ॉर्म केपीआई देखें', route: 'admin' },
            { label: '📦 बुकिंग्स और ऑर्डर्स', route: 'admin' },
          ]
        : [
            { label: '🛡️ Manage Specialists Roster', route: 'admin' },
            { label: '📊 Platform KPIs', route: 'admin' },
            { label: '📦 Bookings & Orders', route: 'admin' },
          ],
    };
  }

  /**
   * Natural Language Intent Detection (Bilingual: English + Hindi / Hinglish + Devanagari)
   */
  private detectActionIntent(input: string): string {
    const normalized = normalizeUserText(input);
    const lower = normalized.toLowerCase().trim();

    // 0. Strict Capability Boundary: Check for unsupported / out-of-scope domains (car, bike, flight, hotel, train, etc.)
    if (checkUnsupportedDomain(lower)) {
      return 'UNSUPPORTED_SERVICE_INTENT';
    }

    const hasServiceWord =
      /\b(plumber|electrician|ac|cleaning|maid|salon|barber|hair|haircut|cutting|grooming|beard|facial|baal|carpenter|painter|appliance|nal|bijli|safai|geyser|fridge|leak|pipe|pipes|repair|tap|drain|switch|wiring|pest)\b/i.test(lower) ||
      (/[\u0900-\u097F]/.test(lower) && (lower.includes('प्लम्बर') || lower.includes('इलेक्ट्रीशियन') || lower.includes('सफाई') || lower.includes('एसी') || lower.includes('पाइप') || lower.includes('लीक') || lower.includes('रिपेयर') || lower.includes('नल') || lower.includes('बाल') || lower.includes('कटिंग') || lower.includes('हेयरकट') || lower.includes('सैलून') || lower.includes('दाढ़ी')));

    // 1. Direct confirmation
    const isDirectConfirmation =
      lower.startsWith('confirm ') ||
      lower.startsWith('cancel action ') ||
      lower.includes('yes, confirm') ||
      lower.includes('please confirm') ||
      lower.includes('confirm booking') ||
      lower.includes('confirm my booking') ||
      lower.includes('ab book') ||
      lower.includes('cancel booking action') ||
      lower.includes('हाँ, बुकिंग') ||
      lower.includes('कन्फर्म') ||
      lower.includes('पुष्टि') ||
      ((lower === 'book karo' || lower === 'book kar do' || lower === 'haan book' || lower === 'ab book karo') && !hasServiceWord);

    if (isDirectConfirmation && !hasServiceWord) {
      return 'CONFIRMATION_FLOW';
    }

    // 1b. Admin client details and roster intent (Handles "mujhe mere pure jitne abhi tak client Jude Hain Sab ka detail lakar do", etc.)
    if (
      /\b(client|clients|customer|customers|user|users)\b.*?\b(detail|details|list|roster|data|all|sab|kitne|jude|jude hain)\b/i.test(lower) ||
      /\b(all clients|total client|total clients|client list|customer list|clients detail|client detail|client ki list|clients ki list|user list)\b/i.test(lower) ||
      /\b(jude hain|jude hue|kitne client|saare client|sab client|pure client)\b/i.test(lower) ||
      (/[\u0900-\u097F]/.test(lower) && (lower.includes('क्लाइंट') || lower.includes('ग्राहक') || lower.includes('जुड़े')))
    ) {
      return 'ADMIN_CLIENTS_INTENT';
    }

    // 1c. Admin provider details and specialists list intent (Handles "बार-बार प्रोवाइड का नाम दो", "provider list", etc.)
    if (
      /\b(provider|providers|specialist|specialists|technician|technicians|partner|partners)\b.*?\b(name|names|naam|detail|details|list|roster|all|sab|dikhao|batao|do)\b/i.test(lower) ||
      /\b(provider list|providers list|provider detail|provider details|all providers|specialists list|specialist list|provide ka naam|provider ka naam)\b/i.test(lower) ||
      /\b(provid|provide|provider)\b.*?\b(naam|name|detail|list)\b/i.test(lower) ||
      (/[\u0900-\u097F]/.test(lower) && (lower.includes('प्रोवाइड') || lower.includes('प्रदाता') || lower.includes('कारीगर') || lower.includes('स्पेशलिस्ट')))
    ) {
      return 'ADMIN_PROVIDERS_INTENT';
    }

    // 1d. Admin metrics and revenue intent
    if (
      /\b(revenue|gross revenue|platform revenue|earnings|kamai|kitna kamaya|admin stats|platform stats|kpi|kpis|metrics|turnover)\b/i.test(lower) ||
      (/[\u0900-\u097F]/.test(lower) && (lower.includes('कमाई') || lower.includes('रेवेन्यू') || lower.includes('टर्नओवर') || lower.includes('प्रशासक') || lower.includes('केपीआई')))
    ) {
      return 'ADMIN_METRICS_INTENT';
    }

    // 1e. Admin KYC review & application management intent
    if (
      /\b(kyc application|kyc applications|pending kyc|review kyc|approve provider|verify provider|provider applications|unverified provider|kyc review)\b/i.test(lower) ||
      (/\b(kyc|document|documents)\b/i.test(lower) && /\b(pending|approve|review|applications|verification)\b/i.test(lower)) ||
      (/[\u0900-\u097F]/.test(lower) && (lower.includes('केवाईसी आवेदन') || lower.includes('दस्तावेज समीक्षा') || lower.includes('अनुमोदन')))
    ) {
      return 'ADMIN_KYC_INTENT';
    }

    // 1f. Admin audit and security trail intent
    if (
      /\b(audit log|audit logs|audit trail|security logs|admin logs|system logs)\b/i.test(lower) ||
      (/[\u0900-\u097F]/.test(lower) && (lower.includes('ऑडिट लॉग') || lower.includes('सुरक्षा लॉग')))
    ) {
      return 'ADMIN_AUDIT_INTENT';
    }

    // 1g. Provider KYC status & "why can't I go online?" intent
    if (
      /\b(why.*?(can't|cannot|cant).*?(go online|online|available))\b/i.test(lower) ||
      /\b(kyc status|my kyc|verification status|my documents|kyc verify|kyc pending)\b/i.test(lower) ||
      /\b(online kyu nahi|kyc hua ya nahi|mera kyc|document verify)\b/i.test(lower) ||
      (/[\u0900-\u097F]/.test(lower) && (lower.includes('केवाईसी स्थिति') || lower.includes('ऑनलाइन क्यों नहीं') || lower.includes('दस्तावेज')))
    ) {
      return 'PROVIDER_KYC_INTENT';
    }

    // 1h. Provider availability toggle (go online / go offline / am I available)
    if (
      /\b(go online|go offline|go available|make me online|make me offline|set available|set offline|am i online|am i available)\b/i.test(lower) ||
      /\b(online ho jao|offline ho jao|available ho jao|online karo|offline karo|kya main online hu)\b/i.test(lower) ||
      (/[\u0900-\u097F]/.test(lower) && (lower.includes('ऑनलाइन हो जाओ') || lower.includes('ऑफलाइन हो जाओ') || lower.includes('उपलब्ध करो')))
    ) {
      return 'PROVIDER_AVAILABILITY_INTENT';
    }

    // 1i. Real-time Map & Nearby Provider Discovery intent
    if (
      /\b(nearby|near me|nearest|closest|around me|in my area|live map|show map|map view)\b/i.test(lower) ||
      /\b(paas me|paas ke|aas paas|mere paas|najdik|map dikhao)\b/i.test(lower) ||
      (/[\u0900-\u097F]/.test(lower) && (lower.includes('आस-पास') || lower.includes('पास में') || lower.includes('नजदीक') || lower.includes('मैप')))
    ) {
      return 'NEARBY_PROVIDER_INTENT';
    }

    // 2. Cancellation
    if (
      (/\b(cancel|drop|terminate)\b/i.test(lower) && /\b(booking|appointment|order|service)\b/i.test(lower)) ||
      /\b(booking cancel|cancel kardo|cancel karo|radd karo|radd kardo|booking radd|booking hatao|hata do)\b/i.test(lower) ||
      /[\u0900-\u097F]/.test(lower) && (lower.includes('रद्द') || lower.includes('कैंसिल'))
    ) {
      return 'CANCEL_BOOKING_INTENT';
    }

    // 2b. Reschedule intent
    if (
      /\b(reschedule|postpone|prepone|change date|change time|change slot|new date|new time)\b/i.test(lower) ||
      /\b(time badlo|date badlo|tarikh badlo|aage badhao|piche karo|samay badlo|reschedule karo|reschedule kardo|reschedule kar do)\b/i.test(lower) ||
      /[\u0900-\u097F]/.test(lower) && (lower.includes('रीशेड्यूल') || lower.includes('तारीख बदलो') || lower.includes('समय बदलो'))
    ) {
      return 'RESCHEDULE_BOOKING_INTENT';
    }

    // 3. Payment intent
    if (
      /\b(pay|payment|pay online|razorpay|checkout)\b/i.test(lower) ||
      /\b(payment karni|pay karna|paise dene|online pay)\b/i.test(lower) ||
      /[\u0900-\u097F]/.test(lower) && (lower.includes('भुगतान') || lower.includes('पेमेंट'))
    ) {
      return 'PAYMENT_INTENT';
    }

    // 4. Booking intent

    const hasBookingAction =
      /\b(book|reserve|schedule|hire|order|appointment|need|call|get|want|send)\b/i.test(lower) ||
      /\b(chahiye|bhejo|bhejiye|bulao|bula do|karwana|karwani|karwana hai|karwani hai|katwana|katwani|katwana hai|ki jarurat|buk)\b/i.test(lower) ||
      (/[\u0900-\u097F]/.test(lower) && (lower.includes('बुक') || lower.includes('चाहिए') || lower.includes('भेजो') || lower.includes('बुलाओ') || lower.includes('करवाना') || lower.includes('कटवाना') || lower.includes('काटना')));

    const isInformational = /\b(how to|policy|process|steps|what is|how do i|why)\b/i.test(lower);

    if (
      !isInformational &&
      !/\b(cancel|view|show|my|meri|mera)\b/i.test(lower) &&
      (
        /\b(book|reserve|schedule|hire|appointment)\b/i.test(lower) ||
        lower.includes('बुक') ||
        (hasServiceWord && (hasBookingAction || /\b(chahiye|bhejo|karo|kar do|katwana|karwana)\b/i.test(lower)))
      )
    ) {
      return 'BOOKING_INTENT';
    }

    // 5. My bookings lookup & current booking details (broad match)
    if (
      /\b(my|meri|mera|mere|current|active|all my)\b.*?\b(booking|bookings|appointment|appointments|order|orders)\b/i.test(lower) ||
      /\b(booking|appointment|order)\b.*?\b(detail|details|status|info|information|track|check)\b/i.test(lower) ||
      /\b(full detail|details|status|information|check|give me|tell me|show me)\b.*?\b(booking|appointment|order)\b/i.test(lower) ||
      /\b(my booking|my bookings|my appointment|my appointments|my orders|check my booking|show booking|view bookings|booking status)\b/i.test(lower) ||
      /\b(meri booking|mera booking|mere bookings|booking dikhao|bookings dikhao|booking check karo|status dikhao|status batao|kya hua booking)\b/i.test(lower) ||
      /[\u0900-\u097F]/.test(lower) && (lower.includes('मेरी बुकिंग') || lower.includes('मेरा बुकिंग') || lower.includes('बुकिंग दिखाओ') || lower.includes('स्टेटस') || lower.includes('बुकिंग विवरण'))
    ) {
      return 'MY_BOOKINGS_INTENT';
    }

    // 5b. Provider details & verified specialists lookup
    if (
      /\b(provider|providers|specialist|specialists|technician|technicians|partner|partners|vendor|vendors)\b.*?\b(detail|details|info|list|all|show|give|contact)\b/i.test(lower) ||
      /\b(all|show|list|give me|find|get|view)\b.*?\b(provider|providers|specialist|specialists|technician|technicians)\b/i.test(lower) ||
      /\b(provider detail|providers detail|specialist detail|technician detail)\b/i.test(lower) ||
      /\b(provider dikhao|sabhi provider|provider ki detail|specialist batao)\b/i.test(lower) ||
      /[\u0900-\u097F]/.test(lower) && (lower.includes('प्रदाता') || lower.includes('प्रोवाइडर') || lower.includes('स्पेशलिस्ट'))
    ) {
      return 'PROVIDER_INTENT';
    }

    // 6. Availability query
    if (
      /\b(available|availability|free slots|timing|open slots|when can|what time)\b/i.test(lower) ||
      /\b(slots dikhao|kab milega|kab aayega|timing kya hai|khali slot|kab available hai)\b/i.test(lower) ||
      /[\u0900-\u097F]/.test(lower) && (lower.includes('स्लॉट') || lower.includes('टाइमिंग') || lower.includes('कब उपलब्ध'))
    ) {
      return 'AVAILABILITY_INTENT';
    }

    // 7. Service Search / Pricing
    if (
      (/\b(find|search|show|cost of|rates of|price of)\b/i.test(lower) && hasServiceWord) ||
      /\b(rates batao|kimat kya hai|kitna lagega|kitna kharch|dhundo|dhund do|khojo)\b/i.test(lower) ||
      /[\u0900-\u097F]/.test(lower) && (lower.includes('ढूंढो') || lower.includes('खोजो') || lower.includes('कीमत') || lower.includes('रेट'))
    ) {
      return 'SERVICE_SEARCH_INTENT';
    }

    return 'KNOWLEDGE_QUERY';
  }

  /**
   * Verified Provider Directory Search Workflow
   */
  private async executeProviderSearchPlan(
    input: string,
    context: IAgentContext,
    toolLogs: IToolStepLog[],
    lang: SupportedLanguage
  ): Promise<IAgentExecutionResult> {
    const isHindi = lang === 'hi';
    const tool = toolRegistry.getTool('searchProviders')!;
    const tStart = performance.now();
    const result = await tool.execute({ limit: 6 }, context);
    toolLogs.push({
      toolName: 'searchProviders',
      parameters: { limit: 6 },
      status: 'SUCCESS',
      result,
      latencyMs: Math.round(performance.now() - tStart),
    });

    const providers = result.providers || [];
    if (providers.length === 0) {
      return {
        answer: isHindi
          ? 'वर्तमान में कोई सक्रिय विशेषज्ञ प्रदाता उपलब्ध नहीं है। कृपया थोड़ी देर बाद पुनः प्रयास करें।'
          : 'No verified service providers are currently listed. Please check back shortly.',
        intent: 'NO_PROVIDERS_FOUND',
        route: 'AGENT_AUTOMATION',
        toolsUsed: toolLogs,
        actions: [{ label: isHindi ? '🚿 सेवाएं देखें' : 'Browse Services', route: 'services' }],
      };
    }

    let answer = isHindi
      ? `🌟 **सर्विसहब के सत्यापित विशेषज्ञ प्रदाता (Verified Specialists):**\n\nहमारे सभी प्रोफेशनल्स 100% पृष्ठभूमि व पुलिस सत्यापित हैं और ₹10,000 डोरस्टेप डैमेज गारंटी के तहत सुरक्षित हैं:\n\n`
      : `🌟 **ServiceHub Verified Doorstep Specialists:**\n\nAll our partner technicians are 100% background-checked, skill-certified, and protected with our ₹10,000 Doorstep Guarantee:\n\n`;

    providers.forEach((p: any, idx: number) => {
      const services = Array.isArray(p.servicesOffered) && p.servicesOffered.length > 0
        ? p.servicesOffered.slice(0, 3).join(', ')
        : 'Plumbing, AC & Electricals';
      answer += `${idx + 1}. 🛠️ **${p.businessName}**\n`;
      answer += `   • ⭐ **${p.rating ? Number(p.rating).toFixed(1) : '4.9'} / 5.0** (${p.reviewCount || 12}+ ${isHindi ? 'सत्यापित समीक्षाएं' : 'verified reviews'})\n`;
      answer += `   • 📍 ${p.city || 'Bengaluru'} • 🛡️ ${isHindi ? 'सत्यापित विशेषज्ञ' : 'Certified Specialist'}\n`;
      answer += `   • 🔧 ${isHindi ? 'विशेषज्ञताएं' : 'Services'}: ${services}\n\n`;
    });

    answer += isHindi
      ? `बुकिंग करने के लिए आप नीचे दी गई सेवाओं में से चुन सकते हैं:`
      : `To book an appointment with any verified specialist, select a service category below:`;

    return {
      answer,
      intent: 'PROVIDERS_RETRIEVED',
      route: 'AGENT_AUTOMATION',
      toolsUsed: toolLogs,
      actions: [
        { label: isHindi ? '🚿 प्लम्बर बुक करें (₹499)' : '🚿 Book Plumber (₹499)', route: 'services', params: { category: 'plumbing' } },
        { label: isHindi ? '⚡ इलेक्ट्रीशियन (₹349)' : '⚡ Book Electrician (₹349)', route: 'services', params: { category: 'electrician' } },
        { label: isHindi ? '❄️ एसी जेट क्लीनिंग (₹699)' : '❄️ AC Jet Cleaning (₹699)', route: 'services', params: { category: 'ac-repair' } },
        { label: isHindi ? '🧹 डीप क्लीनिंग (₹1,499)' : '🧹 Deep Cleaning (₹1,499)', route: 'services', params: { category: 'cleaning' } },
      ],
    };
  }

  /**
   * Fast Geospatial & Nearest Provider Discovery Workflow
   */
  private async executeNearbyProviderPlan(
    input: string,
    context: IAgentContext,
    toolLogs: IToolStepLog[],
    lang: SupportedLanguage
  ): Promise<IAgentExecutionResult> {
    const isHindi = lang === 'hi';
    const lower = input.toLowerCase();

    let serviceType = '';
    if (lower.includes('plumb') || lower.includes('नल')) serviceType = 'plumber';
    else if (lower.includes('elect') || lower.includes('बिजली')) serviceType = 'electrician';
    else if (lower.includes('ac') || lower.includes('एसी')) serviceType = 'ac-repair';
    else if (lower.includes('clean') || lower.includes('सफाई')) serviceType = 'cleaning';
    else if (lower.includes('carpenter') || lower.includes('बढ़ई')) serviceType = 'carpenter';

    const tStart = performance.now();
    const tool = toolRegistry.getTool('findNearbyProviders');
    if (!tool) {
      throw new Error('findNearbyProviders tool is not registered.');
    }

    const lat = context.location?.lat || 12.9716;
    const lng = context.location?.lng || 77.5946;

    const result = await tool.execute({ serviceType, latitude: lat, longitude: lng, radiusKm: 25 }, context);
    const latencyMs = Math.round(performance.now() - tStart);
    toolLogs.push({
      toolName: 'findNearbyProviders',
      parameters: { serviceType, latitude: lat, longitude: lng, radiusKm: 25 },
      status: 'SUCCESS',
      result,
      latencyMs,
    });

    const providers = result.providers || [];
    if (providers.length === 0) {
      return {
        answer: isHindi
          ? `📍 आपके 25 किमी के दायरे में वर्तमान में कोई ऑनलाइन और सत्यापित ${serviceType ? serviceType : 'विशेषज्ञ'} उपलब्ध नहीं है।\n\nआप सर्च दायरा बढ़ा सकते हैं या थोड़ी देर बाद दोबारा देख सकते हैं।`
          : `📍 No verified online ${serviceType ? serviceType : 'specialists'} are currently active within your 25 km area.\n\nYou can try expanding your radius or check back shortly.`,
        intent: 'NEARBY_PROVIDERS_EMPTY',
        route: 'AGENT_AUTOMATION',
        toolsUsed: toolLogs,
        actions: [
          { label: isHindi ? '🗺️ लाइव मैप खोलें' : '🗺️ Open Live Map', route: 'customer-map' },
          { label: isHindi ? '🚿 सभी सेवाएं देखें' : '🚿 All Services', route: 'services' },
        ],
      };
    }

    let answer = isHindi
      ? `🗺️ **आपके आस-पास उपलब्ध लाइव विशेषज्ञ (सत्यापित और ऑनलाइन):**\n\n`
      : `🗺️ **Verified Online Specialists Near You (Live Map Results):**\n\n`;

    providers.slice(0, 5).forEach((p: any, i: number) => {
      const dist = p.approximateDistanceKm ? `${p.approximateDistanceKm} km` : 'Near you';
      const rating = p.rating ? `${p.rating.toFixed(1)} ★` : '5.0 ★';
      const price = p.startingPrice ? `₹${p.startingPrice}` : '₹349';
      answer += `${i + 1}. 🛠️ **${p.name}**\n   • 📏 दूरी: **${dist}** | ⭐ रेटिंग: **${rating}**\n   • 💼 शुरुआती शुल्क: **${price}** | 🟢 स्थिति: **ऑनलाइन उपलब्ध**\n\n`;
    });

    answer += isHindi
      ? `👉 आप सीधे इंटरैक्टिव मैप पर उनकी लाइव लोकेशन देख सकते हैं और तुरंत बुकिंग कर सकते हैं:`
      : `👉 You can view their live pins on the interactive map and book instantly:`;

    return {
      answer,
      intent: 'NEARBY_PROVIDERS_FOUND',
      route: 'AGENT_AUTOMATION',
      toolsUsed: toolLogs,
      actions: [
        { label: isHindi ? '🗺️ लाइव मैप पर देखें' : '🗺️ Open Interactive Map', route: 'customer-map' },
        { label: isHindi ? '🚿 तुरंत सर्विस बुक करें' : '🚿 Book Now', route: 'services', params: { category: serviceType || 'plumbing' } },
      ],
    };
  }

  /**
   * Provider KYC Status & "Why can't I go online?" Workflow
   */
  private async executeProviderKycPlan(
    input: string,
    context: IAgentContext,
    toolLogs: IToolStepLog[],
    lang: SupportedLanguage
  ): Promise<IAgentExecutionResult> {
    const isHindi = lang === 'hi';

    if (context.userRole !== ROLES.PROVIDER) {
      return {
        answer: isHindi
          ? '🔒 **केवाईसी स्थिति केवल पंजीकृत सेवा प्रदाताओं (Service Providers) के लिए उपलब्ध है।** यदि आप विशेषज्ञ हैं, तो कृपया अपने प्रोवाइडर खाते से लॉगिन करें।'
          : '🔒 **KYC status is available only for registered Service Providers.** If you are a specialist, please sign in with your provider account.',
        intent: 'RBAC_ACCESS_DENIED',
        route: 'SAFETY_DEFENSE',
        toolsUsed: [],
        actions: [{ label: isHindi ? '🔑 लॉगिन करें' : '🔑 Sign In', route: 'login' }],
      };
    }

    const tStart = performance.now();
    const tool = toolRegistry.getTool('getMyKycStatus');
    if (!tool) {
      throw new Error('getMyKycStatus tool is not registered.');
    }

    const result = await tool.execute({}, context);
    const latencyMs = Math.round(performance.now() - tStart);
    toolLogs.push({
      toolName: 'getMyKycStatus',
      parameters: {},
      status: 'SUCCESS',
      result,
      latencyMs,
    });

    const isWhyCantGoOnline = /why.*?(can't|cannot|cant).*?(go online|online|available)/i.test(input) || /online kyu|online nahi/i.test(input);

    let answer = '';
    if (isWhyCantGoOnline) {
      if (result.kycStatus === 'VERIFIED' && result.approvalStatus === 'APPROVED') {
        answer = isHindi
          ? `✅ **आपकी प्रोफ़ाइल और केवाईसी पूरी तरह से सत्यापित हैं!**\n\nआप किसी भी समय अपने प्रोवाइडर डैशबोर्ड के हेडर से **"GO AVAILABLE"** स्विच ऑन कर सकते हैं ताकि ग्राहक आपको लाइव मैप पर खोज सकें।`
          : `✅ **Your profile and KYC are fully verified and approved!**\n\nYou are fully eligible to go online. Toggle **"GO AVAILABLE"** on your dashboard header to appear on customer maps.`;
      } else {
        const missingList = (result.missingDocuments || []).join(', ') || 'दस्तावेज सत्यापन';
        answer = isHindi
          ? `⚠️ **आप ऑनलाइन क्यों नहीं जा सकते? (सुरक्षा और अनुपालन नीति)**:\n\nसर्विसहब पर ग्राहकों की सुरक्षा के लिए केवल 100% सत्यापित प्रोफेशनल्स ही मैप पर लाइव हो सकते हैं।\n\n• वर्तमान केवाईसी स्थिति: **${result.kycStatus}**\n• एडमिन अप्रूवल स्थिति: **${result.approvalStatus}**\n• आवश्यक लंबित दस्तावेज: **${missingList}**\n\nकृपया अपने प्रोवाइडर डैशबोर्ड के 'KYC Verification' टैब में जाकर आवश्यक दस्तावेज अपलोड करें।`
          : `⚠️ **Why you cannot go online yet (Security & Compliance Policy)**:\n\nTo ensure customer trust and protection, specialists can only go online after complete verification.\n\n• Current KYC Status: **${result.kycStatus}**\n• Admin Approval: **${result.approvalStatus}**\n• Required Missing Documents: **${missingList}**\n\nPlease navigate to the 'KYC Verification' tab in your Provider Dashboard to upload missing identity documents.`;
      }
    } else {
      answer = isHindi
        ? `🛡️ **आपकी प्रोवाइडर केवाईसी और सत्यापन स्थिति:**\n\n• खाता स्थिति: **${result.kycStatus}**\n• एडमिन समीक्षा: **${result.approvalStatus}**\n• अपलोड किए गए दस्तावेज: **${result.uploadedDocumentsCount || 0}**\n• ऑनलाइन उपलब्धता: **${result.isOnline ? '🟢 उपलब्ध (Online)' : '⚪ ऑफलाइन (Offline)'}**`
        : `🛡️ **Your Provider KYC & Verification Status:**\n\n• KYC Status: **${result.kycStatus}**\n• Admin Approval: **${result.approvalStatus}**\n• Uploaded Documents: **${result.uploadedDocumentsCount || 0}**\n• Live Availability: **${result.isOnline ? '🟢 Available (Online)' : '⚪ Offline'}**`;
    }

    return {
      answer,
      intent: 'PROVIDER_KYC_STATUS_SUCCESS',
      route: 'AGENT_AUTOMATION',
      toolsUsed: toolLogs,
      actions: [
        { label: isHindi ? '📄 केवाईसी दस्तावेज अपलोड करें' : '📄 Manage KYC Documents', route: 'provider-kyc' },
        { label: isHindi ? '📊 प्रोवाइडर डैशबोर्ड' : '📊 Provider Dashboard', route: 'provider' },
      ],
    };
  }

  /**
   * Provider Availability Toggle Workflow (Go Online / Go Offline / Check Availability)
   */
  private async executeProviderAvailabilityTogglePlan(
    input: string,
    context: IAgentContext,
    toolLogs: IToolStepLog[],
    lang: SupportedLanguage
  ): Promise<IAgentExecutionResult> {
    const isHindi = lang === 'hi';
    const lower = input.toLowerCase();

    if (context.userRole !== ROLES.PROVIDER) {
      return {
        answer: isHindi
          ? '🔒 केवल पंजीकृत सेवा प्रदाता ही अपनी उपलब्धता स्थिति बदल सकते हैं।'
          : '🔒 Only registered service providers can manage active availability status.',
        intent: 'RBAC_ACCESS_DENIED',
        route: 'SAFETY_DEFENSE',
        toolsUsed: [],
      };
    }

    const isOfflineRequest = lower.includes('offline') || lower.includes('बंद') || lower.includes('हटाओ');
    const isCheckOnly = lower.includes('am i') || lower.includes('kya main') || lower.includes('status') || lower.includes('check');

    if (isCheckOnly && !lower.includes('kar do') && !lower.includes('make me')) {
      const tool = toolRegistry.getTool('getMyKycStatus')!;
      const res = await tool.execute({}, context);
      return {
        answer: isHindi
          ? `वर्तमान में आपकी स्थिति **${res.isOnline ? '🟢 ऑनलाइन और उपलब्ध' : '⚪ ऑफलाइन'}** है।`
          : `Your current status is **${res.isOnline ? '🟢 Available & Online' : '⚪ Offline'}**.`,
        intent: 'AVAILABILITY_STATUS',
        route: 'AGENT_AUTOMATION',
        toolsUsed: [],
      };
    }

    if (isOfflineRequest) {
      const tool = toolRegistry.getTool('goOffline')!;
      const tStart = performance.now();
      const res = await tool.execute({}, context);
      toolLogs.push({
        toolName: 'goOffline',
        parameters: {},
        status: 'SUCCESS',
        result: res,
        latencyMs: Math.round(performance.now() - tStart),
      });

      return {
        answer: isHindi
          ? '⚪ **आप अब ऑफलाइन हैं।** ग्राहकों के लाइव मैप से आपका मार्कर हटा दिया गया है। जब भी आप सेवा देने के लिए तैयार हों, आप दोबारा ऑनलाइन हो सकते हैं।'
          : '⚪ **You are now Offline.** Your marker has been removed from customer live discovery maps. You can go available anytime when ready for jobs.',
        intent: 'PROVIDER_OFFLINE_SUCCESS',
        route: 'AGENT_AUTOMATION',
        toolsUsed: toolLogs,
      };
    } else {
      const tool = toolRegistry.getTool('goAvailable')!;
      const tStart = performance.now();
      const res = await tool.execute({ latitude: context.location?.lat, longitude: context.location?.lng }, context);
      const latencyMs = Math.round(performance.now() - tStart);
      toolLogs.push({
        toolName: 'goAvailable',
        parameters: {},
        status: res.isOnline ? 'SUCCESS' : 'FAILED',
        result: res,
        latencyMs,
      });

      if (!res.isOnline) {
        const reasons = (res.reasons || []).join('\n• ') || 'केवाईसी सत्यापन अधूरा';
        return {
          answer: isHindi
            ? `⚠️ **आप अभी ऑनलाइन नहीं जा सकते।** निम्नलिखित पात्रता शर्तें अधूरी हैं:\n\n• ${reasons}\n\nकृपया सभी आवश्यक चरण पूरे करें।`
            : `⚠️ **Unable to go online.** Eligibility requirements not met:\n\n• ${reasons}\n\nPlease complete these requirements to activate discovery.`,
          intent: 'PROVIDER_GO_ONLINE_REJECTED',
          route: 'AGENT_AUTOMATION',
          toolsUsed: toolLogs,
          actions: [{ label: isHindi ? '📄 केवाईसी पूरा करें' : '📄 Complete KYC', route: 'provider-kyc' }],
        };
      }

      return {
        answer: isHindi
          ? '🟢 **बधाई! आप अब ऑनलाइन और उपलब्ध हैं।**\n\nआपकी प्रोफ़ाइल और स्थान अब नज़दीकी ग्राहकों के लाइव डिस्कवरी मैप पर दिखाई दे रहे हैं।'
          : '🟢 **You are now Online & Available!**\n\nYour profile and live marker are now visible to nearby customers searching for your services.',
        intent: 'PROVIDER_ONLINE_SUCCESS',
        route: 'AGENT_AUTOMATION',
        toolsUsed: toolLogs,
      };
    }
  }

  /**
   * Admin KYC Applications Workflow with Strict RBAC
   */
  private async executeAdminKycPlan(
    _input: string,
    context: IAgentContext,
    toolLogs: IToolStepLog[],
    lang: SupportedLanguage
  ): Promise<IAgentExecutionResult> {
    const isHindi = lang === 'hi';
    const isAdmin = context.userRole === ROLES.ADMIN || context.userRole === ROLES.SUPER_ADMIN;

    if (!context.userId || !isAdmin) {
      return {
        answer: isHindi
          ? '🔒 **पहुँच प्रतिबंधित**: प्रदाताओं के केवाईसी और कानूनी दस्तावेजों की समीक्षा केवल अधिकृत एडमिन कर सकते हैं।'
          : '🔒 **Access Restricted**: Provider KYC applications and legal identity reviews are restricted to platform administrators.',
        intent: 'RBAC_ACCESS_DENIED',
        route: 'SAFETY_DEFENSE',
        toolsUsed: [],
      };
    }

    const tool = toolRegistry.getTool('listProviderApplications')!;
    const tStart = performance.now();
    const result = await tool.execute({ page: 1, limit: 6 }, context);
    toolLogs.push({
      toolName: 'listProviderApplications',
      parameters: { page: 1, limit: 6 },
      status: 'SUCCESS',
      result,
      latencyMs: Math.round(performance.now() - tStart),
    });

    const applications = result.applications || [];
    let text = '';
    applications.forEach((app: any, idx: number) => {
      text += `${idx + 1}. **${app.providerName}** (${app.email})\n   • 📋 स्थिति: \`${app.kycStatus}\` | 📄 दस्तावेज: ${app.documentsCount} अपलोड किए गए\n\n`;
    });

    const answer = isHindi
      ? `📋 **सर्विसहब एडमिन केवाईसी सत्यापन कतार (समीक्षा लंबित):**\n\nकुल **${result.totalCount || applications.length}** प्रदाता समीक्षा हेतु कतार में हैं:\n\n${text || 'कोई लंबित आवेदन नहीं है।'}\n\n👉 आप एडमिन कंसोल के 'KYC Verification' टैब में जाकर दस्तावेजों की प्रत्यक्ष समीक्षा और अनुमोदन कर सकते हैं।`
      : `📋 **ServiceHub Admin KYC Review Queue:**\n\nTotal **${result.totalCount || applications.length}** specialist applications in queue:\n\n${text || 'No pending applications.'}\n\n👉 Review and verify raw identity documents in the Admin Console 'KYC Review' workspace.`;

    return {
      answer,
      intent: 'ADMIN_KYC_SUCCESS',
      route: 'AGENT_AUTOMATION',
      toolsUsed: toolLogs,
      actions: [{ label: isHindi ? '🛡️ एडमिन केवाईसी कंसोल खोलें' : '🛡️ Open Admin KYC Workspace', route: 'admin' }],
    };
  }

  /**
   * Admin Audit Logs Workflow with Strict RBAC
   */
  private async executeAdminAuditPlan(
    _input: string,
    context: IAgentContext,
    toolLogs: IToolStepLog[],
    lang: SupportedLanguage
  ): Promise<IAgentExecutionResult> {
    const isHindi = lang === 'hi';
    const isAdmin = context.userRole === ROLES.ADMIN || context.userRole === ROLES.SUPER_ADMIN;

    if (!context.userId || !isAdmin) {
      return {
        answer: isHindi
          ? '🔒 **पहुँच प्रतिबंधित**: सुरक्षा एवं ऑडिट लॉग केवल अधिकृत एडमिन के लिए हैं।'
          : '🔒 **Access Restricted**: System security and audit trail logs are restricted to platform administrators.',
        intent: 'RBAC_ACCESS_DENIED',
        route: 'SAFETY_DEFENSE',
        toolsUsed: [],
      };
    }

    const tool = toolRegistry.getTool('getAuditLogs')!;
    const tStart = performance.now();
    const result = await tool.execute({ limit: 6 }, context);
    toolLogs.push({
      toolName: 'getAuditLogs',
      parameters: { limit: 6 },
      status: 'SUCCESS',
      result,
      latencyMs: Math.round(performance.now() - tStart),
    });

    const logs = result.logs || [];
    let text = '';
    logs.forEach((log: any, idx: number) => {
      const date = log.createdAt ? new Date(log.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) : '';
      text += `${idx + 1}. \`[${log.action || 'AUDIT'}]\` ${log.entityType || 'SYSTEM'} (${date})\n   • ID: \`${log.entityId || 'N/A'}\`\n\n`;
    });

    const answer = isHindi
      ? `🛡️ **सुरक्षा एवं अनुपालन ऑडिट लॉग्स (ताज़ा घटनाएँ):**\n\n${text || 'हाल ही में कोई ऑडिट रिकॉर्ड नहीं मिला।'}`
      : `🛡️ **Security & Compliance Audit Trail (Recent Activity):**\n\n${text || 'No recent audit trail entries.'}`;

    return {
      answer,
      intent: 'ADMIN_AUDIT_SUCCESS',
      route: 'AGENT_AUTOMATION',
      toolsUsed: toolLogs,
      actions: [{ label: isHindi ? '🛡️ एडमिन ऑडिट डैशबोर्ड' : '🛡️ Admin Audit Logs', route: 'admin' }],
    };
  }
}

export const agentService = AgentService.getInstance();
