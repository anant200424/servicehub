import React from 'react';
import { History, Plus, X, MessageCircle, Trash2, RefreshCw } from 'lucide-react';

export interface ChatbotHistoryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onStartNewChat: () => void;
  conversations: any[];
  isLoadingHistory: boolean;
  currentConversationId?: string | null;
  currentSessionId?: string | null;
  isHindi?: boolean;
  onSelectConversation: (conv: any) => void;
  onDeleteConversation: (convId: string, e: React.MouseEvent) => void;
}

export const ChatbotHistoryDrawer: React.FC<ChatbotHistoryDrawerProps> = ({
  isOpen,
  onClose,
  onStartNewChat,
  conversations,
  isLoadingHistory,
  currentConversationId,
  currentSessionId,
  isHindi,
  onSelectConversation,
  onDeleteConversation,
}) => {
  if (!isOpen) return null;

  return (
    <div
      style={{
        position: 'absolute',
        inset: '54px 0 0 0',
        backgroundColor: 'var(--sh-bg-surface, #FFFFFF)',
        zIndex: 20,
        display: 'flex',
        flexDirection: 'column',
        boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
      }}
    >
      <div
        style={{
          padding: '12px 16px',
          borderBottom: '1px solid var(--sh-border, #EEF2F6)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          backgroundColor: 'var(--sh-bg-canvas, #F8FAFC)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, fontSize: '0.875rem' }}>
          <History size={16} color="#E91E63" />
          <span>Recent Conversations</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <button
            onClick={onStartNewChat}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              fontSize: '0.75rem',
              fontWeight: 700,
              padding: '4px 10px',
              borderRadius: 6,
              border: '1px solid #E91E63',
              backgroundColor: '#FFF5F8',
              color: '#E91E63',
              cursor: 'pointer',
            }}
          >
            <Plus size={12} /> New Chat
          </button>
          <button
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: '#64748B',
              padding: 4,
              borderRadius: 4,
              display: 'flex',
              alignItems: 'center',
            }}
          >
            <X size={16} />
          </button>
        </div>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: 12 }}>
        {isLoadingHistory ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 0', gap: 8, color: '#64748B', fontSize: '0.8125rem' }}>
            <RefreshCw size={16} className="animate-spin" /> Loading past sessions...
          </div>
        ) : conversations.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 20px', color: '#64748B', fontSize: '0.8125rem' }}>
            <MessageCircle size={28} style={{ margin: '0 auto 10px', color: '#CBD5E1' }} />
            <p style={{ margin: 0, fontWeight: 600 }}>No past conversations found</p>
            <p style={{ margin: '4px 0 0', fontSize: '0.75rem', color: '#94A3B8' }}>
              Your conversations are saved automatically per session.
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {conversations.map((conv) => {
              const isCurrent = conv.id === currentConversationId;
              return (
                <div
                  key={conv.id}
                  onClick={() => onSelectConversation(conv)}
                  style={{
                    padding: '10px 12px',
                    borderRadius: 8,
                    border: isCurrent ? '1.5px solid #E91E63' : '1px solid var(--sh-border, #E2E8F0)',
                    backgroundColor: isCurrent ? 'rgba(233, 30, 99, 0.04)' : '#FFFFFF',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 4,
                    transition: 'all 120ms ease',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                    <span
                      style={{
                        fontWeight: isCurrent ? 700 : 600,
                        fontSize: '0.8125rem',
                        color: isCurrent ? '#E91E63' : '#0F172A',
                        lineHeight: 1.3,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                      }}
                    >
                      {conv.title || 'Conversation with Nova'}
                    </span>
                    <button
                      onClick={(e) => onDeleteConversation(conv.id, e)}
                      title="Delete conversation"
                      style={{
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        color: '#94A3B8',
                        padding: 2,
                        display: 'flex',
                        alignItems: 'center',
                        transition: 'color 140ms ease',
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.color = '#EF4444')}
                      onMouseLeave={(e) => (e.currentTarget.style.color = '#94A3B8')}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.72rem', color: '#64748B' }}>
                    <span>
                      {conv.messageCount || 1} messages &bull; {isCurrent ? 'Active now' : 'Click to resume'}
                    </span>
                    <span style={{ fontSize: '0.6875rem', color: '#94A3B8' }}>
                      {new Date(conv.lastMessageAt || conv.createdAt).toLocaleDateString([], {
                        month: 'short',
                        day: 'numeric',
                      })}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
