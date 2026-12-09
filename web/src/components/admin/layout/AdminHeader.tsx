import React, { useRef, useEffect } from 'react';
import {
  Menu,
  ArrowLeft,
  Bell,
  Globe,
  Sun,
  Moon,
  ChevronDown,
  RefreshCw,
  Download,
} from 'lucide-react';
import { AdminHeaderSearch } from './AdminHeaderSearch';
import { AdminHeaderProfilePopover } from './AdminHeaderProfilePopover';
import { EnterpriseNotificationDropdown } from './EnterpriseNotificationDropdown.js';

export interface AdminHeaderProps {
  activeTab: string;
  setActiveTab: (tab: any) => void;
  isSidebarCollapsed: boolean;
  setIsSidebarCollapsed: (v: boolean | ((prev: boolean) => boolean)) => void;
  setIsMobileDrawerOpen: (open: boolean) => void;
  getTabTitle: () => string;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  isSearching: boolean;
  searchResults: any[];
  searchDropdownOpen: boolean;
  setSearchDropdownOpen: (open: boolean) => void;
  language: string;
  setLanguage: (lang: string) => void;
  isDark: boolean;
  toggleTheme: () => void;
  notifications: any[];
  unreadNotificationsCount: number;
  isNotificationOpen: boolean;
  setIsNotificationOpen: (open: boolean) => void;
  handleMarkAllNotificationsRead: () => void;
  isRefreshing: boolean;
  refreshCurrentTab: () => void;
  onOpenExportModal?: () => void;
  setIsAdminProfileModalOpen: (open: boolean) => void;
  user: any;
  onLogout: () => void;
  onSelectSearchResult?: (item: any) => void;
  isProfileDropdownOpen?: boolean;
  setIsProfileDropdownOpen?: (open: boolean) => void;
}

export const AdminHeader: React.FC<AdminHeaderProps> = ({
  activeTab,
  setActiveTab,
  isSidebarCollapsed,
  setIsSidebarCollapsed,
  setIsMobileDrawerOpen,
  getTabTitle,
  searchQuery,
  setSearchQuery,
  isSearching,
  searchResults,
  searchDropdownOpen,
  setSearchDropdownOpen,
  language,
  setLanguage,
  isDark,
  toggleTheme,
  notifications,
  unreadNotificationsCount,
  isNotificationOpen,
  setIsNotificationOpen,
  handleMarkAllNotificationsRead,
  isRefreshing,
  refreshCurrentTab,
  onOpenExportModal,
  setIsAdminProfileModalOpen,
  user,
  onLogout,
  onSelectSearchResult,
}) => {
  const [isAdminProfileMenuOpen, setIsAdminProfileMenuOpen] = React.useState(false);
  const adminProfileTriggerRef = useRef<HTMLDivElement>(null);
  const adminProfileMenuRef = useRef<HTMLDivElement>(null);
  const [isSearchOpen, setIsSearchOpen] = React.useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const toggleLanguage = () => {
    setLanguage(language === 'en' ? 'hi' : 'en');
  };
  const theme = isDark ? 'dark' : 'light';
  const handleLogout = onLogout;

  const setBookingsPage = (page: any) => {};
  const setUsersPage = (page: any) => {};
  const setProvidersPage = (page: any) => {};
  const setServicesPage = (page: any) => {};
  const setAuditPage = (page: any) => {};

  const searchContainerRef = useRef<HTMLDivElement>(null);
  const notificationContainerRef = useRef<HTMLDivElement>(null);
  const [profileDropdownOpen, setProfileDropdownOpen] = React.useState(false);
  const profileDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target as Node)) {
        setSearchDropdownOpen(false);
      }
      if (notificationContainerRef.current && !notificationContainerRef.current.contains(e.target as Node)) {
        setIsNotificationOpen(false);
      }
      if (profileDropdownRef.current && !profileDropdownRef.current.contains(e.target as Node)) {
        setProfileDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [setSearchDropdownOpen, setIsNotificationOpen]);

  return (
        <header className="sh-dashboard-header" style={{ backgroundColor: isDark ? '#0B1120' : '#FFFFFF', borderBottom: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #E9ECF1', height: 48 }}>
          {/* Left Title & Back Navigation */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
            {/* 3-Line Menu / Sidebar Toggle (Desktop & Mobile) */}
            <button
              type="button"
              className={`sh-dashboard-hamburger ${!isSidebarCollapsed ? 'sh-desktop-hide-when-expanded' : ''}`}
              onClick={() => {
                if (typeof window !== 'undefined' && window.innerWidth < 1024) {
                  setIsMobileDrawerOpen(true);
                } else {
                  setIsSidebarCollapsed((prev) => !prev);
                }
              }}
              aria-label={isSidebarCollapsed ? (language === 'hi' ? 'साइडबार विस्तृत करें' : 'Expand navigation sidebar') : (language === 'hi' ? 'साइडबार संक्षिप्त करें' : 'Collapse navigation sidebar')}
              title={isSidebarCollapsed ? (language === 'hi' ? 'साइडबार विस्तृत करें' : 'Expand navigation sidebar') : (language === 'hi' ? 'साइडबार संक्षिप्त करें' : 'Collapse navigation sidebar')}
            >
              <Menu size={20} />
            </button>

            {activeTab !== 'METRICS' && (
              <button
                type="button"
                onClick={() => setActiveTab('METRICS')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '7px 12px',
                  borderRadius: 8,
                  border: isDark ? '1px solid rgba(255, 255, 255, 0.12)' : '1px solid #E9ECF1',
                  backgroundColor: isDark ? 'rgba(255, 255, 255, 0.06)' : '#F8FAFC',
                  color: isDark ? '#F1F5F9' : '#172033',
                  fontWeight: 700,
                  fontSize: '0.8125rem',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                  flexShrink: 0,
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = isDark ? 'rgba(233, 30, 99, 0.2)' : '#FFF1F5';
                  e.currentTarget.style.color = isDark ? '#F48FB1' : '#E91E63';
                  e.currentTarget.style.borderColor = isDark ? 'rgba(233, 30, 99, 0.4)' : '#F8BBD0';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = isDark ? 'rgba(255, 255, 255, 0.06)' : '#F8FAFC';
                  e.currentTarget.style.color = isDark ? '#F1F5F9' : '#172033';
                  e.currentTarget.style.borderColor = isDark ? 'rgba(255, 255, 255, 0.12)' : '#E9ECF1';
                }}
              >
                <ArrowLeft size={15} />
                <span>{language === 'hi' ? 'वापस' : 'Back'}</span>
              </button>
            )}

            <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
              <span
                className="sh-admin-console-title"
                style={{
                  fontSize: '0.95rem',
                  fontWeight: 700,
                  color: isDark ? '#F8FAFC' : '#0F172A',
                  letterSpacing: '-0.02em',
                  whiteSpace: 'nowrap',
                }}
              >
                {getTabTitle()}
              </span>
            </div>
          </div>

          {/* Right Header Controls (Search, Bell, Admin Profile, Language & Theme) */}
          <div className="sh-admin-header-right" style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            {/* Enterprise Global Search & Command Palette Container */}
            <AdminHeaderSearch
              searchContainerRef={searchContainerRef}
              searchInputRef={searchInputRef}
              isDark={isDark}
              isSearchOpen={isSearchOpen}
              setIsSearchOpen={setIsSearchOpen}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              language={language}
              searchResults={searchResults}
              setBookingsPage={setBookingsPage}
              setUsersPage={setUsersPage}
              setProvidersPage={setProvidersPage}
              setServicesPage={setServicesPage}
              setAuditPage={setAuditPage}
              setActiveTab={setActiveTab}
            />

            {/* Notification Bell with Enterprise Dropdown */}
            <div
              ref={notificationContainerRef}
              style={{ position: 'relative' }}
            >
              <div
                onClick={() => setIsNotificationOpen(!isNotificationOpen)}
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 8,
                  border: isDark ? '1px solid #1E293B' : '1px solid #E2E8F0',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: isNotificationOpen ? '#E11D48' : (isDark ? '#94A3B8' : '#64748B'),
                  backgroundColor: isNotificationOpen ? (isDark ? 'rgba(225, 29, 72, 0.2)' : '#FFF1F2') : (isDark ? '#0F172A' : '#FFFFFF'),
                  cursor: 'pointer',
                  position: 'relative',
                  transition: 'all 0.15s ease',
                }}
                title="Enterprise Notification Center"
              >
                <Bell size={18} />
                {unreadNotificationsCount > 0 && (
                  <span
                    style={{
                      position: 'absolute',
                      top: -2,
                      right: -2,
                      minWidth: 16,
                      height: 16,
                      borderRadius: 8,
                      backgroundColor: '#E11D48',
                      color: '#FFFFFF',
                      fontSize: '0.625rem',
                      fontWeight: 800,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      padding: '0 3px',
                      border: isDark ? '2px solid #0B1120' : '2px solid #FFFFFF',
                    }}
                  >
                    {unreadNotificationsCount > 99 ? '99+' : unreadNotificationsCount}
                  </span>
                )}
              </div>

              <EnterpriseNotificationDropdown
                isOpen={isNotificationOpen}
                onClose={() => setIsNotificationOpen(false)}
                isDark={isDark}
                language={language}
                notifications={notifications}
                unreadCount={unreadNotificationsCount}
                onMarkAllRead={handleMarkAllNotificationsRead}
                onNavigateTab={(tab: string) => setActiveTab(tab)}
              />
            </div>

            {/* Language & Theme Controls */}
            <div
              className="sh-admin-quick-lang-theme"
              style={{
                display: 'flex',
                alignItems: 'center',
                backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
                border: isDark ? '1px solid #1E293B' : '1px solid #E2E8F0',
                borderRadius: 8,
                padding: '2px 4px',
              }}
            >
              <button
                type="button"
                onClick={toggleLanguage}
                style={{
                  background: 'none',
                  border: 'none',
                  padding: '4px 8px',
                  cursor: 'pointer',
                  borderRadius: 6,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 4,
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  color: isDark ? '#94A3B8' : '#64748B',
                }}
                title="Switch Language"
              >
                <Globe size={13} />
                <span>{language.toUpperCase()}</span>
              </button>
              <button
                type="button"
                onClick={toggleTheme}
                style={{
                  background: 'none',
                  border: 'none',
                  padding: '4px 8px',
                  cursor: 'pointer',
                  borderRadius: 6,
                  color: isDark ? '#94A3B8' : '#64748B',
                }}
                title="Toggle Theme"
              >
                {theme === 'dark' ? <Sun size={13} color="#F59E0B" /> : <Moon size={13} />}
              </button>
            </div>

            {/* Admin Profile Chip with Enterprise Popover Dropdown */}
            <div style={{ position: 'relative' }}>
              <div
                ref={adminProfileTriggerRef}
                onClick={() => setIsAdminProfileMenuOpen((prev) => !prev)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '4px 10px 4px 6px',
                  borderRadius: 8,
                  backgroundColor: isAdminProfileMenuOpen ? (isDark ? '#1E293B' : '#FFF1F2') : (isDark ? '#0F172A' : '#FFFFFF'),
                  border: isAdminProfileMenuOpen ? '1px solid #E11D48' : (isDark ? '1px solid #1E293B' : '1px solid #E2E8F0'),
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                  userSelect: 'none',
                }}
                title="Open Executive Administrator Profile Menu"
              >
                {user?.avatarUrl ? (
                  <img
                    src={user.avatarUrl}
                    alt=""
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: '50%',
                      objectFit: 'cover',
                      border: '1.5px solid #E11D48',
                    }}
                  />
                ) : (
                  <div
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: '50%',
                      backgroundColor: isDark ? 'rgba(225, 29, 72, 0.2)' : '#FFF1F2',
                      color: '#E11D48',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 800,
                      fontSize: '0.8125rem',
                      border: '1px solid rgba(225, 29, 72, 0.3)',
                    }}
                  >
                    {user?.firstName ? user.firstName[0].toUpperCase() : 'A'}
                  </div>
                )}
                <div className="sh-admin-profile-name" style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: isDark ? '#F8FAFC' : '#1E293B', lineHeight: 1.2 }}>
                    {user?.firstName ? `${user.firstName} ${user.lastName || ''}`.trim() : 'Super Administrator'}
                  </span>
                  <span style={{ fontSize: '0.6875rem', fontWeight: 700, color: '#E11D48' }}>
                    {user?.role || 'SUPER_ADMIN'}
                  </span>
                </div>
                <ChevronDown
                  size={14}
                  color="#94A3B8"
                  style={{
                    transform: isAdminProfileMenuOpen ? 'rotate(180deg)' : 'none',
                    transition: 'transform 0.2s ease',
                  }}
                />
              </div>

              {/* Admin Enterprise Popover Dropdown */}
              {isAdminProfileMenuOpen && (
                <AdminHeaderProfilePopover
                  adminProfileMenuRef={adminProfileMenuRef}
                  isDark={isDark}
                  user={user}
                  language={language}
                  setIsAdminProfileMenuOpen={setIsAdminProfileMenuOpen}
                  setIsAdminProfileModalOpen={setIsAdminProfileModalOpen}
                  setActiveTab={setActiveTab}
                  toggleLanguage={toggleLanguage}
                  toggleTheme={toggleTheme}
                  theme={theme}
                  handleLogout={handleLogout}
                />
              )}
            </div>
          </div>
        </header>

        
  );
};

export default AdminHeader;
