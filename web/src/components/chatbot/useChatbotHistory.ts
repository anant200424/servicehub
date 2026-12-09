import { useState, useRef } from 'react';
import { apiRequest } from '../../services/apiClient.js';
import { ChatMessage, getWelcomeMessage } from './chatbotTypes';

export interface UseChatbotHistoryProps {
  sessionId: string;
  setSessionId: (id: string) => void;
  language: string;
  setMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
}

export function useChatbotHistory({
  sessionId,
  setSessionId,
  language,
  setMessages,
}: UseChatbotHistoryProps) {
  // History State
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [historyConversations, setHistoryConversations] = useState<any[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);

  // Document Ingestion Modal State
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [selectedUploadFile, setSelectedUploadFile] = useState<File | null>(null);
  const [uploadCategory, setUploadCategory] = useState('KNOWLEDGE_BASE');
  const [isUploadingDoc, setIsUploadingDoc] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadSuccessInfo, setUploadSuccessInfo] = useState<any | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchHistory = async () => {
    setIsLoadingHistory(true);
    try {
      let storedSessions: string[] = [];
      try {
        const raw = localStorage.getItem('sh_chat_known_sessions');
        if (raw) storedSessions = JSON.parse(raw);
      } catch {}
      if (sessionId && !storedSessions.includes(sessionId)) {
        storedSessions.push(sessionId);
      }

      const params = new URLSearchParams();
      if (sessionId) params.set('sessionId', sessionId);
      if (storedSessions.length > 0) params.set('sessionIds', storedSessions.join(','));

      const res = await apiRequest(`/chat/conversations?${params.toString()}`);
      if (res.success && res.data) {
        setHistoryConversations(res.data);
      }
    } catch (e) {
      console.warn('[ChatbotWidget] Failed to fetch history:', e);
    } finally {
      setIsLoadingHistory(false);
    }
  };

  const handleOpenHistory = () => {
    setIsHistoryOpen(true);
    fetchHistory();
  };

  const handleSelectConversation = async (conv: any) => {
    try {
      const res = await apiRequest(`/chat/conversations/${conv._id || conv.id}`);
      if (res.success && res.data?.messages) {
        const loaded: ChatMessage[] = res.data.messages.map((m: any) => ({
          id: m._id || m.id,
          sender: m.role === 'user' ? 'user' : 'bot',
          text: m.content,
          timestamp: new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          actions: m.actions,
          sources: m.sources,
          route: m.route,
          latencyMs: m.latencyMs,
          confirmationCard: m.confirmationCard,
          bookingCard: m.bookingCard,
          paymentCard: m.paymentCard,
          serviceCard: m.serviceCard,
          authPromptCard: m.authPromptCard,
          bookingWorkflowCard: m.bookingWorkflowCard,
        }));
        setMessages(loaded.length > 0 ? loaded : [getWelcomeMessage(language)]);
        if (conv.sessionId) {
          setSessionId(conv.sessionId);
          sessionStorage.setItem('sh_chat_session_id', conv.sessionId);
        }
        setIsHistoryOpen(false);
      }
    } catch (e) {
      console.warn('[ChatbotWidget] Failed to load conversation messages:', e);
    }
  };

  const handleDeleteConversation = async (convId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await apiRequest(`/chat/conversations/${convId}`, { method: 'DELETE' });
      setHistoryConversations((prev) => prev.filter((c) => (c._id || c.id) !== convId));
    } catch (err) {
      console.warn('[ChatbotWidget] Failed to delete conversation:', err);
    }
  };

  const handleStartNewChat = () => {
    const newId = `sess_${Math.random().toString(36).substring(2, 10)}_${Date.now()}`;
    sessionStorage.setItem('sh_chat_session_id', newId);
    setSessionId(newId);

    // Save to known sessions list
    try {
      const raw = localStorage.getItem('sh_chat_known_sessions');
      const list: string[] = raw ? JSON.parse(raw) : [];
      if (!list.includes(newId)) {
        list.unshift(newId);
        localStorage.setItem('sh_chat_known_sessions', JSON.stringify(list.slice(0, 30)));
      }
    } catch {}

    setMessages([getWelcomeMessage(language)]);
    setIsHistoryOpen(false);
  };

  const handleDocUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUploadFile) return;

    setIsUploadingDoc(true);
    setUploadError(null);
    setUploadSuccessInfo(null);

    try {
      const formData = new FormData();
      formData.append('file', selectedUploadFile);
      formData.append('category', uploadCategory);

      const token = sessionStorage.getItem('sh_token') || localStorage.getItem('sh_token');
      const apiHost = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');
      const uploadUrl = apiHost ? `${apiHost}/api/chatbot/knowledge/upload` : '/api/chatbot/knowledge/upload';
      const response = await fetch(uploadUrl, {
        method: 'POST',
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: formData,
      });

      const data = await response.json();
      if (data.success && data.data) {
        setUploadSuccessInfo(data.data);
        const chunkCount = data.data.chunkCount || 1;
        const confirmMsg: ChatMessage = {
          id: `bot-upload-${Date.now()}`,
          sender: 'bot',
          text: `📄 **Document Indexed Successfully!**\n\n• **File**: \`${selectedUploadFile.name}\`\n• **Format**: ${data.data.sourceType || 'PDF/TXT'}\n• **Knowledge Chunks**: ${chunkCount} embedded in Knowledge Base\n• **Status**: \`INDEXED\`\n\nYou can now ask any question relating to this document and I will cite verified information from it!`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          route: 'RAG_INGESTION_CONFIRM',
        };
        setMessages((prev) => [...prev, confirmMsg]);
        setTimeout(() => {
          setIsUploadModalOpen(false);
          setSelectedUploadFile(null);
          setUploadSuccessInfo(null);
        }, 1600);
      } else {
        setUploadError(data.error?.message || 'Document upload failed. Make sure you are logged in as an Administrator.');
      }
    } catch (err: any) {
      setUploadError(err.message || 'Network error during upload');
    } finally {
      setIsUploadingDoc(false);
    }
  };

  return {
    isHistoryOpen,
    setIsHistoryOpen,
    historyConversations,
    isLoadingHistory,
    isUploadModalOpen,
    setIsUploadModalOpen,
    selectedUploadFile,
    setSelectedUploadFile,
    uploadCategory,
    setUploadCategory,
    isUploadingDoc,
    uploadError,
    setUploadError,
    uploadSuccessInfo,
    fileInputRef,
    handleOpenHistory,
    handleSelectConversation,
    handleDeleteConversation,
    handleStartNewChat,
    handleDocUploadSubmit,
  };
}
