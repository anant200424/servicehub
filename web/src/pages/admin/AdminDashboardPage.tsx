import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext.js';
import { useThemeLanguage } from '../../context/ThemeLanguageContext.js';
import { useToast } from '../../components/common/ToastContext.js';
import { apiRequest } from '../../services/apiClient.js';
import { UserProfileModal } from '../../components/common/UserProfileModal.js';
import { EnterpriseExportModal } from '../../components/admin/EnterpriseExportModal.js';
import { AdminAnalyticsSection } from '../../components/admin/AdminAnalyticsSection.js';
import { AdminKycSection } from '../../components/admin/AdminKycSection.js';
import { AdminKnowledgeBaseSection } from '../../components/admin/AdminKnowledgeBaseSection.js';

// Modular Tabs
import { AdminMetricsTab } from '../../components/admin/tabs/AdminMetricsTab.js';
import { AdminTransactionsTab } from '../../components/admin/tabs/AdminTransactionsTab.js';
import { AdminBookingsTab } from '../../components/admin/tabs/AdminBookingsTab.js';
import { AdminUsersTab } from '../../components/admin/tabs/AdminUsersTab.js';
import { AdminProvidersTab } from '../../components/admin/tabs/AdminProvidersTab.js';
import { AdminCatalogTab } from '../../components/admin/tabs/AdminCatalogTab.js';
import { AdminAuditTab } from '../../components/admin/tabs/AdminAuditTab.js';
import { AdminSettingsTab } from '../../components/admin/tabs/AdminSettingsTab.js';

// Modular Modals
import { AdminDashboardModals } from '../../components/admin/modals/AdminDashboardModals.js';

// Modular Layout & Data
import AdminSidebar from '../../components/admin/layout/AdminSidebar.js';
import AdminHeader from '../../components/admin/layout/AdminHeader.js';
import {
  SEED_ENTERPRISE_USERS,
  SEED_ENTERPRISE_PROVIDERS,
  SEED_ENTERPRISE_BOOKINGS,
  SEED_ENTERPRISE_TRANSACTIONS,
  SEED_ENTERPRISE_CATEGORIES,
  SEED_ENTERPRISE_SERVICES,
  SEED_AUDIT_LOGS,
} from '../../components/admin/adminData.js';

export interface AdminDashboardPageProps {
  onNavigate?: (route: string, params?: any) => void;
  initialTab?: string;
}

export const AdminDashboardPage: React.FC<AdminDashboardPageProps> = ({
  onNavigate,
  initialTab,
}) => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme, language, setLanguage } = useThemeLanguage();
  const { showToast } = useToast();
  const isDark = theme === 'dark';

  // Navigation State
  const [activeTab, setActiveTab] = useState<
    'METRICS' | 'ANALYTICS' | 'TRANSACTIONS' | 'BOOKINGS' | 'USERS' | 'PROVIDERS' | 'KYC' | 'CATALOG' | 'AUDIT' | 'KNOWLEDGE' | 'SETTINGS'
  >('METRICS');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);
  const [collapsedSections, setCollapsedSections] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (initialTab) {
      const upper = initialTab.toUpperCase();
      if ([
        'METRICS',
        'ANALYTICS',
        'TRANSACTIONS',
        'BOOKINGS',
        'USERS',
        'PROVIDERS',
        'KYC',
        'CATALOG',
        'AUDIT',
        'KNOWLEDGE',
        'SETTINGS',
      ].includes(upper)) {
        setActiveTab(upper as any);
      }
    }
  }, [initialTab]);

  // Core Data States
  const [stats, setStats] = useState<any>(null);
  const [usersList, setUsersList] = useState<any[]>(SEED_ENTERPRISE_USERS);
  const [providers, setProviders] = useState<any[]>(SEED_ENTERPRISE_PROVIDERS);
  const [bookingsList, setBookingsList] = useState<any[]>(SEED_ENTERPRISE_BOOKINGS);
  const [adminTransactions, setAdminTransactions] = useState<any[]>(SEED_ENTERPRISE_TRANSACTIONS);
  const [categories, setCategories] = useState<any[]>(SEED_ENTERPRISE_CATEGORIES);
  const [services, setServices] = useState<any[]>(SEED_ENTERPRISE_SERVICES);
  const [auditLogs, setAuditLogs] = useState<any[]>(SEED_AUDIT_LOGS);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Search & Filter Global State
  const [searchQuery, setSearchQuery] = useState('');
  const [searchDropdownOpen, setSearchDropdownOpen] = useState(false);
  const [isSearching] = useState(false);

  // Notifications State
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([
    {
      id: 'notif-1',
      title: 'Platform High Volume Spike',
      message: 'Dispatch latency SLA achieved 99.8% across metro cluster.',
      time: '12m ago',
      read: false,
      type: 'success',
    },
    {
      id: 'notif-2',
      title: 'Provider Verification Pending',
      message: '3 legal specialist KYC verification packets require review.',
      time: '45m ago',
      read: false,
      type: 'warning',
    },
    {
      id: 'notif-3',
      title: 'Automated Backup Completed',
      message: 'PostgreSQL & Redis hot snapshots synchronized to S3 cold storage.',
      time: '2h ago',
      read: true,
      type: 'info',
    },
  ]);

  // Modals Visibility & Detail States
  const [isAdminProfileModalOpen, setIsAdminProfileModalOpen] = useState(false);
  const [selectedUserForDetail, setSelectedUserForDetail] = useState<any>(null);
  const [isUserDetailModalOpen, setIsUserDetailModalOpen] = useState(false);
  const [selectedProviderForDetail, setSelectedProviderForDetail] = useState<any>(null);
  const [isProviderDetailModalOpen, setIsProviderDetailModalOpen] = useState(false);
  const [editingProvider, setEditingProvider] = useState<any>(null);
  const [isEditProviderModalOpen, setIsEditProviderModalOpen] = useState(false);
  const [blockingProvider, setBlockingProvider] = useState<any>(null);
  const [blockActionType, setBlockActionType] = useState<'SUSPEND' | 'BLOCK'>('SUSPEND');
  const [isBlockModalOpen, setIsBlockModalOpen] = useState(false);
  const [selectedBookingForDetail, setSelectedBookingForDetail] = useState<any>(null);
  const [isBookingDetailModalOpen, setIsBookingDetailModalOpen] = useState(false);
  const [selectedServiceForAdminProviders, setSelectedServiceForAdminProviders] = useState<any>(null);
  const [isAdminServiceProvidersModalOpen, setIsAdminServiceProvidersModalOpen] = useState(false);
  const [isCatModalOpen, setIsCatModalOpen] = useState(false);
  const [isSrvModalOpen, setIsSrvModalOpen] = useState(false);

  // Enterprise Export Modal
  const [exportModalConfig, setExportModalConfig] = useState<{
    isOpen: boolean;
    title: string;
    datasetName: string;
    data: any[];
    columns: { header: string; key: string }[];
    summaryStats?: Array<{ label: string; value: string | number }>;
  }>({
    isOpen: false,
    title: 'Export Platform Data',
    datasetName: 'platform_export',
    data: [],
    columns: [],
  });

  // Sidebar Section Toggle
  const toggleSidebarSection = (sectionKey: string) => {
    setCollapsedSections((prev) => ({
      ...prev,
      [sectionKey]: !prev[sectionKey],
    }));
  };

  // Data Fetching
  const fetchStats = async () => {
    try {
      const res = await apiRequest('/admin/stats');
      if (res.success && res.data) {
        setStats(res.data);
      }
    } catch {
      // fallback
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await apiRequest('/admin/users');
      if (res.success && Array.isArray(res.data)) {
        setUsersList(res.data);
      }
    } catch {
      setUsersList(SEED_ENTERPRISE_USERS);
    }
  };

  const fetchProviders = async () => {
    try {
      const res = await apiRequest('/admin/providers');
      if (res.success && Array.isArray(res.data)) {
        setProviders(res.data);
      }
    } catch {
      setProviders(SEED_ENTERPRISE_PROVIDERS);
    }
  };

  const fetchBookings = async () => {
    try {
      const res = await apiRequest('/admin/bookings');
      if (res.success && Array.isArray(res.data)) {
        setBookingsList(res.data);
      }
    } catch {
      setBookingsList(SEED_ENTERPRISE_BOOKINGS);
    }
  };

  const fetchCatalogData = async () => {
    try {
      const [catRes, srvRes] = await Promise.all([
        apiRequest('/categories'),
        apiRequest('/services'),
      ]);
      if (catRes.success && Array.isArray(catRes.data)) setCategories(catRes.data);
      if (srvRes.success && Array.isArray(srvRes.data)) setServices(srvRes.data);
    } catch {
      setCategories(SEED_ENTERPRISE_CATEGORIES);
      setServices(SEED_ENTERPRISE_SERVICES);
    }
  };

  const fetchAuditLogs = async () => {
    try {
      const res = await apiRequest('/admin/audit-logs');
      if (res.success && Array.isArray(res.data)) setAuditLogs(res.data);
    } catch {
      setAuditLogs(SEED_AUDIT_LOGS);
    }
  };

  const fetchAdminTransactions = async () => {
    try {
      const res = await apiRequest('/admin/transactions');
      if (res.success && Array.isArray(res.data)) setAdminTransactions(res.data);
    } catch {
      setAdminTransactions(SEED_ENTERPRISE_TRANSACTIONS);
    }
  };

  const refreshCurrentTab = async () => {
    setIsRefreshing(true);
    await Promise.all([
      fetchStats(),
      fetchUsers(),
      fetchProviders(),
      fetchBookings(),
      fetchCatalogData(),
      fetchAuditLogs(),
      fetchAdminTransactions(),
    ]);
    setIsRefreshing(false);
    showToast('Platform data refreshed successfully!', 'success');
  };

  useEffect(() => {
    fetchStats();
    fetchUsers();
    fetchProviders();
    fetchBookings();
    fetchCatalogData();
    fetchAuditLogs();
    fetchAdminTransactions();
  }, []);

  // Handlers for Modals & Operations
  const handleToggleUserStatus = async (userId: string, currentStatus: string) => {
    const nextStatus = currentStatus === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
    try {
      const res = await apiRequest(`/admin/users/${userId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: nextStatus }),
      });
      if (res.success) {
        showToast(`User status updated to ${nextStatus}`, 'success');
        setUsersList((prev) =>
          prev.map((u: any) => (u.id === userId || u._id === userId ? { ...u, status: nextStatus } : u))
        );
      } else {
        showToast(res.error?.message || 'Failed to update user status', 'error');
      }
    } catch {
      showToast('Network error updating user status', 'error');
    }
  };

  const handleProviderApproval = async (providerId: string) => {
    try {
      const res = await apiRequest(`/admin/providers/${providerId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: 'APPROVED', reason: 'Admin approval' }),
      });
      if (res.success) {
        showToast('Provider approved successfully!', 'success');
        setProviders((prev) =>
          prev.map((p: any) =>
            p.id === providerId || p._id === providerId ? { ...p, approvalStatus: 'APPROVED' } : p
          )
        );
        setIsProviderDetailModalOpen(false);
      } else {
        showToast(res.error?.message || 'Failed to approve provider', 'error');
      }
    } catch {
      showToast('Network error approving provider', 'error');
    }
  };

  const handleSaveProviderEdit = async (data: any) => {
    if (!editingProvider) return;
    const pid = editingProvider.id || editingProvider._id;
    try {
      const res = await apiRequest(`/admin/providers/${pid}`, {
        method: 'PATCH',
        body: JSON.stringify(data),
      });
      if (res.success) {
        showToast(`Specialist "${data.businessName}" updated successfully!`, 'success');
        setProviders((prev) =>
          prev.map((p: any) => (p.id === pid || p._id === pid ? { ...p, ...data } : p))
        );
      } else {
        showToast(res.error?.message || 'Failed to update specialist', 'error');
      }
    } catch {
      showToast('Network error saving specialist', 'error');
    }
  };

  const handleConfirmBlockProvider = async (reason: string, actionType: 'SUSPEND' | 'BLOCK') => {
    if (!blockingProvider) return;
    const pid = blockingProvider.id || blockingProvider._id;
    const nextStatus = actionType === 'SUSPEND' ? 'SUSPENDED' : 'BLOCKED';
    try {
      const res = await apiRequest(`/admin/providers/${pid}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: nextStatus, reason }),
      });
      if (res.success) {
        showToast(`Specialist ${actionType.toLowerCase()}ed successfully.`, 'info');
        setProviders((prev) =>
          prev.map((p: any) => (p.id === pid || p._id === pid ? { ...p, approvalStatus: nextStatus } : p))
        );
      } else {
        showToast(res.error?.message || 'Failed to change status', 'error');
      }
    } catch {
      showToast('Network error updating specialist status', 'error');
    }
  };

  const handleCreateCategory = async (catData: any) => {
    try {
      const res = await apiRequest('/admin/categories', {
        method: 'POST',
        body: JSON.stringify(catData),
      });
      if (res.success) {
        showToast(`Category "${catData.name}" created successfully!`, 'success');
        fetchCatalogData();
      } else {
        showToast(res.error?.message || 'Failed to create category', 'error');
      }
    } catch {
      showToast('Network error creating category', 'error');
    }
  };

  const handleCreateService = async (srvData: any) => {
    try {
      const res = await apiRequest('/admin/services', {
        method: 'POST',
        body: JSON.stringify(srvData),
      });
      if (res.success) {
        showToast(`Service "${srvData.name}" published to catalog!`, 'success');
        fetchCatalogData();
      } else {
        showToast(res.error?.message || 'Failed to publish service', 'error');
      }
    } catch {
      showToast('Network error publishing service', 'error');
    }
  };

  const handleOpenExportModal = (config: {
    title: string;
    datasetName: string;
    data: any[];
    columns: Array<{ header: string; key: string }>;
    summaryStats?: Array<{ label: string; value: string | number }>;
  }) => {
    setExportModalConfig({
      isOpen: true,
      title: config.title,
      datasetName: config.datasetName,
      data: config.data,
      columns: config.columns,
      summaryStats: config.summaryStats,
    });
  };

  const getProvidersForService = (srv: any) => {
    if (!srv) return [];
    const sid = String(srv.id || srv._id);
    return providers.filter((p: any) => {
      if (Array.isArray(p.serviceIds)) {
        return p.serviceIds.some((s: any) => String(s?._id || s?.id || s) === sid);
      }
      return false;
    });
  };

  const getTabTitle = () => {
    switch (activeTab) {
      case 'METRICS': return language === 'hi' ? 'डैशबोर्ड अवलोकन' : 'Dashboard Overview';
      case 'ANALYTICS': return 'Platform Revenue & Market Analytics';
      case 'TRANSACTIONS': return 'Payment Ledger & Financial Audit';
      case 'BOOKINGS': return 'Platform Bookings & Orders Dispatch';
      case 'USERS': return 'Clients & Customer Directory';
      case 'PROVIDERS': return 'Service Specialist Partners';
      case 'KYC': return 'Provider KYC & Legal Compliance Queue';
      case 'CATALOG': return 'Marketplace Catalog Management';
      case 'AUDIT': return 'Security Audit & Compliance Trail';
      case 'KNOWLEDGE': return 'AI Knowledge Base & RAG Indexing';
      case 'SETTINGS': return language === 'hi' ? 'प्लेटफ़ॉर्म सेटिंग्स एवं ग्लोबल कॉन्फ़िगरेशन' : 'Platform Settings & Master Controls';
      default: return 'Admin Console';
    }
  };

  return (
    <div className="sh-dashboard-layout" style={{ display: 'flex', height: '100vh', width: '100%', overflow: 'hidden', backgroundColor: isDark ? '#060B13' : '#F8FAFC' }}>
      {/* Enterprise Modular Sidebar */}
      <AdminSidebar
        activeTab={activeTab}
        setActiveTab={(tab: any) => setActiveTab(tab)}
        isMobileDrawerOpen={isMobileDrawerOpen}
        setIsMobileDrawerOpen={setIsMobileDrawerOpen}
        isSidebarCollapsed={isSidebarCollapsed}
        setIsSidebarCollapsed={setIsSidebarCollapsed}
        collapsedSections={collapsedSections}
        toggleSidebarSection={toggleSidebarSection}
        setIsAdminProfileModalOpen={setIsAdminProfileModalOpen}
        counts={{
          transactions: adminTransactions.length,
          bookings: bookingsList.length,
          users: usersList.length,
          providers: providers.length,
          catalog: services.length,
          audit: auditLogs.length,
        }}
        user={user}
        onLogout={logout}
        language={language}
        isDark={isDark}
      />

      {/* Main Workspace Body with full vertical scrolling */}
      <div className={`sh-dashboard-main ${isSidebarCollapsed ? 'is-collapsed' : ''}`} style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', height: '100vh', overflowY: 'auto' }}>
        {/* Enterprise Modular Header */}
        <AdminHeader
          activeTab={activeTab}
          setActiveTab={(tab: any) => setActiveTab(tab)}
          isSidebarCollapsed={isSidebarCollapsed}
          setIsSidebarCollapsed={setIsSidebarCollapsed}
          setIsMobileDrawerOpen={setIsMobileDrawerOpen}
          getTabTitle={getTabTitle}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          isSearching={isSearching}
          searchResults={[]}
          searchDropdownOpen={searchDropdownOpen}
          setSearchDropdownOpen={setSearchDropdownOpen}
          language={language}
          setLanguage={(lang: any) => setLanguage(lang)}
          isDark={isDark}
          toggleTheme={toggleTheme}
          notifications={notifications}
          unreadNotificationsCount={notifications.filter((n: any) => !n.read).length}
          isNotificationOpen={isNotificationOpen}
          setIsNotificationOpen={setIsNotificationOpen}
          handleMarkAllNotificationsRead={() =>
            setNotifications((prev: any[]) => prev.map((n: any) => ({ ...n, read: true })))
          }
          isRefreshing={isRefreshing}
          refreshCurrentTab={refreshCurrentTab}
          onOpenExportModal={() =>
            handleOpenExportModal({
              title: 'Platform Master Export',
              datasetName: 'platform_master_audit',
              data: adminTransactions,
              columns: [
                { header: 'TX ID', key: 'transactionId' },
                { header: 'Amount', key: 'amount' },
                { header: 'Status', key: 'status' },
                { header: 'Date', key: 'createdAt' },
              ],
            })
          }
          setIsAdminProfileModalOpen={setIsAdminProfileModalOpen}
          user={user}
          onLogout={logout}
        />

        {/* Tab Canvas Content with balanced vertical scrolling */}
        <main className="sh-dashboard-content-pad" style={{ flex: 1, padding: '16px 20px 40px 20px', maxWidth: '100%', boxSizing: 'border-box' }}>
          {activeTab === 'METRICS' && (
            <AdminMetricsTab
              language={language}
              stats={stats}
              usersList={usersList}
              providers={providers}
              bookingsList={bookingsList}
              onNavigateTab={(tab: any) => setActiveTab(tab)}
            />
          )}

          {activeTab === 'ANALYTICS' && (
            <AdminAnalyticsSection
              language={language}
              stats={stats}
              usersList={usersList}
              providers={providers}
              bookingsList={bookingsList}
              adminTransactions={adminTransactions}
              onNavigateTab={(tab: any) => setActiveTab(tab)}
            />
          )}

          {activeTab === 'TRANSACTIONS' && (
            <AdminTransactionsTab
              isDark={isDark}
              adminTransactions={adminTransactions}
              fetchAdminTransactions={fetchAdminTransactions}
              onOpenExportModal={(title, filename, data, columns, summaryStats) =>
                handleOpenExportModal({
                  title,
                  datasetName: filename,
                  data,
                  columns,
                  summaryStats: summaryStats as any,
                })
              }
            />
          )}

          {activeTab === 'BOOKINGS' && (
            <AdminBookingsTab
              isDark={isDark}
              bookingsList={bookingsList}
              onOpenBookingDetail={(b: any) => {
                setSelectedBookingForDetail(b);
                setIsBookingDetailModalOpen(true);
              }}
              onOpenExportModal={(title, filename, data, columns, summaryStats) =>
                handleOpenExportModal({
                  title,
                  datasetName: filename,
                  data,
                  columns,
                  summaryStats: summaryStats as any,
                })
              }
            />
          )}

          {activeTab === 'USERS' && (
            <AdminUsersTab
              isDark={isDark}
              usersList={usersList}
              onOpenUserDetail={(u: any) => {
                setSelectedUserForDetail(u);
                setIsUserDetailModalOpen(true);
              }}
              onToggleUserStatus={handleToggleUserStatus}
              onOpenExportModal={(title, filename, data, columns, summaryStats) =>
                handleOpenExportModal({
                  title,
                  datasetName: filename,
                  data,
                  columns,
                  summaryStats: summaryStats as any,
                })
              }
            />
          )}

          {activeTab === 'PROVIDERS' && (
            <AdminProvidersTab
              isDark={isDark}
              providers={providers}
              onOpenProviderDetail={(p: any) => {
                setSelectedProviderForDetail(p);
                setIsProviderDetailModalOpen(true);
              }}
              onOpenEditProvider={(p: any) => {
                setEditingProvider(p);
                setIsEditProviderModalOpen(true);
              }}
              onOpenBlockModal={(p: any, action: 'SUSPEND' | 'BLOCK') => {
                setBlockingProvider(p);
                setBlockActionType(action);
                setIsBlockModalOpen(true);
              }}
              onProviderApproval={(id: string) => handleProviderApproval(id)}
              onOpenExportModal={(title, filename, data, columns, summaryStats) =>
                handleOpenExportModal({
                  title,
                  datasetName: filename,
                  data,
                  columns,
                  summaryStats: summaryStats as any,
                })
              }
            />
          )}

          {activeTab === 'KYC' && <AdminKycSection />}

          {activeTab === 'CATALOG' && (
            <AdminCatalogTab
              isDark={isDark}
              categories={categories}
              services={services}
              providers={providers}
              onOpenCreateCategory={() => setIsCatModalOpen(true)}
              onOpenCreateService={() => setIsSrvModalOpen(true)}
              onOpenServiceProviders={(srv: any) => {
                setSelectedServiceForAdminProviders(srv);
                setIsAdminServiceProvidersModalOpen(true);
              }}
              onUpdatePrice={async (srvId: string, price: number) => {
                try {
                  const res = await apiRequest(`/admin/services/${srvId}/price`, {
                    method: 'PATCH',
                    body: JSON.stringify({ basePrice: price }),
                  });
                  if (res.success) {
                    showToast('Service price updated successfully!', 'success');
                    fetchCatalogData();
                  }
                } catch {
                  showToast('Error updating price', 'error');
                }
              }}
              onToggleService={async (srvId: string, currentActive: boolean) => {
                try {
                  const res = await apiRequest(`/admin/services/${srvId}/status`, {
                    method: 'PATCH',
                    body: JSON.stringify({ isActive: !currentActive }),
                  });
                  if (res.success) {
                    showToast('Service status updated!', 'success');
                    fetchCatalogData();
                  }
                } catch {
                  showToast('Error toggling service status', 'error');
                }
              }}
              getProvidersForService={getProvidersForService}
            />
          )}

          {activeTab === 'AUDIT' && (
            <AdminAuditTab
              isDark={isDark}
              auditLogs={auditLogs}
              onOpenExportModal={(title, filename, data, columns, summaryStats) =>
                handleOpenExportModal({
                  title,
                  datasetName: filename,
                  data,
                  columns,
                  summaryStats: summaryStats as any,
                })
              }
            />
          )}

          {activeTab === 'KNOWLEDGE' && <AdminKnowledgeBaseSection language={language} />}

          {activeTab === 'SETTINGS' && (
            <AdminSettingsTab
              isDark={isDark}
              language={language}
            />
          )}
        </main>
      </div>

      {/* Enterprise Modular Modals Container */}
      <AdminDashboardModals
        isDark={isDark}
        isUserDetailModalOpen={isUserDetailModalOpen}
        setIsUserDetailModalOpen={setIsUserDetailModalOpen}
        selectedUserForDetail={selectedUserForDetail}
        handleToggleUserStatus={handleToggleUserStatus}

        isProviderDetailModalOpen={isProviderDetailModalOpen}
        setIsProviderDetailModalOpen={setIsProviderDetailModalOpen}
        selectedProviderForDetail={selectedProviderForDetail}
        setSelectedProviderForDetail={setSelectedProviderForDetail}
        handleProviderApproval={handleProviderApproval}
        setEditingProvider={setEditingProvider}
        setIsEditProviderModalOpen={setIsEditProviderModalOpen}
        setBlockingProvider={setBlockingProvider}
        setBlockActionType={setBlockActionType}
        setIsBlockModalOpen={setIsBlockModalOpen}

        isEditProviderModalOpen={isEditProviderModalOpen}
        editingProvider={editingProvider}
        handleSaveProviderEdit={handleSaveProviderEdit}

        isBlockModalOpen={isBlockModalOpen}
        blockingProvider={blockingProvider}
        blockActionType={blockActionType}
        handleConfirmBlockProvider={handleConfirmBlockProvider}

        isAdminServiceProvidersModalOpen={isAdminServiceProvidersModalOpen}
        setIsAdminServiceProvidersModalOpen={setIsAdminServiceProvidersModalOpen}
        selectedServiceForAdminProviders={selectedServiceForAdminProviders}
        setSelectedServiceForAdminProviders={setSelectedServiceForAdminProviders}
        providers={providers}
        setProviders={setProviders}
        fetchProviders={fetchProviders}
        getProvidersForService={getProvidersForService}

        isBookingDetailModalOpen={isBookingDetailModalOpen}
        setIsBookingDetailModalOpen={setIsBookingDetailModalOpen}
        selectedBookingForDetail={selectedBookingForDetail}

        isCatModalOpen={isCatModalOpen}
        setIsCatModalOpen={setIsCatModalOpen}
        handleCreateCategory={handleCreateCategory}

        isSrvModalOpen={isSrvModalOpen}
        setIsSrvModalOpen={setIsSrvModalOpen}
        categories={categories}
        handleCreateService={handleCreateService}

        isAdminProfileModalOpen={isAdminProfileModalOpen}
        setIsAdminProfileModalOpen={setIsAdminProfileModalOpen}

        exportModalConfig={exportModalConfig}
        setExportModalConfig={setExportModalConfig}
      />
    </div>
  );
};

export default AdminDashboardPage;
