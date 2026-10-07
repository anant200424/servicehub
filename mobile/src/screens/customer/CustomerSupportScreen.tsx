import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Linking,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { useNavigation } from '../../navigation/NavigationContext';
import { useToast } from '../../context/ToastContext';
import { mobileApiRequest, formatApiError } from '../../services/apiClient';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/Badge';

export const CustomerSupportScreen: React.FC = () => {
  const { colors } = useTheme();
  const { goBack, setActiveTab } = useNavigation();
  const { showToast } = useToast();

  const [tickets, setTickets] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [category, setCategory] = useState('Service Quality');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchTickets = async () => {
    try {
      const res = await mobileApiRequest('/tickets');
      if (res.success && Array.isArray(res.data)) {
        setTickets(res.data);
      }
    } catch (e) {
      console.warn('Failed loading support tickets', e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  const handleCallSupport = () => {
    Linking.openURL('tel:18007378423').catch(() => {
      Alert.alert('Customer Helpline', 'Toll-free: 1800-737-8423 (1800-SERVICE-HUB)');
    });
  };

  const handleEmailSupport = () => {
    Linking.openURL('mailto:support@servicehub.com?subject=Support%20Request').catch(() => {
      Alert.alert('Support Email', 'support@servicehub.com');
    });
  };

  const handleSubmitTicket = async () => {
    if (!subject.trim() || subject.trim().length < 5) {
      showToast('Subject must be at least 5 characters', 'error');
      return;
    }
    if (!message.trim() || message.trim().length < 10) {
      showToast('Please provide more details (at least 10 characters)', 'error');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await mobileApiRequest('/tickets', {
        method: 'POST',
        body: JSON.stringify({
          category,
          subject: subject.trim(),
          description: message.trim(),
          priority: 'MEDIUM',
        }),
      });

      if (res.success) {
        showToast('Support ticket logged successfully', 'success');
        setSubject('');
        setMessage('');
        setShowCreateModal(false);
        fetchTickets();
      } else {
        showToast(formatApiError(res), 'error');
      }
    } catch (e: any) {
      showToast(e.message || 'Failed to submit ticket', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.headerBar, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        <TouchableOpacity style={styles.backButton} onPress={() => goBack()} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={22} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>Help & Support Center</Text>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Urgent Contact Options */}
        <Card style={styles.contactCard} elevated>
          <Text style={[styles.contactCardTitle, { color: colors.textPrimary }]}>Direct Assistance</Text>
          <Text style={[styles.contactCardSub, { color: colors.textSecondary }]}>
            Connect with our dedicated 24/7 enterprise customer experience team.
          </Text>

          <View style={styles.contactActionsRow}>
            <TouchableOpacity
              style={[styles.contactButton, { backgroundColor: colors.primaryLight }]}
              onPress={handleCallSupport}
              activeOpacity={0.8}
            >
              <Ionicons name="call" size={18} color={colors.primary} />
              <Text style={[styles.contactBtnText, { color: colors.primary }]}>Call 1800-737-8423</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.contactButton, { backgroundColor: colors.surfaceSubtle }]}
              onPress={handleEmailSupport}
              activeOpacity={0.8}
            >
              <Ionicons name="mail-outline" size={18} color={colors.textPrimary} />
              <Text style={[styles.contactBtnText, { color: colors.textPrimary }]}>Email Support</Text>
            </TouchableOpacity>
          </View>
        </Card>

        {/* Nova AI Quick Assistant Card */}
        <TouchableOpacity
          style={[styles.novaBanner, { backgroundColor: colors.surface, borderColor: colors.primaryBorder }]}
          onPress={() => setActiveTab('NOVA')}
          activeOpacity={0.85}
        >
          <View style={[styles.novaIconWrapper, { backgroundColor: colors.primaryLight }]}>
            <Ionicons name="sparkles" size={22} color={colors.primary} />
          </View>
          <View style={{ flex: 1, marginHorizontal: 12 }}>
            <Text style={[styles.novaTitle, { color: colors.textPrimary }]}>Chat with Nova AI Assistant</Text>
            <Text style={[styles.novaSub, { color: colors.textSecondary }]}>
              Immediate answers for reschedule, cancellation, guarantees, or warranty claims.
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={colors.primary} />
        </TouchableOpacity>

        {/* Support Tickets Section */}
        <View style={styles.sectionHeaderRow}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>My Support Tickets</Text>
          <TouchableOpacity
            style={[styles.newTicketBtn, { backgroundColor: colors.primary }]}
            onPress={() => setShowCreateModal(!showCreateModal)}
          >
            <Ionicons name={showCreateModal ? 'close' : 'add'} size={16} color="#FFFFFF" />
            <Text style={styles.newTicketBtnText}>{showCreateModal ? 'Cancel' : 'New Ticket'}</Text>
          </TouchableOpacity>
        </View>

        {showCreateModal && (
          <Card style={styles.formCard} elevated>
            <Text style={[styles.formTitle, { color: colors.textPrimary }]}>Log New Support Request</Text>

            <Text style={[styles.formLabel, { color: colors.textSecondary }]}>Category</Text>
            <View style={styles.categoryChips}>
              {['Service Quality', 'Billing & Refund', 'Specialist Conduct', 'Warranty Claim'].map((cat) => (
                <TouchableOpacity
                  key={cat}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: category === cat ? colors.primary : colors.surfaceSubtle,
                    },
                  ]}
                  onPress={() => setCategory(cat)}
                >
                  <Text style={[styles.chipText, { color: category === cat ? '#FFFFFF' : colors.textPrimary }]}>
                    {cat}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={[styles.formLabel, { color: colors.textSecondary }]}>Subject</Text>
            <TextInput
              style={[styles.input, { color: colors.textPrimary, borderColor: colors.border }]}
              placeholder="e.g. Question regarding warranty rework"
              placeholderTextColor={colors.textMuted}
              value={subject}
              onChangeText={setSubject}
            />

            <Text style={[styles.formLabel, { color: colors.textSecondary }]}>Details</Text>
            <TextInput
              style={[styles.input, styles.textArea, { color: colors.textPrimary, borderColor: colors.border }]}
              placeholder="Describe your issue with booking number if applicable..."
              placeholderTextColor={colors.textMuted}
              value={message}
              onChangeText={setMessage}
              multiline
            />

            <TouchableOpacity
              style={[styles.submitBtn, { backgroundColor: colors.primary }]}
              onPress={handleSubmitTicket}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Text style={styles.submitBtnText}>Submit Support Ticket</Text>
              )}
            </TouchableOpacity>
          </Card>
        )}

        {isLoading ? (
          <ActivityIndicator size="small" color={colors.primary} style={{ marginTop: 20 }} />
        ) : tickets.length === 0 && !showCreateModal ? (
          <Card style={styles.emptyCard}>
            <Ionicons name="chatbubbles-outline" size={32} color={colors.textMuted} />
            <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>No Open Support Tickets</Text>
            <Text style={[styles.emptySub, { color: colors.textSecondary }]}>
              All your services are in good standing. Click "New Ticket" if you need any help.
            </Text>
          </Card>
        ) : (
          tickets.map((t) => (
            <Card key={t.id || t._id} style={styles.ticketCard}>
              <View style={styles.ticketHeader}>
                <Text style={[styles.ticketSubject, { color: colors.textPrimary }]}>{t.subject}</Text>
                <Badge
                  label={t.status || 'OPEN'}
                  variant={t.status === 'RESOLVED' ? 'completed' : 'info'}
                />
              </View>
              <Text style={[styles.ticketDesc, { color: colors.textSecondary }]}>{t.description}</Text>
              <View style={styles.ticketFooter}>
                <Text style={[styles.ticketCategory, { color: colors.textMuted }]}>
                  {t.category || 'General'}
                </Text>
                <Text style={[styles.ticketDate, { color: colors.textMuted }]}>
                  {t.createdAt ? new Date(t.createdAt).toLocaleDateString() : 'Recent'}
                </Text>
              </View>
            </Card>
          ))
        )}
      </ScrollView>
    </View>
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
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  contactCard: {
    padding: 16,
    borderRadius: 14,
    marginBottom: 12,
  },
  contactCardTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  contactCardSub: {
    fontSize: 12,
    lineHeight: 16,
    marginTop: 4,
    marginBottom: 14,
  },
  contactActionsRow: {
    gap: 8,
  },
  contactButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 10,
    gap: 8,
  },
  contactBtnText: {
    fontSize: 13,
    fontWeight: '700',
  },
  novaBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    marginBottom: 16,
  },
  novaIconWrapper: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  novaTitle: {
    fontSize: 13,
    fontWeight: '700',
  },
  novaSub: {
    fontSize: 10,
    lineHeight: 14,
    marginTop: 2,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  newTicketBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 4,
  },
  newTicketBtnText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  formCard: {
    padding: 16,
    marginBottom: 14,
  },
  formTitle: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 10,
  },
  formLabel: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 8,
    marginBottom: 4,
  },
  categoryChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 8,
  },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 14,
  },
  chipText: {
    fontSize: 11,
    fontWeight: '600',
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 12,
  },
  textArea: {
    minHeight: 70,
    textAlignVertical: 'top',
  },
  submitBtn: {
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: 10,
    marginTop: 14,
  },
  submitBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  emptyCard: {
    alignItems: 'center',
    padding: 24,
  },
  emptyTitle: {
    fontSize: 14,
    fontWeight: '700',
    marginTop: 8,
  },
  emptySub: {
    fontSize: 11,
    marginTop: 4,
    textAlign: 'center',
  },
  ticketCard: {
    padding: 12,
    marginBottom: 8,
  },
  ticketHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  ticketSubject: {
    fontSize: 13,
    fontWeight: '700',
    flex: 1,
    marginRight: 8,
  },
  ticketDesc: {
    fontSize: 11,
    lineHeight: 15,
    marginBottom: 8,
  },
  ticketFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  ticketCategory: {
    fontSize: 10,
    fontWeight: '600',
  },
  ticketDate: {
    fontSize: 10,
  },
});
