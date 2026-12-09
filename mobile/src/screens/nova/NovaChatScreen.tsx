import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { useNavigation } from '../../navigation/NavigationContext';
import { mobileApiRequest } from '../../services/apiClient';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/Badge';

interface ChatMessage {
  id: string;
  sender: 'user' | 'nova';
  text: string;
  timestamp: string;
  recommendedService?: any;
  suggestions?: string[];
}

const DEFAULT_SUGGESTIONS = [
  'Book AC jet service',
  'How does 30-day warranty work?',
  'What is the ₹10,000 guarantee?',
  'Plumbing emergency',
];

export const NovaChatScreen: React.FC = () => {
  const { colors } = useTheme();
  const { navigate } = useNavigation();

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'nova',
      text: 'Namaste! I am Nova, your ServiceHub AI Assistant. How can I help you today? You can ask in English, Hindi, or Hinglish.',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      suggestions: DEFAULT_SUGGESTIONS,
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollViewRef = useRef<ScrollView>(null);

  useEffect(() => {
    scrollViewRef.current?.scrollToEnd({ animated: true });
  }, [messages, isLoading]);

  const handleSend = async (textToSend?: string) => {
    const text = (textToSend || inputText).trim();
    if (!text || isLoading) return;

    setInputText('');
    const userMsg: ChatMessage = {
      id: String(Date.now()),
      sender: 'user',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setIsLoading(true);

    try {
      const res = await mobileApiRequest('/chatbot/query', {
        method: 'POST',
        body: JSON.stringify({ message: text }),
      });

      if (res.success && res.data) {
        const replyText =
          res.data.response ||
          res.data.reply ||
          res.data.message ||
          'I understood your request. Here are the available options:';

        const novaMsg: ChatMessage = {
          id: String(Date.now() + 1),
          sender: 'nova',
          text: replyText,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          recommendedService: res.data.service || res.data.recommendedService,
          suggestions: res.data.suggestions || DEFAULT_SUGGESTIONS,
        };
        setMessages((prev) => [...prev, novaMsg]);
      } else {
        // Fallback intelligent response
        const fallbackText = getSmartFallback(text);
        setMessages((prev) => [
          ...prev,
          {
            id: String(Date.now() + 1),
            sender: 'nova',
            text: fallbackText,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            suggestions: DEFAULT_SUGGESTIONS,
          },
        ]);
      }
    } catch (e) {
      setMessages((prev) => [
        ...prev,
        {
          id: String(Date.now() + 1),
          sender: 'nova',
          text: 'I am currently unable to reach the neural engine. Please verify your connection or check our FAQ section.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const getSmartFallback = (query: string): string => {
    const q = query.toLowerCase();
    if (q.includes('warranty') || q.includes('guarantee')) {
      return 'Every ServiceHub booking is backed by our ₹10,000 Property Damage Protection & 30-Day Free Rework Warranty. If any issue reoccurs within 30 days, our specialist revisits for free!';
    }
    if (q.includes('ac') || q.includes('cool')) {
      return 'We offer AC Jet Pump Deep Cleaning (₹699) and Master Gas Leak Repair (₹1899). All technicians use high-pressure water jackets and genuine coolants.';
    }
    if (q.includes('cancel') || q.includes('reschedule')) {
      return 'You can cancel or reschedule any upcoming booking for free directly from the Bookings tab up until the specialist is on the way.';
    }
    return 'Thank you for reaching out. Our customer care line 1800-737-8423 is also available 24/7 if you need immediate roadside or doorstep assistance.';
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={80}
    >
      {/* Header */}
      <View style={[styles.headerBar, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <View style={[styles.novaAvatar, { backgroundColor: colors.primaryLight }]}>
            <Ionicons name="sparkles" size={18} color={colors.primary} />
          </View>
          <View style={{ marginLeft: 10 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>Nova AI Assistant</Text>
              <Badge label="Online" variant="completed" style={{ marginLeft: 6 }} />
            </View>
            <Text style={[styles.headerSub, { color: colors.textSecondary }]}>Enterprise Diagnostics & Booking</Text>
          </View>
        </View>

        <TouchableOpacity
          onPress={() =>
            setMessages([
              {
                id: 'welcome-reset',
                sender: 'nova',
                text: 'Chat history cleared. How may I assist you now?',
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                suggestions: DEFAULT_SUGGESTIONS,
              },
            ])
          }
          activeOpacity={0.7}
        >
          <Ionicons name="refresh-outline" size={20} color={colors.textSecondary} />
        </TouchableOpacity>
      </View>

      {/* Messages Scroll Area */}
      <ScrollView
        ref={scrollViewRef}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.messagesScroll}
      >
        {messages.map((msg) => {
          const isNova = msg.sender === 'nova';
          return (
            <View key={msg.id} style={[styles.messageRow, isNova ? styles.novaRow : styles.userRow]}>
              {isNova && (
                <View style={[styles.smallNovaIcon, { backgroundColor: colors.primaryLight }]}>
                  <Ionicons name="sparkles" size={14} color={colors.primary} />
                </View>
              )}
              <View style={{ maxWidth: '82%' }}>
                <View
                  style={[
                    styles.bubble,
                    isNova
                      ? [styles.novaBubble, { backgroundColor: colors.surface, borderColor: colors.border }]
                      : [styles.userBubble, { backgroundColor: colors.primary }],
                  ]}
                >
                  <Text
                    style={[
                      styles.bubbleText,
                      { color: isNova ? colors.textPrimary : '#FFFFFF' },
                    ]}
                  >
                    {msg.text}
                  </Text>
                </View>

                {/* Optional Service Card Recommendation */}
                {msg.recommendedService && (
                  <Card style={styles.serviceRecCard} elevated>
                    <Text style={[styles.recTitle, { color: colors.textPrimary }]}>
                      {msg.recommendedService.name}
                    </Text>
                    <Text style={[styles.recPrice, { color: colors.primary }]}>
                      ₹{msg.recommendedService.price || 699} • ⏱ {msg.recommendedService.duration || '60 mins'}
                    </Text>
                    <TouchableOpacity
                      style={[styles.recBookBtn, { backgroundColor: colors.primary }]}
                      onPress={() => navigate('BOOKING_FLOW', { service: msg.recommendedService })}
                      activeOpacity={0.8}
                    >
                      <Text style={styles.recBookBtnText}>Book This Service</Text>
                    </TouchableOpacity>
                  </Card>
                )}

                <Text
                  style={[
                    styles.msgTime,
                    { color: colors.textMuted, textAlign: isNova ? 'left' : 'right' },
                  ]}
                >
                  {msg.timestamp}
                </Text>

                {/* Suggestions Pills */}
                {isNova && msg.suggestions && msg.suggestions.length > 0 && (
                  <View style={styles.suggestionChips}>
                    {msg.suggestions.map((sug, idx) => (
                      <TouchableOpacity
                        key={idx}
                        style={[styles.suggestionChip, { backgroundColor: colors.surfaceSubtle, borderColor: colors.border }]}
                        onPress={() => handleSend(sug)}
                        activeOpacity={0.7}
                      >
                        <Text style={[styles.suggestionText, { color: colors.primary }]}>{sug}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                )}
              </View>
            </View>
          );
        })}

        {isLoading && (
          <View style={[styles.messageRow, styles.novaRow]}>
            <View style={[styles.smallNovaIcon, { backgroundColor: colors.primaryLight }]}>
              <Ionicons name="sparkles" size={14} color={colors.primary} />
            </View>
            <View style={[styles.bubble, styles.novaBubble, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <ActivityIndicator size="small" color={colors.primary} />
                <Text style={[styles.typingText, { color: colors.textSecondary }]}>Nova is thinking...</Text>
              </View>
            </View>
          </View>
        )}
      </ScrollView>

      {/* Input Bar */}
      <View style={[styles.inputBar, { backgroundColor: colors.surface, borderTopColor: colors.border }]}>
        <TextInput
          style={[styles.textInput, { color: colors.textPrimary, backgroundColor: colors.surfaceSubtle }]}
          placeholder="Ask in English or Hindi..."
          placeholderTextColor={colors.textMuted}
          value={inputText}
          onChangeText={setInputText}
          onSubmitEditing={() => handleSend()}
          returnKeyType="send"
        />
        <TouchableOpacity
          style={[
            styles.sendButton,
            { backgroundColor: inputText.trim() ? colors.primary : colors.surfaceSubtle },
          ]}
          onPress={() => handleSend()}
          disabled={!inputText.trim() || isLoading}
          activeOpacity={0.8}
        >
          <Ionicons
            name="send"
            size={18}
            color={inputText.trim() ? '#FFFFFF' : colors.textMuted}
          />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  novaAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 15,
    fontWeight: '800',
  },
  headerSub: {
    fontSize: 10,
  },
  messagesScroll: {
    padding: 16,
    paddingBottom: 20,
    gap: 12,
  },
  messageRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  novaRow: {
    justifyContent: 'flex-start',
  },
  userRow: {
    justifyContent: 'flex-end',
  },
  smallNovaIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 6,
    marginBottom: 4,
  },
  bubble: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 16,
  },
  novaBubble: {
    borderWidth: 1,
    borderBottomLeftRadius: 4,
  },
  userBubble: {
    borderBottomRightRadius: 4,
  },
  bubbleText: {
    fontSize: 13,
    lineHeight: 18,
  },
  msgTime: {
    fontSize: 9,
    marginTop: 3,
    marginHorizontal: 4,
  },
  serviceRecCard: {
    marginTop: 8,
    padding: 12,
    borderRadius: 12,
  },
  recTitle: {
    fontSize: 13,
    fontWeight: '700',
  },
  recPrice: {
    fontSize: 12,
    fontWeight: '700',
    marginTop: 2,
    marginBottom: 8,
  },
  recBookBtn: {
    paddingVertical: 7,
    borderRadius: 8,
    alignItems: 'center',
  },
  recBookBtnText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  suggestionChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 8,
  },
  suggestionChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
    borderWidth: 1,
  },
  suggestionText: {
    fontSize: 10,
    fontWeight: '600',
  },
  typingText: {
    fontSize: 12,
    fontStyle: 'italic',
  },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderTopWidth: 1,
    gap: 8,
  },
  textInput: {
    flex: 1,
    height: 42,
    borderRadius: 21,
    paddingHorizontal: 16,
    fontSize: 13,
  },
  sendButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
