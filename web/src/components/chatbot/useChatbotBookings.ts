import { useState } from 'react';
import { apiRequest } from '../../services/apiClient.js';
import { 
  formatHumanFriendlyDate, 
  formatHumanFriendlyTimeSlot, 
  formatFriendlySchedule 
} from '../../utils/dateFormatter.js';
import { ChatMessage, PaymentCardData, getWelcomeMessage } from './chatbotTypes';

export interface UseChatbotBookingsProps {
  language: string;
  sessionId: string;
  user: any;
  isVoiceMuted: boolean;
  speakMessage: (id: string, text: string) => void;
  stopSpeaking: () => void;
  setMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
  setIsTyping: (typing: boolean) => void;
  setTypingStatusText: (text: string) => void;
  setInputValue: (val: string) => void;
  inputRef: React.RefObject<HTMLInputElement | null>;
}

export function useChatbotBookings({
  language,
  sessionId,
  user,
  isVoiceMuted,
  speakMessage,
  stopSpeaking,
  setMessages,
  setIsTyping,
  setTypingStatusText,
  setInputValue,
  inputRef,
}: UseChatbotBookingsProps) {
  // Active Interactive Payment Modal
  const [activePaymentModalData, setActivePaymentModalData] = useState<any | null>(null);

  // Structured In-Chat Booking Confirmation Handler
  const handleConfirmBooking = async (payload: {
    actionId?: string;
    serviceId: string;
    date: string;
    slot: string;
    addressId?: string;
  }) => {
    const isHi = language === 'hi';
    const friendlyDate = formatHumanFriendlyDate(payload.date, isHi ? 'hi' : 'en');
    const friendlySlot = formatHumanFriendlyTimeSlot(payload.slot, isHi ? 'hi' : 'en');
    const userConfirmText = isHi
      ? `हाँ, कृपया ${friendlyDate} (${friendlySlot}) पर बुकिंग कन्फर्म करें`
      : `Yes, please confirm booking on ${friendlyDate} at ${friendlySlot}`;

    const newMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: userConfirmText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, newMsg]);
    setIsTyping(true);
    setTypingStatusText(isHi ? 'Booking तैयार कर रहा हूं...' : 'Confirming your booking...');

    try {
      const apiRes = await apiRequest('/chat', {
        method: 'POST',
        body: JSON.stringify({
          message: userConfirmText,
          sessionId,
          confirmedActionId: payload.actionId,
          confirmationChoice: 'CONFIRMED',
          serviceId: payload.serviceId,
          scheduledDate: payload.date,
          scheduledTimeSlot: payload.slot,
          addressId: payload.addressId,
          userId: user?.id,
          userRole: user?.role,
          userEmail: user?.email,
        }),
      });

      if (apiRes && apiRes.success && apiRes.data) {
        const d = apiRes.data;
        const botMsg: ChatMessage = {
          id: `b-${Date.now()}`,
          sender: 'bot',
          text: d.answer,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          actions: d.actions,
          sources: d.sources,
          route: d.route,
          latencyMs: d.latencyMs,
          confirmationCard: d.confirmationCard,
          bookingCard: d.bookingCard,
          paymentCard: d.paymentCard,
          serviceCard: d.serviceCard,
          authPromptCard: d.authPromptCard,
          bookingWorkflowCard: d.bookingWorkflowCard,
        };
        setMessages((prev) => [...prev, botMsg]);
        if (!isVoiceMuted) {
          speakMessage(botMsg.id, botMsg.text);
        }
      } else {
        const errText = apiRes?.error?.message || (isHi ? 'बुकिंग अभी पूरी नहीं हो सकी। कृपया दूसरा स्लॉट चुनें या फिर से प्रयास करें।' : 'Booking could not be completed. Please select another slot or try again.');
        const errBotMsg: ChatMessage = {
          id: `b-${Date.now()}`,
          sender: 'bot',
          text: `⚠️ **${errText}**`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          actions: [
            { label: isHi ? '🚿 फिर से प्रयास करें' : '🚿 Try Again', query: isHi ? 'कल के लिए बुक कर दो' : 'Book for tomorrow' },
            { label: isHi ? '📅 पूरा बुकिंग पेज खोलें' : '📅 Open Full Booking Page', route: 'booking-flow', params: { serviceId: payload.serviceId, scheduledDate: payload.date, scheduledTimeSlot: payload.slot } },
          ],
        };
        setMessages((prev) => [...prev, errBotMsg]);
      }
    } catch (err: any) {
      console.warn('[ChatbotWidget] handleConfirmBooking notice:', err);
      const errBotMsg: ChatMessage = {
        id: `b-${Date.now()}`,
        sender: 'bot',
        text: isHi
          ? '⚠️ बुकिंग अभी पूरी नहीं हो सकी। कृपया दूसरा स्लॉट चुनें या पूरा बुकिंग पेज खोलें।'
          : '⚠️ The booking could not be completed right now. Please select another slot or open the full booking page.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        actions: [
          { label: isHi ? '📅 पूरा बुकिंग पेज खोलें' : '📅 Open Full Booking Page', route: 'booking-flow', params: { serviceId: payload.serviceId, scheduledDate: payload.date, scheduledTimeSlot: payload.slot } },
        ],
      };
      setMessages((prev) => [...prev, errBotMsg]);
    } finally {
      setIsTyping(false);
      setTypingStatusText('');
    }
  };

  // Structured Confirmation Action Handler
  const handleConfirmAction = async (actionId: string, choice: 'CONFIRMED' | 'CANCELLED') => {
    const userConfirmText = choice === 'CONFIRMED' ? 'Yes, please confirm my booking' : 'Cancel this request';
    const newMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: userConfirmText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, newMsg]);
    setIsTyping(true);
    const isHiConfirm = language === 'hi';
    setTypingStatusText(choice === 'CONFIRMED' ? (isHiConfirm ? 'Booking तैयार कर रहा हूं...' : 'Preparing your booking...') : (isHiConfirm ? 'अनुरोध रद्द कर रहा हूं...' : 'Cancelling request...'));

    try {
      const apiRes = await apiRequest('/chat', {
        method: 'POST',
        body: JSON.stringify({
          message: userConfirmText,
          sessionId,
          confirmedActionId: actionId,
          confirmationChoice: choice,
        }),
      });

      if (apiRes && apiRes.success && apiRes.data) {
        const d = apiRes.data;
        const botMsg: ChatMessage = {
          id: `b-${Date.now()}`,
          sender: 'bot',
          text: d.answer,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          actions: d.actions,
          sources: d.sources,
          route: d.route,
          latencyMs: d.latencyMs,
          confirmationCard: d.confirmationCard,
          bookingCard: d.bookingCard,
          paymentCard: d.paymentCard,
          serviceCard: d.serviceCard,
          authPromptCard: d.authPromptCard,
          bookingWorkflowCard: d.bookingWorkflowCard,
        };
        setMessages((prev) => [...prev, botMsg]);
        if (!isVoiceMuted) {
          speakMessage(botMsg.id, botMsg.text);
        }
      } else {
        const errorText = apiRes?.error?.message || (isHiConfirm ? 'अनुरोध पूरा नहीं हो सका। कृपया पुनः प्रयास करें।' : 'The request could not be completed. Please try again.');
        const errBotMsg: ChatMessage = {
          id: `b-err-${Date.now()}`,
          sender: 'bot',
          text: `⚠️ **${errorText}**`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        setMessages((prev) => [...prev, errBotMsg]);
      }
    } catch (err: any) {
      console.warn('[ChatbotWidget] Confirmation error:', err);
      const errBotMsg: ChatMessage = {
        id: `b-err-${Date.now()}`,
        sender: 'bot',
        text: isHiConfirm ? '⚠️ अनुरोध पूरा नहीं हो सका। कृपया पुनः प्रयास करें।' : '⚠️ The request could not be completed. Please try again.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, errBotMsg]);
    } finally {
      setIsTyping(false);
      setTypingStatusText('');
    }
  };

  // Structured Payment Action Handler
  const handleOpenPaymentModal = (card: PaymentCardData) => {
    setActivePaymentModalData({
      _id: card.bookingId,
      bookingNumber: card.bookingNumber,
      price: card.amount,
      serviceId: { name: `Doorstep Booking #${card.bookingNumber}`, basePrice: card.amount },
    });
  };

  const handlePaymentSuccess = (bookingId: string, paymentMethod: string, transactionId: string) => {
    setActivePaymentModalData(null);
    const successMsg: ChatMessage = {
      id: `b-pay-${Date.now()}`,
      sender: 'bot',
      text: `🎉 **Escrow Payment Confirmed!**\n\n• **Transaction ID**: \`${transactionId}\`\n• **Payment Method**: ${paymentMethod}\n• **Status**: \`HELD IN ESCROW\` (Protected under ServiceHub ₹10,000 Guarantee)\n\nThe verified specialist will only receive disbursement once you provide your 4-digit Doorstep Completion OTP upon job completion.`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      route: 'PAYMENT_ESCROW_SUCCESS',
      actions: [
        { label: '📅 View in My Bookings', route: 'customer-bookings' },
        { label: '📞 Contact Support Helpline', actionType: 'external' },
      ],
    };
    setMessages((prev) => [...prev, successMsg]);
    if (!isVoiceMuted) {
      speakMessage(successMsg.id, successMsg.text);
    }
  };

  const handleResetChat = () => {
    stopSpeaking();
    setMessages([getWelcomeMessage(language)]);
    setInputValue('');
    setTimeout(() => inputRef.current?.focus(), 50);
  };

  return {
    activePaymentModalData,
    setActivePaymentModalData,
    handleConfirmBooking,
    handleConfirmAction,
    handleOpenPaymentModal,
    handlePaymentSuccess,
    handleResetChat,
  };
}
