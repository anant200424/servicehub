import React, { useState } from 'react';
import { Send } from 'lucide-react';

interface CustomerMessagesTabProps {
  cardBg: string;
  subtleBg: string;
  borderColor: string;
  inputBg: string;
  textPrimary: string;
  textSecondary: string;
  isDark: boolean;
}

export const CustomerMessagesTab: React.FC<CustomerMessagesTabProps> = ({
  cardBg,
  subtleBg,
  borderColor,
  inputBg,
  textPrimary,
  textSecondary,
  isDark,
}) => {
  const [activeChatContact, setActiveChatContact] = useState<'vikram' | 'rajesh' | 'support'>('vikram');
  const [messageInput, setMessageInput] = useState('');
  const [chatMessages, setChatMessages] = useState<{
    [key: string]: { id: string; text: string; sender: 'me' | 'them'; time: string }[];
  }>({
    vikram: [
      { id: '1', text: 'Hello! I have been assigned to your salon booking.', sender: 'them', time: '13:40' },
      { id: '2', text: 'Great! Please carry sterilized equipment.', sender: 'me', time: '13:41' },
      { id: '3', text: 'Should reach your doorstep in 15 mins.', sender: 'them', time: '13:42' },
    ],
    rajesh: [
      { id: '1', text: 'Hi, regarding your AC servicing tomorrow at 10 AM.', sender: 'them', time: 'Yesterday' },
      { id: '2', text: 'I will carry high-pressure drain pump.', sender: 'them', time: 'Yesterday' },
    ],
    support: [
      { id: '1', text: 'Welcome to ServiceHub Priority Support.', sender: 'them', time: '10:05' },
      { id: '2', text: 'How can we assist you today?', sender: 'them', time: '10:06' },
    ],
  });

  const handleSendMessage = () => {
    if (!messageInput.trim()) return;
    const newMsg = {
      id: String(Date.now()),
      text: messageInput.trim(),
      sender: 'me' as const,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setChatMessages({
      ...chatMessages,
      [activeChatContact]: [...(chatMessages[activeChatContact] || []), newMsg],
    });
    setMessageInput('');
  };

  return (
    <div
      style={{
        backgroundColor: cardBg,
        borderRadius: 20,
        border: `1px solid ${borderColor}`,
        height: 'calc(100vh - 160px)',
        display: 'grid',
        gridTemplateColumns: '300px 1fr',
        overflow: 'hidden',
        boxShadow: '0 2px 10px rgba(0,0,0,0.02)',
      }}
    >
      {/* Left Contacts List */}
      <div style={{ borderRight: `1px solid ${borderColor}`, display: 'flex', flexDirection: 'column' }}>
        <div style={{ padding: '18px 20px', borderBottom: `1px solid ${borderColor}` }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 800, color: textPrimary, margin: '0 0 4px 0' }}>
            Conversations
          </h3>
          <span style={{ fontSize: '0.75rem', color: textSecondary }}>Specialists &amp; 24/7 Support</span>
        </div>

        <div style={{ flex: 1, overflowY: 'auto' }}>
          {[
            {
              id: 'vikram',
              name: 'Vikram Patel',
              role: 'Haircut Specialist',
              avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face',
              lastMsg: 'Should reach your doorstep in 15 mins.',
              time: '13:42',
              online: true,
            },
            {
              id: 'rajesh',
              name: 'Rajesh Kumar',
              role: 'AC Repair Expert',
              avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop&crop=face',
              lastMsg: 'I will carry high-pressure drain pump.',
              time: 'Yesterday',
              online: false,
            },
            {
              id: 'support',
              name: 'ServiceHub Concierge',
              role: 'Customer Success',
              avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=100&h=100&fit=crop&crop=face',
              lastMsg: 'How can we assist you today?',
              time: '10:06',
              online: true,
            },
          ].map((contact) => (
            <div
              key={contact.id}
              onClick={() => setActiveChatContact(contact.id as any)}
              style={{
                padding: '14px 18px',
                borderBottom: `1px solid ${borderColor}`,
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                cursor: 'pointer',
                backgroundColor: activeChatContact === contact.id ? (isDark ? 'rgba(225,29,72,0.15)' : '#FFF1F2') : 'transparent',
                transition: 'background-color 0.15s ease',
              }}
            >
              <div style={{ position: 'relative' }}>
                <img
                  src={contact.avatar}
                  alt=""
                  style={{ width: 42, height: 42, borderRadius: '50%', objectFit: 'cover' }}
                />
                {contact.online && (
                  <span
                    style={{
                      position: 'absolute',
                      bottom: 0,
                      right: 0,
                      width: 10,
                      height: 10,
                      borderRadius: '50%',
                      backgroundColor: '#16A34A',
                      border: `2px solid ${cardBg}`,
                    }}
                  />
                )}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.84rem', fontWeight: 700, color: textPrimary }}>
                    {contact.name}
                  </span>
                  <span style={{ fontSize: '0.6875rem', color: textSecondary }}>{contact.time}</span>
                </div>
                <div style={{ fontSize: '0.72rem', color: textSecondary, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {contact.lastMsg}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Right Chat Thread */}
      <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
        <div style={{ padding: '16px 24px', borderBottom: `1px solid ${borderColor}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: '#16A34A' }} />
            <span style={{ fontSize: '0.9rem', fontWeight: 800, color: textPrimary }}>
              {activeChatContact === 'vikram' ? 'Vikram Patel (Assigned Specialist)' : activeChatContact === 'rajesh' ? 'Rajesh Kumar (AC Specialist)' : 'ServiceHub 24/7 Support'}
            </span>
          </div>
          <span style={{ fontSize: '0.75rem', color: '#16A34A', fontWeight: 600 }}>Active Online</span>
        </div>

        <div style={{ flex: 1, padding: '20px 24px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 12 }}>
          {(chatMessages[activeChatContact] || []).map((msg) => (
            <div
              key={msg.id}
              style={{
                alignSelf: msg.sender === 'me' ? 'flex-end' : 'flex-start',
                maxWidth: '70%',
                backgroundColor: msg.sender === 'me' ? '#E11D48' : subtleBg,
                color: msg.sender === 'me' ? '#FFFFFF' : textPrimary,
                padding: '10px 16px',
                borderRadius: 16,
                borderBottomRightRadius: msg.sender === 'me' ? 4 : 16,
                borderBottomLeftRadius: msg.sender === 'them' ? 4 : 16,
                boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
                border: msg.sender === 'me' ? 'none' : `1px solid ${borderColor}`,
              }}
            >
              <div style={{ fontSize: '0.84rem', lineHeight: 1.4 }}>{msg.text}</div>
              <div
                style={{
                  fontSize: '0.625rem',
                  color: msg.sender === 'me' ? 'rgba(255,255,255,0.8)' : textSecondary,
                  marginTop: 4,
                  textAlign: 'right',
                }}
              >
                {msg.time}
              </div>
            </div>
          ))}
        </div>

        <div style={{ padding: '16px 24px', borderTop: `1px solid ${borderColor}`, display: 'flex', gap: 12 }}>
          <input
            type="text"
            placeholder="Type your message to specialist..."
            value={messageInput}
            maxLength={500}
            title="Message text (max 500 characters)"
            onChange={(e) => setMessageInput(e.target.value.slice(0, 500))}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSendMessage();
            }}
            style={{
              flex: 1,
              padding: '12px 18px',
              borderRadius: 12,
              border: `1px solid ${borderColor}`,
              backgroundColor: inputBg,
              outline: 'none',
              fontSize: '0.875rem',
              color: textPrimary,
            }}
          />
          <button
            onClick={handleSendMessage}
            style={{
              padding: '12px 20px',
              borderRadius: 12,
              border: 'none',
              backgroundColor: '#E11D48',
              color: '#FFFFFF',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
            }}
          >
            <span>Send</span>
            <Send size={15} />
          </button>
        </div>
      </div>
    </div>
  );
};
