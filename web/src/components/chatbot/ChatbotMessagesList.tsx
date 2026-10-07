import React from 'react';
import { 
  AlertTriangle, 
  Check, 
  CheckCircle2, 
  CreditCard, 
  Play, 
  Pause, 
  Square, 
  Volume2 
} from 'lucide-react';
import { ServiceHubAgentLogo } from '../common/ServiceHubAgentLogo.js';
import { 
  ChatMessage, 
  ServiceCardData, 
  AuthPromptCardData, 
  PaymentCardData 
} from './chatbotTypes';
import { ActionButton } from './chatbotKnowledge.js';
import { StructuredServiceCard } from './cards/StructuredServiceCard';
import { StructuredAuthPromptCard } from './cards/StructuredAuthPromptCard';
import { InteractiveBookingCard } from './cards/InteractiveBookingCard';
import { renderFormattedText } from './ChatbotFormattedText';
import { 
  formatHumanFriendlyDate, 
  formatHumanFriendlyTimeSlot, 
  formatFriendlySchedule 
} from '../../utils/dateFormatter.js';

export interface ChatbotMessagesListProps {
  messages: ChatMessage[];
  language: string;
  isHindi: boolean;
  isAdmin?: boolean;
  isVoiceMuted?: boolean;
  speakingMessageId: string | null;
  isSpeakingPaused: boolean;
  resumeSpeaking: () => void;
  pauseSpeaking: () => void;
  stopSpeaking: () => void;
  speakMessage: (id: string, text: string) => void;
  onServiceCardView: (serviceId: string) => void;
  onServiceCardBook: (card: ServiceCardData) => void;
  onAuthLogin: (card: AuthPromptCardData) => void;
  onAuthSignup: (card: AuthPromptCardData) => void;
  onConfirmBooking: (payload: { actionId?: string; serviceId: string; date: string; slot: string; addressId?: string }) => void;
  onContinueBookingFullPage: (details: { serviceId: string; date: string; slot: string; addressId?: string }) => void;
  onConfirmAction: (actionId: string, choice: 'CONFIRMED' | 'CANCELLED') => void;
  onOpenPaymentModal: (card: PaymentCardData) => void;
  onNavigate?: (route: string, params?: any) => void;
  onSend?: (text: string) => void;
  onActionClick: (act: ActionButton) => void;
  isTyping: boolean;
  typingStatusText: string;
  t: (key: string, fallback: string) => string;
  messagesEndRef: React.RefObject<HTMLDivElement | null>;
}

export const ChatbotMessagesList: React.FC<ChatbotMessagesListProps> = ({
  messages,
  language,
  isHindi,
  isAdmin = false,
  isVoiceMuted,
  speakingMessageId,
  isSpeakingPaused,
  resumeSpeaking,
  pauseSpeaking,
  stopSpeaking,
  speakMessage,
  onServiceCardView,
  onServiceCardBook,
  onAuthLogin,
  onAuthSignup,
  onConfirmBooking,
  onContinueBookingFullPage,
  onConfirmAction,
  onOpenPaymentModal,
  onNavigate,
  onSend,
  onActionClick,
  isTyping,
  typingStatusText,
  t,
  messagesEndRef,
}) => {
  return (
          <div
            style={{
              flex: 1,
              overflowY: 'auto',
              padding: 16,
              display: 'flex',
              flexDirection: 'column',
              backgroundColor: 'var(--sh-bg-canvas, #F8FAFC)',
            }}
          >
            <div style={{ maxWidth: 840, width: '100%', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 14 }}>
            {messages.map((m) => {
              const isUser = m.sender === 'user';
              return (
                <div
                  key={m.id}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: isUser ? 'flex-end' : 'flex-start',
                    maxWidth: '88%',
                    alignSelf: isUser ? 'flex-end' : 'flex-start',
                  }}
                >
                  {/* Sender Label */}
                  {!isUser && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 5, paddingLeft: 2 }}>
                      <ServiceHubAgentLogo size={20} showStatusBadge status="online" />
                      <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--sh-text-primary, #0F172A)' }}>
                        Nova
                      </span>
                      <span style={{ fontSize: '0.65rem', fontWeight: 700, color: '#059669', backgroundColor: '#ECFDF5', border: '1px solid #A7F3D0', padding: '1px 5px', borderRadius: 4 }}>
                        {isHindi ? 'सपोर्ट एजेंट' : 'Care Agent'}
                      </span>
                    </div>
                  )}

                  <div
                    style={{
                      padding: '12px 16px',
                      borderRadius: isUser ? '16px 16px 2px 16px' : '16px 16px 16px 2px',
                      backgroundColor: isUser ? 'var(--sh-primary, #E91E63)' : 'var(--sh-bg-surface, #FFFFFF)',
                      color: isUser ? '#FFFFFF' : 'var(--sh-text-primary, #0F172A)',
                      fontSize: '0.875rem',
                      lineHeight: 1.5,
                      boxShadow: isUser 
                        ? '0 2px 8px rgba(233, 30, 99, 0.25)' 
                        : '0 2px 6px rgba(15, 23, 42, 0.06)',
                      border: isUser ? 'none' : '1px solid var(--sh-border, #E2E8F0)',
                      wordBreak: 'break-word',
                    }}
                  >
                    {renderFormattedText(m.text)}

                    {/* Enterprise Structured Service Card (Phase 5) - only if no workflow/booking/payment card */}
                    {m.serviceCard && !m.bookingWorkflowCard && !m.bookingCard && !m.paymentCard && (
                      <StructuredServiceCard
                        card={m.serviceCard}
                        language={language}
                        onViewService={onServiceCardView}
                        onBookNow={onServiceCardBook}
                      />
                    )}

                    {/* Enterprise Structured Login Required / Auth Prompt Card (Phase 7) - only if no workflow/booking/payment card */}
                    {m.authPromptCard && !m.bookingWorkflowCard && !m.bookingCard && !m.paymentCard && (
                      <StructuredAuthPromptCard
                        card={m.authPromptCard}
                        language={language}
                        onLogin={onAuthLogin}
                        onSignup={onAuthSignup}
                      />
                    )}

                    {/* Enterprise Structured In-Chat Booking Stepper Card (Phase 8, 11, 12, 14) - only if not already confirmed/paid */}
                    {m.bookingWorkflowCard && !m.bookingCard && !m.paymentCard && (
                      <InteractiveBookingCard
                        card={m.bookingWorkflowCard}
                        language={language}
                        onConfirm={onConfirmBooking}
                        onContinueFullPage={onContinueBookingFullPage}
                        onCancel={(actId) => onConfirmAction(actId || '', 'CANCELLED')}
                      />
                    )}

                    {/* Enterprise Structured Confirmation Card (when no workflow card) */}
                    {!m.bookingWorkflowCard && m.confirmationCard && (
                      <div
                        style={{
                          marginTop: 12,
                          padding: 12,
                          borderRadius: 10,
                          backgroundColor: '#FFF5F8',
                          border: '1.5px solid #FCE4EC',
                          boxShadow: '0 2px 8px rgba(233, 30, 99, 0.08)',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#E91E63', fontWeight: 800, fontSize: '0.8125rem', marginBottom: 6 }}>
                          <AlertTriangle size={15} />
                          <span>{isHindi ? 'पुष्टि आवश्यक' : 'Confirmation Required'}</span>
                        </div>
                        <div style={{ fontWeight: 700, fontSize: '0.875rem', color: '#0F172A', marginBottom: 8 }}>
                          {m.confirmationCard.title}
                        </div>
                        {m.confirmationCard.items && m.confirmationCard.items.length > 0 && (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginBottom: 12, backgroundColor: '#FFFFFF', padding: '8px 10px', borderRadius: 6, border: '1px solid #FCE4EC' }}>
                            {m.confirmationCard.items.map((it, idx) => {
                              let displayVal = it.value;
                              if (it.label.toLowerCase().includes('date') || it.label.toLowerCase().includes('तारीख')) {
                                displayVal = formatHumanFriendlyDate(it.value, isHindi ? 'hi' : 'en');
                              } else if (it.label.toLowerCase().includes('slot') || it.label.toLowerCase().includes('time') || it.label.toLowerCase().includes('समय')) {
                                displayVal = formatHumanFriendlyTimeSlot(it.value, isHindi ? 'hi' : 'en');
                              }
                              return (
                                <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem' }}>
                                  <span style={{ color: '#64748B' }}>{it.label}</span>
                                  <span style={{ fontWeight: 600, color: '#0F172A' }}>{displayVal}</span>
                                </div>
                              );
                            })}
                          </div>
                        )}
                        <div style={{ display: 'flex', gap: 8 }}>
                          <button
                            onClick={() => onConfirmAction(m.confirmationCard!.actionId, 'CONFIRMED')}
                            style={{
                              flex: 1,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: 6,
                              padding: '8px 12px',
                              borderRadius: 6,
                              border: 'none',
                              backgroundColor: '#10B981',
                              color: '#FFFFFF',
                              fontSize: '0.8125rem',
                              fontWeight: 700,
                              cursor: 'pointer',
                              boxShadow: '0 2px 6px rgba(16, 185, 129, 0.3)',
                            }}
                          >
                            <Check size={14} /> {isHindi ? 'कन्फर्म करें' : 'Confirm Booking'}
                          </button>
                          <button
                            onClick={() => onConfirmAction(m.confirmationCard!.actionId, 'CANCELLED')}
                            style={{
                              padding: '8px 12px',
                              borderRadius: 6,
                              border: '1px solid #E2E8F0',
                              backgroundColor: '#FFFFFF',
                              color: '#64748B',
                              fontSize: '0.8125rem',
                              fontWeight: 600,
                              cursor: 'pointer',
                            }}
                          >
                            {isHindi ? 'रद्द करें' : 'Cancel'}
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Enterprise Structured Booking Card */}
                    {m.bookingCard && (
                      <div
                        style={{
                          marginTop: 12,
                          padding: 12,
                          borderRadius: 10,
                          backgroundColor: '#F0FDF4',
                          border: '1.5px solid #BBF7D0',
                          boxShadow: '0 2px 8px rgba(16, 185, 129, 0.1)',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#059669', fontWeight: 800, fontSize: '0.8125rem' }}>
                            <CheckCircle2 size={15} />
                            <span>{isHindi ? 'बुकिंग कन्फर्म हुई' : 'Booking Confirmed'}</span>
                          </div>
                          <span style={{ fontSize: '0.75rem', fontWeight: 800, color: '#059669', backgroundColor: '#DCFCE7', padding: '2px 8px', borderRadius: 9999 }}>
                            #{m.bookingCard.bookingNumber}
                          </span>
                        </div>
                        <div style={{ fontWeight: 700, fontSize: '0.875rem', color: '#0F172A', marginBottom: 4 }}>
                          {m.bookingCard.serviceName}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: '#475569', marginBottom: 8, display: 'flex', flexDirection: 'column', gap: 2 }}>
                          <div>👨‍🔧 <strong>{isHindi ? 'विशेषज्ञ' : 'Specialist'}:</strong> {m.bookingCard.providerName}</div>
                          <div>📅 <strong>{isHindi ? 'शेड्यूल' : 'Schedule'}:</strong> {formatFriendlySchedule(m.bookingCard.scheduledDate, m.bookingCard.scheduledTimeSlot, isHindi ? 'hi' : 'en')}</div>
                          <div>💰 <strong>{isHindi ? 'कुल राशि' : 'Total Amount'}:</strong> ₹{m.bookingCard.totalAmount} ({isHindi ? 'जीएसटी सहित' : 'GST Included'})</div>
                        </div>
                        {/* Doorstep Completion OTP */}
                        <div
                          style={{
                            padding: '8px 12px',
                            backgroundColor: '#FFFFFF',
                            borderRadius: 6,
                            border: '1.5px dashed #10B981',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            marginBottom: 10,
                          }}
                        >
                          <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#059669' }}>
                            {isHindi ? 'डोरस्टेप ओटीपी:' : 'Doorstep OTP:'}
                          </span>
                          <span style={{ fontSize: '1.125rem', fontWeight: 900, letterSpacing: '0.2em', color: '#0F172A', fontFamily: 'monospace' }}>
                            {m.bookingCard.completionOtp}
                          </span>
                        </div>
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                          <button
                            onClick={() => onNavigate?.('customer-bookings')}
                            style={{
                              flex: 1,
                              padding: '7px 10px',
                              borderRadius: 6,
                              border: '1px solid #10B981',
                              backgroundColor: '#DCFCE7',
                              color: '#059669',
                              fontSize: '0.75rem',
                              fontWeight: 700,
                              cursor: 'pointer',
                            }}
                          >
                            {isHindi ? 'बुकिंग्स में देखें' : 'View in Bookings'}
                          </button>
                          <button
                            onClick={() => onNavigate?.('customer-bookings', { highlight: m.bookingCard!.bookingNumber })}
                            style={{
                              padding: '7px 10px',
                              borderRadius: 6,
                              border: '1px solid #CBD5E1',
                              backgroundColor: '#FFFFFF',
                              color: '#334155',
                              fontSize: '0.75rem',
                              fontWeight: 700,
                              cursor: 'pointer',
                            }}
                          >
                            {isHindi ? 'ट्रैक करें' : 'Track Booking'}
                          </button>
                          <button
                            onClick={() => onSend?.(`Pay for booking ${m.bookingCard!.bookingNumber}`)}
                            style={{
                              flex: 1,
                              padding: '7px 10px',
                              borderRadius: 6,
                              border: 'none',
                              backgroundColor: '#E91E63',
                              color: '#FFFFFF',
                              fontSize: '0.75rem',
                              fontWeight: 700,
                              cursor: 'pointer',
                            }}
                          >
                            {isHindi ? `ऑनलाइन पेमेंट (₹${m.bookingCard.totalAmount})` : `Pay Online (₹${m.bookingCard.totalAmount})`}
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Enterprise Structured Payment Card */}
                    {m.paymentCard && (
                      <div
                        style={{
                          marginTop: 12,
                          padding: 12,
                          borderRadius: 10,
                          backgroundColor: '#F0F9FF',
                          border: '1.5px solid #BAE6FD',
                          boxShadow: '0 2px 8px rgba(2, 132, 199, 0.1)',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#0284C7', fontWeight: 800, fontSize: '0.8125rem' }}>
                            <CreditCard size={15} />
                            <span>Escrow Payment Order Ready</span>
                          </div>
                          <span style={{ fontSize: '0.6875rem', color: '#0284C7', backgroundColor: '#E0F2FE', padding: '2px 6px', borderRadius: 4 }}>
                            256-Bit SSL
                          </span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: 4, marginBottom: 6 }}>
                          <span style={{ fontSize: '1.25rem', fontWeight: 900, color: '#0F172A' }}>₹{m.paymentCard.amount}</span>
                          <span style={{ fontSize: '0.75rem', color: '#64748B' }}>{m.paymentCard.currency} (Escrow Protected)</span>
                        </div>
                        <div style={{ fontSize: '0.72rem', color: '#475569', marginBottom: 10 }}>
                          Order ID: <code>{m.paymentCard.orderId}</code> • Booking #{m.paymentCard.bookingNumber}
                        </div>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button
                            onClick={() => onOpenPaymentModal(m.paymentCard!)}
                            style={{
                              flex: 1,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: 6,
                              padding: '8px 12px',
                              borderRadius: 6,
                              border: 'none',
                              backgroundColor: '#0284C7',
                              color: '#FFFFFF',
                              fontSize: '0.8125rem',
                              fontWeight: 700,
                              cursor: 'pointer',
                              boxShadow: '0 2px 6px rgba(2, 132, 199, 0.3)',
                            }}
                          >
                            <CreditCard size={14} /> Proceed to Secure Payment
                          </button>
                          <button
                            onClick={() => onSend?.('Cancel payment order')}
                            style={{
                              padding: '8px 12px',
                              borderRadius: 6,
                              border: '1px solid #CBD5E1',
                              backgroundColor: '#FFFFFF',
                              color: '#64748B',
                              fontSize: '0.8125rem',
                              fontWeight: 600,
                              cursor: 'pointer',
                            }}
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}



                    {/* Action Buttons inside Bot Message - Compact 2-column Button Card Grid */}
                    {m.actions && m.actions.length > 0 && (
                      <div
                        style={{
                          marginTop: 8,
                          paddingTop: 8,
                          borderTop: '1px dashed var(--sh-border, #E2E8F0)',
                          display: 'grid',
                          gridTemplateColumns: m.actions.length >= 3 ? 'repeat(2, minmax(0, 1fr))' : '1fr',
                          gap: 6,
                          width: '100%',
                          boxSizing: 'border-box',
                        }}
                      >
                        {m.actions.map((act, actIdx) => (
                          <button
                            key={actIdx}
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onActionClick(act);
                            }}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'flex-start',
                              gap: 6,
                              padding: '6px 10px',
                              borderRadius: '8px',
                              backgroundColor: 'var(--sh-bg-canvas, #F8FAFC)',
                              color: 'var(--sh-text-primary, #0F172A)',
                              border: '1px solid var(--sh-border, #E2E8F0)',
                              fontSize: '0.74rem',
                              fontWeight: 600,
                              cursor: 'pointer',
                              transition: 'all 160ms cubic-bezier(0.16, 1, 0.3, 1)',
                              boxShadow: '0 1px 2px rgba(0,0,0,0.03)',
                              minWidth: 0,
                              textAlign: 'left',
                              userSelect: 'none',
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.backgroundColor = '#FFF5F8';
                              e.currentTarget.style.borderColor = '#E91E63';
                              e.currentTarget.style.color = '#E91E63';
                              e.currentTarget.style.transform = 'translateY(-1px)';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.backgroundColor = 'var(--sh-bg-canvas, #F8FAFC)';
                              e.currentTarget.style.borderColor = 'var(--sh-border, #E2E8F0)';
                              e.currentTarget.style.color = 'var(--sh-text-primary, #0F172A)';
                              e.currentTarget.style.transform = 'none';
                            }}
                          >
                            <span
                              style={{
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                                width: '100%',
                              }}
                              title={act.label}
                            >
                              {act.label}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4, paddingLeft: 2 }}>
                    <span style={{ fontSize: '0.6875rem', color: 'var(--sh-text-muted, #94A3B8)' }}>
                      {m.timestamp}
                    </span>
                    {!isUser && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        {speakingMessageId === m.id ? (
                          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                            {isSpeakingPaused ? (
                              <button
                                onClick={() => resumeSpeaking()}
                                style={{ border: 'none', background: 'none', color: '#E91E63', cursor: 'pointer', padding: 2 }}
                                title="Resume Voice"
                              >
                                <Play size={13} />
                              </button>
                            ) : (
                              <button
                                onClick={() => pauseSpeaking()}
                                style={{ border: 'none', background: 'none', color: '#E91E63', cursor: 'pointer', padding: 2 }}
                                title="Pause Voice"
                              >
                                <Pause size={13} />
                              </button>
                            )}
                            <button
                              onClick={() => stopSpeaking()}
                              style={{ border: 'none', background: 'none', color: '#64748B', cursor: 'pointer', padding: 2 }}
                              title="Stop Voice"
                            >
                              <Square size={13} />
                            </button>
                            <span style={{ fontSize: '0.625rem', color: '#E91E63', fontWeight: 700 }}>Speaking...</span>
                          </div>
                        ) : (
                          <button
                            onClick={() => speakMessage(m.id, m.text)}
                            style={{
                              border: 'none',
                              background: 'none',
                              color: '#64748B',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              gap: 3,
                              fontSize: '0.6875rem',
                              padding: '1px 4px',
                              borderRadius: 4,
                            }}
                            title="Read Aloud"
                          >
                            <Volume2 size={13} />
                            <span>Listen</span>
                          </button>
                        )}
                      </div>
                    )}
                    {isAdmin && m.latencyMs?.totalMs !== undefined && (
                      <span
                        style={{
                          fontSize: '0.625rem',
                          color: '#10B981',
                          fontWeight: 700,
                          backgroundColor: 'rgba(16, 185, 129, 0.12)',
                          padding: '1px 6px',
                          borderRadius: 4,
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 3,
                        }}
                      >
                        ⚡ {m.latencyMs.totalMs}ms {m.route ? `• ${m.route}` : ''}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}


            {/* Typing / Action Status Indicator (Phase 20) */}
            {isTyping && (
              <div
                style={{
                  alignSelf: 'flex-start',
                  backgroundColor: 'var(--sh-bg-surface, #FFFFFF)',
                  padding: '9px 15px',
                  borderRadius: '16px 16px 16px 2px',
                  border: '1px solid var(--sh-border, #E2E8F0)',
                  display: 'flex',
                  gap: 8,
                  alignItems: 'center',
                  boxShadow: '0 2px 6px rgba(15, 23, 42, 0.05)',
                }}
              >
                <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--sh-primary, #E91E63)', marginRight: 4 }}>
                  {typingStatusText || t('chat.typing', 'Typing...')}
                </span>
                <span style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: 'var(--sh-primary, #E91E63)', animation: 'bounce 1s infinite 0.1s' }} />
                <span style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: 'var(--sh-primary, #E91E63)', animation: 'bounce 1s infinite 0.2s' }} />
                <span style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: 'var(--sh-primary, #E91E63)', animation: 'bounce 1s infinite 0.3s' }} />
              </div>
            )}

            <div ref={messagesEndRef} />
            </div>
          </div>

  );
};
