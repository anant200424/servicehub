import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Modal,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Shadows } from '../theme/colors';
import { findBestResponse, MatchResult } from '../services/chatbotNlp';
import { ActionButton } from '../services/chatbotKnowledge';
import { mobileApiRequest } from '../services/apiClient';
import { MobileRazorpayModal } from './MobileRazorpayModal';

export interface ChatMessage {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  timestamp: string;
  actions?: ActionButton[];
  sources?: Array<{
    documentName: string;
    title?: string;
  }>;
  latencyMs?: {
    totalMs?: number;
  };
  bookingCard?: {
    bookingNumber: string;
    serviceName: string;
    providerName?: string;
    scheduledDate: string;
    scheduledTimeSlot: string;
    totalAmount: number;
    completionOtp: string;
    status: string;
  };
  paymentCard?: {
    orderId: string;
    amount: number;
    bookingNumber: string;
    bookingId: string;
  };
}

interface MobileChatbotModalProps {
  isVisible: boolean;
  onClose: () => void;
  onSelectCategory?: (categorySlug: string) => void;
  onStartBooking?: (serviceName: string, categorySlug?: string) => void;
  user?: any;
}

const HINDI_ENGLISH_SUGGESTIONS = [
  'Book Plumber',
  'Electrician',
  'AC Cleaning',
  'Deep Cleaning',
  'Service कैसे Book करें?',
  'मेरी Booking कहां है?',
  'Payment कैसे करें?',
  '₹10,000 Guarantee क्या है?',
  'Check Rates',
];

export const MobileChatbotModal: React.FC<MobileChatbotModalProps> = ({
  isVisible,
  onClose,
  onSelectCategory,
  onStartBooking,
  user,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'bot',
      text: 'Hello! I am **Nova**, your ServiceHub Enterprise AI Assistant.\n\nI can help you explore 50+ doorstep services, check transparent rates, manage active bookings, or book a specialist instantly in English or Hindi!',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      sources: [{ documentName: 'ServiceHub Enterprise Master Knowledge', title: 'Official Service & Rate Standards' }],
      actions: [
        { label: 'Book Plumber', route: 'services', params: { category: 'plumbing' } },
        { label: 'Electrician', route: 'services', params: { category: 'electrician' } },
        { label: 'AC Repair', route: 'services', params: { category: 'ac-repair' } },
        { label: 'Deep Cleaning', route: 'services', params: { category: 'cleaning' } },
      ],
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [sessionId] = useState(() => `mob_sess_${Math.random().toString(36).substring(2, 9)}_${Date.now()}`);
  const scrollViewRef = useRef<ScrollView>(null);

  // In-Chat Razorpay Payment State
  const [activePaymentCard, setActivePaymentCard] = useState<any>(null);

  useEffect(() => {
    if (isVisible) {
      setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }, 200);
    }
  }, [isVisible, messages]);

  const handleSend = async (textToSend?: string) => {
    const query = (textToSend || inputText).trim();
    if (!query) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInputText('');
    setIsTyping(true);

    try {
      // 1. First attempt to call the backend RAG Chatbot API
      const apiRes = await mobileApiRequest('/chat', {
        method: 'POST',
        body: JSON.stringify({
          message: query,
          sessionId,
          userId: user?.id || user?._id,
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
          latencyMs: d.latencyMs,
          bookingCard: d.bookingCard,
          paymentCard: d.paymentCard,
        };
        setMessages((prev) => [...prev, botMsg]);
        return;
      }
    } catch {
      // Fallback to local NLP
    } finally {
      setIsTyping(false);
    }

    // 2. Local Fallback NLP Engine (Zero Latency & 100% Reliable Offline)
    const result: MatchResult = findBestResponse(query);
    let botReply = '';
    let actions: ActionButton[] | undefined = undefined;

    if (result.isAbuseQuery) {
      botReply = 'Please keep conversations respectful and courteous. How can I assist you with home services today?';
    } else if (result.isGreeting) {
      if (result.isWellBeingQuery) {
        botReply = result.language === 'hi' || result.language === 'hinglish'
          ? 'Main bilkul badiya hoon! Aap batayein, aaj ghar ki kaunsi service me madad chahiye?'
          : 'I am doing great! How can I assist you with your home services today?';
      } else if (result.isStatusQuery) {
        botReply = result.language === 'hi' || result.language === 'hinglish'
          ? 'Main aapke queries ka turant jawab dene ke liye active hoon. Aap koi bhi service ke baare me pooch sakte hain!'
          : 'I am here assisting users with bookings and service inquiries. What can I do for you?';
      } else {
        botReply = result.language === 'hi' || result.language === 'hinglish'
          ? 'Namaste! ServiceHub me aapka swagat hai. Main aapki kya sahayata kar sakta hoon?'
          : 'Hello! Welcome to ServiceHub. Which service are you looking for today?';
      }
    } else if (result.isCreatorQuery) {
      botReply = 'I was built by the ServiceHub Engineering Team to deliver seamless doorstep service booking.';
    } else if (result.match) {
      const item = result.match;
      botReply = result.language === 'hi' && item.answerHi
        ? item.answerHi
        : result.language === 'hinglish' && item.answerHinglish
        ? item.answerHinglish
        : item.answer;
      actions = item.actions;
    } else if (result.isGibberish) {
      botReply = 'I did not quite understand that. Please choose from our popular services below or ask about AC, plumbing, cleaning, or pricing.';
      actions = [
        { label: 'Book Plumber', route: 'services', params: { category: 'plumbing' } },
        { label: 'Electrician', route: 'services', params: { category: 'electrician' } },
        { label: 'AC Service', route: 'services', params: { category: 'ac-repair' } },
      ];
    } else {
      botReply = `I found verified services matching "${query}". You can book licensed specialists for plumbing, electrical, AC repair, cleaning, and salon with our ₹10,000 protection guarantee!`;
      actions = [
        { label: 'Explore Services', route: 'services' },
        { label: 'Pricing & Rates', query: 'What are the charges?' },
      ];
    }

    const fallbackBotMsg: ChatMessage = {
      id: `b-local-${Date.now()}`,
      sender: 'bot',
      text: botReply,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      sources: [{ documentName: 'ServiceHub Knowledge Base', title: 'Verified Service Directory' }],
      actions,
    };

    setMessages((prev) => [...prev, fallbackBotMsg]);
  };

  const handleActionPress = (action: ActionButton) => {
    if (action.query) {
      handleSend(action.query);
      return;
    }
    const isBookingIntent =
      (action.label && /book/i.test(action.label)) ||
      action.route === 'book' ||
      action.actionType === 'navigate';

    if (isBookingIntent && onStartBooking) {
      onStartBooking(action.label, action.params?.category);
      onClose();
      return;
    }
    if (action.params?.category && onSelectCategory) {
      onSelectCategory(action.params.category);
      onClose();
      return;
    }
    if (action.label && onStartBooking) {
      onStartBooking(action.label, action.params?.category);
      onClose();
    }
  };

  return (
    <Modal visible={isVisible} animationType="slide" transparent={false} onRequestClose={onClose}>
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <KeyboardAvoidingView
          style={styles.container}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          {/* Enterprise Chatbot Header */}
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <View style={styles.avatarCircle}>
                <Ionicons name="sparkles" size={20} color={Colors.primary} />
                <View style={styles.avatarOnlineBadge} />
              </View>
              <View>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Text style={styles.headerTitle}>Nova AI Assistant</Text>
                  <View style={styles.verifiedBadge}>
                    <Ionicons name="shield-checkmark" size={12} color="#10B981" />
                    <Text style={styles.verifiedBadgeText}>Official</Text>
                  </View>
                </View>
                <Text style={styles.headerSubtitle}>ServiceHub Enterprise Support • Always Online</Text>
              </View>
            </View>
            <TouchableOpacity style={styles.closeBtn} onPress={onClose} activeOpacity={0.7}>
              <Ionicons name="close" size={20} color={Colors.textSecondary} />
            </TouchableOpacity>
          </View>

          {/* Suggestion Bar with Hindi & English chips */}
          <View style={styles.suggestionBar}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}
            >
              {HINDI_ENGLISH_SUGGESTIONS.map((sug, idx) => (
                <TouchableOpacity
                  key={idx}
                  style={styles.suggestionChip}
                  onPress={() => handleSend(sug)}
                  activeOpacity={0.7}
                >
                  <Ionicons name="sparkles-outline" size={12} color={Colors.primary} style={{ marginRight: 4 }} />
                  <Text style={styles.suggestionText}>{sug}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* Messages Stream */}
          <ScrollView
            ref={scrollViewRef}
            style={styles.messagesList}
            contentContainerStyle={{ padding: 16, paddingBottom: 24 }}
          >
            {messages.map((msg) => {
              const isBot = msg.sender === 'bot';
              return (
                <View
                  key={msg.id}
                  style={[
                    styles.messageRow,
                    isBot ? styles.messageRowBot : styles.messageRowUser,
                  ]}
                >
                  {isBot && (
                    <View style={styles.botMiniAvatar}>
                      <Ionicons name="sparkles" size={13} color={Colors.primary} />
                    </View>
                  )}
                  <View style={{ maxWidth: '85%' }}>
                    <View
                      style={[
                        styles.bubble,
                        isBot ? styles.bubbleBot : styles.bubbleUser,
                      ]}
                    >
                      <Text
                        style={[
                          styles.bubbleText,
                          isBot ? styles.bubbleTextBot : styles.bubbleTextUser,
                        ]}
                      >
                        {msg.text}
                      </Text>

                      {/* Source citations */}
                      {isBot && msg.sources && msg.sources.length > 0 && (
                        <View style={styles.sourcesBox}>
                          <Ionicons name="library-outline" size={11} color={Colors.textMuted} />
                          <Text style={styles.sourceText} numberOfLines={1}>
                            {msg.sources[0].title || msg.sources[0].documentName}
                          </Text>
                        </View>
                      )}
                    </View>

                    <View
                      style={{
                        flexDirection: 'row',
                        justifyContent: isBot ? 'flex-start' : 'flex-end',
                        alignItems: 'center',
                        gap: 6,
                        marginTop: 4,
                        marginHorizontal: 4,
                      }}
                    >
                      <Text style={styles.timestamp}>{msg.timestamp}</Text>
                      {isBot && msg.latencyMs?.totalMs && (
                        <View style={styles.latencyBadge}>
                          <Ionicons name="flash" size={9} color={Colors.primary} />
                          <Text style={styles.latencyText}>{msg.latencyMs.totalMs}ms</Text>
                        </View>
                      )}
                    </View>

                    {/* Interactive Booking Card inside Chat */}
                    {isBot && msg.bookingCard && (
                      <View style={styles.chatBookingCard}>
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                            <Ionicons name="checkmark-circle" size={16} color="#059669" />
                            <Text style={styles.cardHeaderTitle}>Appointment Confirmed</Text>
                          </View>
                          <Text style={styles.cardBookingNum}>#{msg.bookingCard.bookingNumber}</Text>
                        </View>
                        <Text style={styles.cardServiceName}>{msg.bookingCard.serviceName}</Text>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 }}>
                          <Ionicons name="calendar-outline" size={13} color={Colors.textSecondary} />
                          <Text style={styles.cardMeta}>
                            {msg.bookingCard.scheduledDate} • {msg.bookingCard.scheduledTimeSlot}
                          </Text>
                        </View>
                        <View style={styles.cardOtpBox}>
                          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                            <Ionicons name="shield-checkmark" size={14} color="#92400E" />
                            <Text style={styles.cardOtpTitle}>Doorstep Completion OTP:</Text>
                          </View>
                          <Text style={styles.cardOtpValue}>{msg.bookingCard.completionOtp || '4821'}</Text>
                        </View>
                      </View>
                    )}

                    {/* Interactive Razorpay Payment Card inside Chat */}
                    {isBot && msg.paymentCard && (
                      <View style={styles.chatPaymentCard}>
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                            <Ionicons name="card-outline" size={16} color="#1E40AF" />
                            <Text style={styles.cardPaymentTitle}>Escrow Payment Required</Text>
                          </View>
                          <Text style={styles.cardPaymentAmount}>₹{msg.paymentCard.amount}</Text>
                        </View>
                        <Text style={styles.cardPaymentDesc}>
                          Protected under ServiceHub ₹10,000 Guarantee. Released to technician only upon OTP.
                        </Text>
                        <TouchableOpacity
                          style={styles.chatPayBtn}
                          activeOpacity={0.85}
                          onPress={() =>
                            setActivePaymentCard({
                              id: msg.paymentCard?.bookingId || '',
                              bookingNumber: msg.paymentCard?.bookingNumber || '',
                              serviceName: 'Doorstep Service',
                              totalAmount: msg.paymentCard?.amount || 499,
                            })
                          }
                        >
                          <Ionicons name="lock-closed" size={13} color="#00BAF2" style={{ marginRight: 6 }} />
                          <Text style={styles.chatPayBtnText}>Pay via Razorpay (UPI / Card)</Text>
                        </TouchableOpacity>
                      </View>
                    )}

                    {/* Action Buttons */}
                    {isBot && msg.actions && msg.actions.length > 0 && (
                      <View style={styles.actionsContainer}>
                        {msg.actions.map((act, actIdx) => (
                          <TouchableOpacity
                            key={actIdx}
                            style={styles.actionBtn}
                            onPress={() => handleActionPress(act)}
                            activeOpacity={0.7}
                          >
                            <Text style={styles.actionBtnText}>{act.label}</Text>
                            <Ionicons name="arrow-forward" size={12} color={Colors.primary} style={{ marginLeft: 4 }} />
                          </TouchableOpacity>
                        ))}
                      </View>
                    )}
                  </View>
                </View>
              );
            })}

            {isTyping && (
              <View style={[styles.messageRow, styles.messageRowBot]}>
                <View style={styles.botMiniAvatar}>
                  <Ionicons name="sparkles" size={13} color={Colors.primary} />
                </View>
                <View style={[styles.bubble, styles.bubbleBot, { paddingVertical: 12, paddingHorizontal: 16 }]}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <ActivityIndicator size="small" color={Colors.primary} />
                    <Text style={{ fontSize: 13, color: Colors.textSecondary, fontWeight: '600' }}>
                      Nova is thinking...
                    </Text>
                  </View>
                </View>
              </View>
            )}
          </ScrollView>

          {/* Input Bar */}
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.textInput}
              placeholder="Ask about rates, services, or bookings..."
              placeholderTextColor={Colors.textMuted}
              value={inputText}
              onChangeText={setInputText}
              onSubmitEditing={() => handleSend()}
              returnKeyType="send"
            />
            <TouchableOpacity
              style={[
                styles.sendButton,
                !inputText.trim() && { backgroundColor: Colors.border, shadowOpacity: 0 },
              ]}
              disabled={!inputText.trim()}
              onPress={() => handleSend()}
              activeOpacity={0.8}
            >
              <Ionicons
                name="send"
                size={16}
                color={inputText.trim() ? '#FFFFFF' : Colors.textMuted}
              />
            </TouchableOpacity>
          </View>

          {/* In-Chat Razorpay Modal */}
          <MobileRazorpayModal
            isVisible={!!activePaymentCard}
            onClose={() => setActivePaymentCard(null)}
            booking={activePaymentCard}
            onPaymentSuccess={(txnId) => {
              const successMsg: ChatMessage = {
                id: `b-pay-${Date.now()}`,
                sender: 'bot',
                text: `🎉 Payment Confirmed via Razorpay!\n\n• Transaction ID: ${txnId}\n• Status: HELD IN ESCROW\n• Protection: Covered under ServiceHub ₹10,000 Doorstep Guarantee.\n\nThe technician will arrive at your scheduled slot. Share your 4-digit OTP only upon work completion!`,
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              };
              setMessages((prev) => [...prev, successMsg]);
            }}
          />
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.surface,
  },
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    height: 68,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    ...Shadows.sm,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatarCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: Colors.primaryBorder,
    position: 'relative',
  },
  avatarOnlineBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#10B981',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  headerSubtitle: {
    fontSize: 11,
    color: Colors.textSecondary,
    fontWeight: '500',
    marginTop: 1,
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#A7F3D0',
    gap: 3,
  },
  verifiedBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#065F46',
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  suggestionBar: {
    backgroundColor: Colors.surface,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  suggestionChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  suggestionText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  messagesList: {
    flex: 1,
  },
  messageRow: {
    flexDirection: 'row',
    marginBottom: 16,
    alignItems: 'flex-end',
    gap: 8,
  },
  messageRowBot: {
    justifyContent: 'flex-start',
  },
  messageRowUser: {
    justifyContent: 'flex-end',
  },
  botMiniAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.primaryLight,
    borderWidth: 1,
    borderColor: Colors.primaryBorder,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  bubble: {
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  bubbleBot: {
    backgroundColor: Colors.surface,
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadows.sm,
  },
  bubbleUser: {
    backgroundColor: Colors.primary,
    borderBottomRightRadius: 4,
    ...Shadows.sm,
  },
  bubbleText: {
    fontSize: 14,
    lineHeight: 21,
  },
  bubbleTextBot: {
    color: Colors.textPrimary,
  },
  bubbleTextUser: {
    color: '#FFFFFF',
    fontWeight: '500',
  },
  sourcesBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  sourceText: {
    fontSize: 10,
    color: Colors.textMuted,
    fontWeight: '600',
    flex: 1,
  },
  timestamp: {
    fontSize: 10,
    color: Colors.textMuted,
  },
  latencyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primaryLight,
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 4,
    gap: 2,
  },
  latencyText: {
    fontSize: 9,
    color: Colors.primary,
    fontWeight: '700',
  },
  chatBookingCard: {
    backgroundColor: '#FEFCE8',
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#FEF08A',
    marginTop: 8,
    ...Shadows.sm,
  },
  cardHeaderTitle: { fontSize: 13, fontWeight: '800', color: '#854D0E' },
  cardBookingNum: { fontSize: 11, fontWeight: '800', color: Colors.primary },
  cardServiceName: { fontSize: 15, fontWeight: '800', color: Colors.textPrimary, marginTop: 4 },
  cardMeta: { fontSize: 12, color: Colors.textSecondary, fontWeight: '500' },
  cardOtpBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 10,
    borderRadius: 10,
    marginTop: 10,
    borderWidth: 1,
    borderColor: '#FEF08A',
  },
  cardOtpTitle: { fontSize: 11, fontWeight: '700', color: '#854D0E' },
  cardOtpValue: { fontSize: 17, fontWeight: '900', color: '#854D0E', letterSpacing: 2 },

  chatPaymentCard: {
    backgroundColor: '#EFF6FF',
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#BFDBFE',
    marginTop: 8,
    ...Shadows.sm,
  },
  cardPaymentTitle: { fontSize: 13, fontWeight: '800', color: '#1E40AF' },
  cardPaymentAmount: { fontSize: 17, fontWeight: '900', color: '#1E40AF' },
  cardPaymentDesc: { fontSize: 11, color: '#2563EB', marginTop: 4, lineHeight: 16 },
  chatPayBtn: {
    backgroundColor: '#0C2340',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 11,
    borderRadius: 10,
    marginTop: 10,
  },
  chatPayBtnText: { color: '#00BAF2', fontWeight: '800', fontSize: 13 },

  actionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 10,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primaryLight,
    borderWidth: 1,
    borderColor: Colors.primaryBorder,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
  },
  actionBtnText: {
    color: Colors.primary,
    fontSize: 12,
    fontWeight: '700',
  },
  inputContainer: {
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  textInput: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 14,
    color: Colors.textPrimary,
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.primaryGlow,
  },
});

