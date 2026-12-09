import React, { useState, useRef, useEffect } from 'react';
import { ActionButton } from './chatbotKnowledge.js';
import { useAuth } from '../../context/AuthContext.js';
import { useThemeLanguage } from '../../context/ThemeLanguageContext.js';
import { InteractivePaymentModal } from '../payment/InteractivePaymentModal.js';
import { NovaLauncher } from './NovaLauncher.js';
import {
  ConfirmationCardData,
  BookingCardData,
  PaymentCardData,
  ServiceCardData,
  AuthPromptCardData,
  BookingWorkflowCardData,
  ChatMessage,
  IN_CHAT_SERVICES,
  getWelcomeMessage,
} from './chatbotTypes';
import { ChatbotHeader } from './ChatbotHeader';
import { ChatbotHistoryDrawer } from './modals/ChatbotHistoryDrawer';
import { ChatbotDocUploadModal } from './modals/ChatbotDocUploadModal';
import { ChatbotServicesSheet } from './modals/ChatbotServicesSheet';
import { ChatbotMessagesList } from './ChatbotMessagesList';
import { ChatbotInputBar } from './ChatbotInputBar';
import { useChatbotVoice } from './useChatbotVoice';
import { useChatbotHistory } from './useChatbotHistory';
import { useChatbotBookings } from './useChatbotBookings';
import { useChatbotPipeline } from './useChatbotPipeline';

export type {
  ConfirmationCardData,
  BookingCardData,
  PaymentCardData,
  ServiceCardData,
  AuthPromptCardData,
  BookingWorkflowCardData,
  ChatMessage,
};
export { IN_CHAT_SERVICES, formatCleanSourceTitle } from './chatbotTypes';

export interface ChatbotWidgetProps {
  onNavigate?: (route: string, params?: any) => void;
  isDocked?: boolean;
  onToggleDocked?: () => void;
  onSetDocked?: (docked: boolean) => void;
}

export const ChatbotWidget: React.FC<ChatbotWidgetProps> = ({
  onNavigate,
  isDocked = false,
  onToggleDocked,
  onSetDocked,
}) => {
  const { language, t } = useThemeLanguage();

  // 3-Mode Assistant Language: 'auto' | 'hi' | 'en'
  const [novaLangMode, setNovaLangMode] = useState<'auto' | 'hi' | 'en'>(() => {
    const saved = localStorage.getItem('sh_nova_lang_mode');
    if (saved === 'hi' || saved === 'en' || saved === 'auto') return saved;
    return 'auto';
  });

  const [detectedLang, setDetectedLang] = useState<'hi' | 'en'>(() => {
    return language === 'hi' ? 'hi' : 'en';
  });

  const effectiveLanguage: 'hi' | 'en' =
    novaLangMode === 'hi'
      ? 'hi'
      : novaLangMode === 'en'
      ? 'en'
      : detectedLang;

  const isHindi = effectiveLanguage === 'hi';

  const [isOpen, setIsOpen] = useState(false);
  const [isMaximized, setIsMaximized] = useState(false);
  const [showTeaser, setShowTeaser] = useState(true);
  const [messages, setMessages] = useState<ChatMessage[]>(() => [getWelcomeMessage(effectiveLanguage)]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [typingStatusText, setTypingStatusText] = useState('');
  const [unreadCount, setUnreadCount] = useState(0);
  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);

  // Tarika 2 (In-Chat Sheet) State
  const [inChatSheet, setInChatSheet] = useState<'NONE' | 'SERVICES_CATALOG' | 'ADDRESSES'>('NONE');
  const [drawerCategory, setDrawerCategory] = useState<string>('all');
  const [drawerSearch, setDrawerSearch] = useState<string>('');

  // Window Size State for Responsive Dimensions
  const [windowSize, setWindowSize] = useState<'normal' | 'tall' | 'wide'>('normal');
  const [isMinimized, setIsMinimized] = useState(false);
  const moreMenuRef = useRef<HTMLDivElement>(null);
  const moreBtnRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const chatWindowRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const [sessionId, setSessionId] = useState<string>(() => {
    const existing = sessionStorage.getItem('sh_chat_session_id');
    if (existing) return existing;
    const newId = `sess_${Math.random().toString(36).substring(2, 10)}_${Date.now()}`;
    sessionStorage.setItem('sh_chat_session_id', newId);
    return newId;
  });

  const { user, isAuthenticated } = useAuth();
  const isAdmin = user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN';

  // Ref to hold handleSend for use in useChatbotVoice
  const handleSendRef = useRef<(text: string) => void>(() => {});

  // Enterprise Voice Input & Output Custom Hook
  const {
    voiceState,
    setVoiceState,
    interimTranscript,
    voiceErrorMsg,
    setVoiceErrorMsg,
    isVoiceMuted,
    setIsVoiceMuted,
    speakingMessageId,
    isSpeakingPaused,
    speechLang,
    toggleSpeechLang,
    speakMessage,
    pauseSpeaking,
    resumeSpeaking,
    stopSpeaking,
    startListening,
    stopListening,
    cancelListening,
  } = useChatbotVoice({
    onSend: (txt) => handleSendRef.current(txt),
    language: effectiveLanguage,
  });

  // History & Upload Logic Hook
  const {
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
  } = useChatbotHistory({
    sessionId,
    setSessionId,
    language: effectiveLanguage,
    setMessages,
  });

  // Bookings & Escrow Payments Hook
  const {
    activePaymentModalData,
    setActivePaymentModalData,
    handleConfirmBooking,
    handleConfirmAction,
    handleOpenPaymentModal,
    handlePaymentSuccess,
    handleResetChat,
  } = useChatbotBookings({
    language: effectiveLanguage,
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
  });

  // RAG & NLP Dispatch Pipeline Hook
  const { handleSend } = useChatbotPipeline({
    language: effectiveLanguage,
    sessionId,
    user,
    isAdmin,
    isVoiceMuted,
    speakMessage,
    messages,
    setMessages,
    setIsTyping,
    setTypingStatusText,
    setInputValue,
    inputRef,
    setInChatSheet,
    isOpen,
    setUnreadCount,
  });

  // Keep handleSendRef updated
  handleSendRef.current = handleSend;

  // Keep widget open if Co-Pilot is docked (Tarika 3)
  useEffect(() => {
    if (isDocked) {
      setIsOpen(true);
      setIsMaximized(false);
    }
  }, [isDocked]);

  const DRAWER_CATEGORIES = [
    { id: 'all', label: isHindi ? 'सभी' : 'All', icon: '✨' },
    { id: 'plumbing', label: isHindi ? 'प्लम्बिंग' : 'Plumbing', icon: '🚿' },
    { id: 'electrician', label: isHindi ? 'इलेक्ट्रिशियन' : 'Electrician', icon: '⚡' },
    { id: 'ac-repair', label: isHindi ? 'एसी रिपेयर' : 'AC Repair', icon: '❄️' },
    { id: 'cleaning', label: isHindi ? 'डीप क्लीनिंग' : 'Cleaning', icon: '🧹' },
    { id: 'appliances', label: isHindi ? 'अप्लायंसेज' : 'Appliances', icon: '🔌' },
  ];

  const filteredDrawerServices = IN_CHAT_SERVICES.filter((s) => {
    const matchesCat = drawerCategory === 'all' || s.category === drawerCategory;
    const matchesSearch =
      !drawerSearch.trim() ||
      s.name.toLowerCase().includes(drawerSearch.toLowerCase()) ||
      s.nameHi.includes(drawerSearch) ||
      s.desc.toLowerCase().includes(drawerSearch.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const handleSelectServiceFromDrawer = (svc: typeof IN_CHAT_SERVICES[0]) => {
    setInChatSheet('NONE');
    handleSend(isHindi ? `${svc.name} बुक कर दो` : `Book ${svc.name}`);
  };

  const handleOpenCatalogCopilot = () => {
    setInChatSheet('NONE');
    if (onSetDocked) {
      onSetDocked(true);
    }
    if (onNavigate) {
      onNavigate('services', { category: drawerCategory !== 'all' ? drawerCategory : undefined });
    }
    const dockBotMsg: ChatMessage = {
      id: `b-dock-${Date.now()}`,
      sender: 'bot',
      text: isHindi
        ? '🚀 **Enterprise Co-Pilot मोड सक्रिय!**\nमैंने आपके लिए बाईं तरफ संपूर्ण **Service Catalog** खोल दिया है। आप वहां से फ़िल्टर कर सकते हैं या मुझसे यहीं चैट में सवाल पूछ सकते हैं।'
        : "🚀 **Enterprise Co-Pilot Mode Active!**\nI've opened the full **Service Catalog** side-by-side on the left. You can apply filters there while continuing our chat right here.",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setMessages((prev) => [...prev, dockBotMsg]);
  };

  // Sync detected language if app language changes while in auto mode
  useEffect(() => {
    if (novaLangMode === 'auto') {
      setDetectedLang(language === 'hi' ? 'hi' : 'en');
    }
  }, [language, novaLangMode]);

  // Sync welcome message if language changes before conversation begins
  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 1 && prev[0].id === 'welcome-msg') {
        return [getWelcomeMessage(effectiveLanguage)];
      }
      return prev;
    });
  }, [effectiveLanguage]);

  // Global event listener for Nova resume after login / registration
  useEffect(() => {
    const handleResumeNova = (e: any) => {
      const detail = e.detail;
      if (!detail) return;
      setIsOpen(true);
      const isHi = effectiveLanguage === 'hi';
      const serviceTitle = detail.serviceName || 'सेवा';
      const resumeBotMsg: ChatMessage = {
        id: `resume-${Date.now()}`,
        sender: 'bot',
        text: isHi
          ? `🎉 **Welcome back!** आपकी **${serviceTitle}** Booking जारी रखते हैं।`
          : `🎉 **Welcome back!** Let's continue your booking for **${serviceTitle}**.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, resumeBotMsg]);

      // Automatically query the real booking flow for this service
      setTimeout(() => {
        handleSend(isHi ? `${serviceTitle} बुक कर दो` : `Book ${serviceTitle}`);
      }, 200);
    };

    const handleOpenNova = () => {
      setIsOpen(true);
    };

    window.addEventListener('servicehub-resume-nova-booking', handleResumeNova);
    window.addEventListener('open-servicehub-chatbot', handleOpenNova);
    return () => {
      window.removeEventListener('servicehub-resume-nova-booking', handleResumeNova);
      window.removeEventListener('open-servicehub-chatbot', handleOpenNova);
    };
  }, [effectiveLanguage]);

  const handleServiceCardView = (serviceId: string) => {
    if (onNavigate) {
      onNavigate('service-detail', { id: serviceId });
    }
  };

  const handleServiceCardBook = (card: ServiceCardData) => {
    if (!isAuthenticated) {
      sessionStorage.setItem(
        'servicehub_pending_booking',
        JSON.stringify({
          fromNova: true,
          serviceId: card.serviceId,
          serviceName: card.name,
        })
      );
      const isHi = effectiveLanguage === 'hi';
      const authMsg: ChatMessage = {
        id: `auth-prompt-${Date.now()}`,
        sender: 'bot',
        text: isHi
          ? `**${card.name}** की Booking जारी रखने के लिए पहले Login करें। आपकी selected service सुरक्षित रहेगी।`
          : `Please login to continue your booking for **${card.name}**. Your selected service will be preserved.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        authPromptCard: {
          title: isHi ? 'लॉगिन आवश्यक है' : 'Login Required',
          message: isHi
            ? 'Booking जारी रखने के लिए पहले Login करें। आपकी selected service सुरक्षित रहेगी।'
            : 'Please login to continue booking. Your selected service will be preserved.',
          serviceId: card.serviceId,
          serviceName: card.name,
        },
      };
      setMessages((prev) => [...prev, authMsg]);
      return;
    }

    const isHi = effectiveLanguage === 'hi';
    handleSend(isHi ? `${card.name} बुक कर दो` : `Book ${card.name}`);
  };

  const handleAuthLogin = (card: AuthPromptCardData) => {
    sessionStorage.setItem(
      'servicehub_pending_booking',
      JSON.stringify({
        fromNova: true,
        serviceId: card.serviceId,
        serviceName: card.serviceName,
      })
    );
    onNavigate?.('login');
  };

  const handleAuthSignup = (card: AuthPromptCardData) => {
    sessionStorage.setItem(
      'servicehub_pending_booking',
      JSON.stringify({
        fromNova: true,
        serviceId: card.serviceId,
        serviceName: card.serviceName,
      })
    );
    onNavigate?.('signup');
  };

  const handleContinueBookingFullPage = (details: {
    serviceId: string;
    date: string;
    slot: string;
    addressId?: string;
  }) => {
    // Tarika 3: Enterprise Co-Pilot Docked Split-Screen Mode
    if (onSetDocked) {
      onSetDocked(true);
    }
    onNavigate?.('booking-flow', {
      serviceId: details.serviceId,
      scheduledDate: details.date,
      scheduledTimeSlot: details.slot,
      addressId: details.addressId,
    });
    const isHi = effectiveLanguage === 'hi';
    const dockBotMsg: ChatMessage = {
      id: `b-dock-${Date.now()}`,
      sender: 'bot',
      text: isHi
        ? `🚀 **Enterprise Co-Pilot मोड सक्रिय!**\nमैंने आपके लिए बाईं तरफ पूरा **Booking Page** खोल दिया है। आप वहां बची हुई जानकारी देख सकते हैं या मुझसे यहीं चैट में सवाल पूछ सकते हैं!`
        : `🚀 **Enterprise Co-Pilot Mode Active!**\nI have opened the full **Booking Page** side-by-side on the left. You can finish booking details there while continuing our chat right here!`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setMessages((prev) => [...prev, dockBotMsg]);
  };

  // Auto-scroll to bottom of messages
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
      setUnreadCount(0);
    }
  }, [messages, isOpen]);

  // AUTO-FOCUS ON OPEN
  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        inputRef.current?.focus();
      }, 60);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  // AUTO-TYPE & KEYBOARD CAPTURE
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      const activeEl = document.activeElement as HTMLElement | null;
      const isOutsideInput =
        activeEl &&
        (activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA' || activeEl.tagName === 'SELECT') &&
        activeEl !== inputRef.current;

      if (isOutsideInput) return;

      if (isOpen) {
        if (e.key === 'Escape') {
          e.preventDefault();
          if (isMaximized) {
            setIsMaximized(false);
          } else {
            setIsOpen(false);
          }
          return;
        }

        if (e.altKey && (e.key === 'm' || e.key === 'M')) {
          e.preventDefault();
          setIsMaximized((prev) => !prev);
          return;
        }

        if (document.activeElement !== inputRef.current) {
          if (e.key.length === 1 && !e.ctrlKey && !e.altKey && !e.metaKey) {
            inputRef.current?.focus();
            setInputValue((prev) => prev + e.key);
            e.preventDefault();
          } else if (e.key === 'Backspace') {
            inputRef.current?.focus();
            setInputValue((prev) => prev.slice(0, -1));
            e.preventDefault();
          }
        }
      } else {
        if ((e.key === '/' || (e.altKey && (e.key === 'c' || e.key === 'C'))) && !isOutsideInput) {
          e.preventDefault();
          setIsOpen(true);
          setTimeout(() => inputRef.current?.focus(), 80);
        }
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [isOpen, isMaximized]);

  // CUSTOM EVENT LISTENER: Allows any search bar or button across the app to open the chatbot
  useEffect(() => {
    const handleOpenEvent = (e: Event) => {
      const customEvent = e as CustomEvent<{ query?: string; autoSend?: boolean }>;
      setIsOpen(true);
      const query = customEvent.detail?.query || '';
      if (query) {
        if (customEvent.detail?.autoSend) {
          handleSend(query);
        } else {
          setInputValue(query);
        }
      }
      setTimeout(() => inputRef.current?.focus(), 80);
    };

    window.addEventListener('open-servicehub-chatbot', handleOpenEvent);
    return () => window.removeEventListener('open-servicehub-chatbot', handleOpenEvent);
  }, [handleSend]);

  // WINDOW CLICK HANDLER
  const handleWindowClick = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    if (target.closest('button') || target.closest('a') || target.closest('input')) {
      return;
    }
    inputRef.current?.focus();
  };

  const handleActionClick = (action: ActionButton) => {
    if (action.actionType === 'external') {
      window.dispatchEvent(new CustomEvent('open-help-modal'));
      return;
    }

    if (action.route) {
      const isBigTask =
        [
          'customer-bookings',
          'my-bookings',
          'bookings',
          'booking-flow',
          'book',
          'customer-dashboard',
          'dashboard',
          'admin-dashboard',
          'admin',
          'provider-dashboard',
          'provider',
        ].includes(action.route) ||
        action.route.startsWith('admin-') ||
        action.route.startsWith('provider-');

      if (isBigTask) {
        if (onSetDocked) {
          onSetDocked(true);
        }
        if (onNavigate) {
          onNavigate(action.route, action.params);
        }
        const isHi = effectiveLanguage === 'hi';
        const dockBotMsg: ChatMessage = {
          id: `b-dock-${Date.now()}`,
          sender: 'bot',
          text: isHi
            ? `🚀 **Enterprise Co-Pilot मोड सक्रिय!**\nमैंने आपके लिए बाईं तरफ **${action.label}** खोल दिया है। आप वहां पूरा दृश्य देख सकते हैं और मुझसे यहीं बातचीत जारी रख सकते हैं।`
            : `🚀 **Enterprise Co-Pilot Mode Active!**\nI have opened **${action.label}** side-by-side in split-screen view on the left. You can manage everything there while continuing our chat right here.`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        setMessages((prev) => [...prev, dockBotMsg]);
        return;
      }

      if (action.route === 'services_catalog_drawer') {
        const cat = action.params?.category || 'all';
        setDrawerCategory(cat);
        setInChatSheet('SERVICES_CATALOG');
        return;
      }

      if (action.route === 'services' || action.route === 'categories') {
        const cat = action.params?.category || '';
        // Real production assistant: Send conversational query to Nova to respond inline with service cards
        const queryText = action.query || action.label || (cat ? `${cat} services` : 'services');
        handleSend(queryText);
        return;
      }

      if (onNavigate) {
        onNavigate(action.route, action.params);
      }
      return;
    }

    if (action.query) {
      handleSend(action.query);
    }
  };

  return (
    <>
      {/* Reusable, Accessible Nova Floating Launcher */}
      <NovaLauncher
        isOpen={isOpen}
        unreadCount={unreadCount}
        language={effectiveLanguage}
        showTeaser={showTeaser}
        onOpen={() => {
          setIsOpen(true);
          setTimeout(() => inputRef.current?.focus(), 80);
        }}
        onDismissTeaser={() => setShowTeaser(false)}
      />

      {/* Dimmed Blurred Backdrop when Chatbot is Centered/Maximized */}
      {isOpen && isMaximized && !isDocked && (
        <div
          className="sh-chatbot-backdrop"
          onClick={() => setIsMaximized(false)}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.65)',
            backdropFilter: 'blur(6px)',
            WebkitBackdropFilter: 'blur(6px)',
            zIndex: 998,
          }}
          title="Click to minimize window"
        />
      )}

      {/* Chatbot Window */}
      {isOpen && (
        <div
          ref={chatWindowRef}
          className={`sh-chatbot-window ${isMaximized ? 'sh-maximized' : ''} ${isDocked ? 'sh-docked' : ''}`}
          onClick={handleWindowClick}
          style={{
            display: 'flex',
            flexDirection: 'column',
            backgroundColor: 'var(--sh-bg-surface, #FFFFFF)',
            color: 'var(--sh-text-primary, #0F172A)',
          }}
        >
          {/* Header */}
          <ChatbotHeader
            isHindi={isHindi}
            language={effectiveLanguage}
            setLanguage={(lang) => {
              if (lang === 'auto' || lang === 'en' || lang === 'hi') {
                setNovaLangMode(lang);
              }
              if (lang === 'en' || lang === 'hi') {
                setDetectedLang(lang);
              }
              localStorage.setItem('sh_nova_lang_mode', lang);
            }}
            novaLangMode={novaLangMode}
            setNovaLangMode={setNovaLangMode}
            setDetectedLang={setDetectedLang}
            isVoiceMuted={isVoiceMuted}
            setIsVoiceMuted={setIsVoiceMuted}
            isDocked={isDocked}
            onToggleDocked={onToggleDocked}
            onSetDocked={onSetDocked}
            setInChatSheet={setInChatSheet}
            isMoreMenuOpen={isMoreMenuOpen}
            setIsMoreMenuOpen={setIsMoreMenuOpen}
            moreMenuRef={moreMenuRef}
            moreBtnRef={moreBtnRef}
            isAdmin={isAdmin}
            onOpenUploadModal={() => setIsUploadModalOpen(true)}
            onOpenHistory={handleOpenHistory}
            onResetChat={handleResetChat}
            windowSize={windowSize}
            setWindowSize={setWindowSize}
            isMinimized={isMinimized}
            setIsMinimized={setIsMinimized}
            isMaximized={isMaximized}
            setIsMaximized={setIsMaximized}
            onClose={() => setIsOpen(false)}
          />

          {/* Overlay 1: Recent Chat History Drawer */}
          <ChatbotHistoryDrawer
            isOpen={isHistoryOpen}
            onClose={() => setIsHistoryOpen(false)}
            isHindi={isHindi}
            isLoadingHistory={isLoadingHistory}
            conversations={historyConversations}
            currentSessionId={sessionId}
            onSelectConversation={handleSelectConversation}
            onDeleteConversation={handleDeleteConversation}
            onStartNewChat={handleStartNewChat}
          />

          {/* Overlay 2: Document Ingestion Modal */}
          <ChatbotDocUploadModal
            isOpen={isUploadModalOpen}
            onClose={() => {
              setIsUploadModalOpen(false);
              setSelectedUploadFile(null);
              setUploadError(null);
            }}
            isHindi={isHindi}
            fileInputRef={fileInputRef}
            selectedUploadFile={selectedUploadFile}
            setSelectedUploadFile={setSelectedUploadFile}
            uploadCategory={uploadCategory}
            setUploadCategory={setUploadCategory}
            isUploadingDoc={isUploadingDoc}
            uploadError={uploadError}
            uploadSuccessInfo={uploadSuccessInfo}
            onSubmit={handleDocUploadSubmit}
          />

          {/* Messages Feed */}
          <ChatbotMessagesList
            messages={messages}
            language={effectiveLanguage}
            isHindi={isHindi}
            speakingMessageId={speakingMessageId}
            isSpeakingPaused={isSpeakingPaused}
            isVoiceMuted={isVoiceMuted}
            speakMessage={speakMessage}
            pauseSpeaking={pauseSpeaking}
            resumeSpeaking={resumeSpeaking}
            stopSpeaking={stopSpeaking}
            onActionClick={handleActionClick}
            onConfirmAction={handleConfirmAction}
            onConfirmBooking={handleConfirmBooking}
            onOpenPaymentModal={handleOpenPaymentModal}
            onServiceCardView={handleServiceCardView}
            onServiceCardBook={handleServiceCardBook}
            onAuthLogin={handleAuthLogin}
            onAuthSignup={handleAuthSignup}
            onContinueBookingFullPage={handleContinueBookingFullPage}
            isTyping={isTyping}
            typingStatusText={typingStatusText}
            t={t}
            messagesEndRef={messagesEndRef}
          />

          {/* Input & Voice Controls */}
          <ChatbotInputBar
            isHindi={isHindi}
            onSend={handleSend}
            voiceState={voiceState}
            setVoiceState={setVoiceState}
            interimTranscript={interimTranscript}
            stopListening={stopListening}
            startListening={startListening}
            cancelListening={cancelListening}
            speechLang={speechLang}
            toggleSpeechLang={toggleSpeechLang}
            voiceError={voiceErrorMsg}
            setVoiceError={setVoiceErrorMsg}
            onOpenUploadModal={() => setIsUploadModalOpen(true)}
            inputRef={inputRef}
            inputValue={inputValue}
            setInputValue={setInputValue}
            novaLangMode={novaLangMode}
            setNovaLangMode={setNovaLangMode}
            setDetectedLang={setDetectedLang}
            t={t}
          />

          {/* Tarika 2: In-Chat Slide-Up Mini Drawer / Sheet */}
          <ChatbotServicesSheet
            isOpen={inChatSheet === 'SERVICES_CATALOG'}
            onClose={() => setInChatSheet('NONE')}
            isHindi={isHindi}
            drawerSearch={drawerSearch}
            setDrawerSearch={setDrawerSearch}
            drawerCategory={drawerCategory}
            setDrawerCategory={setDrawerCategory}
            drawerCategories={DRAWER_CATEGORIES}
            filteredDrawerServices={filteredDrawerServices}
            onSelectService={handleSelectServiceFromDrawer}
            onOpenCatalogCopilot={handleOpenCatalogCopilot}
          />
        </div>
      )}

      {/* Interactive Escrow Payment Modal */}
      {activePaymentModalData && (
        <InteractivePaymentModal
          isOpen={Boolean(activePaymentModalData)}
          onClose={() => setActivePaymentModalData(null)}
          booking={activePaymentModalData}
          onPaymentSuccess={handlePaymentSuccess}
        />
      )}
    </>
  );
};
