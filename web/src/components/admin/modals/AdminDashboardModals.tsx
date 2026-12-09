import React from 'react';
import {
  AdminUserDetailModal,
  AdminProviderDetailModal,
  AdminEditProviderModal,
  AdminBlockProviderModal,
  AdminServiceProvidersModal,
  AdminBookingDetailModal,
  AdminCreateCategoryModal,
  AdminCreateServiceModal,
} from './index.js';
import { Customer360Modal } from './Customer360Modal.js';
import { Provider360Modal } from './Provider360Modal.js';
import { UserProfileModal } from '../../common/UserProfileModal.js';
import { EnterpriseExportModal } from '../EnterpriseExportModal.js';

export interface AdminDashboardModalsProps {
  isDark: boolean;
  isUserDetailModalOpen: boolean;
  setIsUserDetailModalOpen: (open: boolean) => void;
  selectedUserForDetail: any;
  handleToggleUserStatus: (userId: string, currentStatus: string) => Promise<void>;

  isProviderDetailModalOpen: boolean;
  setIsProviderDetailModalOpen: (open: boolean) => void;
  selectedProviderForDetail: any;
  setSelectedProviderForDetail: (provider: any) => void;
  handleProviderApproval: (providerId: string) => Promise<void>;
  setEditingProvider: (provider: any) => void;
  setIsEditProviderModalOpen: (open: boolean) => void;
  setBlockingProvider: (provider: any) => void;
  setBlockActionType: (action: 'SUSPEND' | 'BLOCK') => void;
  setIsBlockModalOpen: (open: boolean) => void;

  isEditProviderModalOpen: boolean;
  editingProvider: any;
  handleSaveProviderEdit: (data: any) => Promise<void>;

  isBlockModalOpen: boolean;
  blockingProvider: any;
  blockActionType: 'SUSPEND' | 'BLOCK';
  handleConfirmBlockProvider: (reason: string, actionType: 'SUSPEND' | 'BLOCK') => Promise<void>;

  isAdminServiceProvidersModalOpen: boolean;
  setIsAdminServiceProvidersModalOpen: (open: boolean) => void;
  selectedServiceForAdminProviders: any;
  setSelectedServiceForAdminProviders: (srv: any) => void;
  providers: any[];
  setProviders: React.Dispatch<React.SetStateAction<any[]>>;
  fetchProviders: () => void;
  getProvidersForService: (srv: any) => any[];

  isBookingDetailModalOpen: boolean;
  setIsBookingDetailModalOpen: (open: boolean) => void;
  selectedBookingForDetail: any;

  isCatModalOpen: boolean;
  setIsCatModalOpen: (open: boolean) => void;
  handleCreateCategory: (catData: any) => Promise<void>;

  isSrvModalOpen: boolean;
  setIsSrvModalOpen: (open: boolean) => void;
  categories: any[];
  handleCreateService: (srvData: any) => Promise<void>;

  isAdminProfileModalOpen: boolean;
  setIsAdminProfileModalOpen: (open: boolean) => void;

  exportModalConfig: {
    isOpen: boolean;
    title: string;
    datasetName: string;
    data: any[];
    columns: { header: string; key: string }[];
    summaryStats?: Array<{ label: string; value: string | number }>;
  };
  setExportModalConfig: React.Dispatch<React.SetStateAction<any>>;
}

export const AdminDashboardModals: React.FC<AdminDashboardModalsProps> = ({
  isDark,
  isUserDetailModalOpen,
  setIsUserDetailModalOpen,
  selectedUserForDetail,
  handleToggleUserStatus,

  isProviderDetailModalOpen,
  setIsProviderDetailModalOpen,
  selectedProviderForDetail,
  setSelectedProviderForDetail,
  handleProviderApproval,
  setEditingProvider,
  setIsEditProviderModalOpen,
  setBlockingProvider,
  setBlockActionType,
  setIsBlockModalOpen,

  isEditProviderModalOpen,
  editingProvider,
  handleSaveProviderEdit,

  isBlockModalOpen,
  blockingProvider,
  blockActionType,
  handleConfirmBlockProvider,

  isAdminServiceProvidersModalOpen,
  setIsAdminServiceProvidersModalOpen,
  selectedServiceForAdminProviders,
  setSelectedServiceForAdminProviders,
  providers,
  setProviders,
  fetchProviders,
  getProvidersForService,

  isBookingDetailModalOpen,
  setIsBookingDetailModalOpen,
  selectedBookingForDetail,

  isCatModalOpen,
  setIsCatModalOpen,
  handleCreateCategory,

  isSrvModalOpen,
  setIsSrvModalOpen,
  categories,
  handleCreateService,

  isAdminProfileModalOpen,
  setIsAdminProfileModalOpen,

  exportModalConfig,
  setExportModalConfig,
}) => {
  return (
    <>
      <Customer360Modal
        isOpen={isUserDetailModalOpen}
        onClose={() => setIsUserDetailModalOpen(false)}
        userId={selectedUserForDetail?.id || selectedUserForDetail?._id}
        isDark={isDark}
        onToggleStatus={handleToggleUserStatus}
      />

      <Provider360Modal
        isOpen={isProviderDetailModalOpen}
        onClose={() => setIsProviderDetailModalOpen(false)}
        providerId={selectedProviderForDetail?.id || selectedProviderForDetail?._id}
        isDark={isDark}
        onOpenEdit={(p: any) => {
          setEditingProvider(p);
          setIsEditProviderModalOpen(true);
        }}
        onOpenBlock={(p: any, action: 'SUSPEND' | 'BLOCK') => {
          setBlockingProvider(p);
          setBlockActionType(action);
          setIsBlockModalOpen(true);
        }}
        onApprove={handleProviderApproval}
      />

      <AdminEditProviderModal
        isOpen={isEditProviderModalOpen}
        onClose={() => setIsEditProviderModalOpen(false)}
        provider={editingProvider}
        isDark={isDark}
        onSave={handleSaveProviderEdit}
      />

      <AdminBlockProviderModal
        isOpen={isBlockModalOpen}
        onClose={() => setIsBlockModalOpen(false)}
        provider={blockingProvider}
        actionType={blockActionType}
        isDark={isDark}
        onConfirm={handleConfirmBlockProvider}
      />

      <AdminServiceProvidersModal
        isOpen={isAdminServiceProvidersModalOpen}
        onClose={() => {
          setIsAdminServiceProvidersModalOpen(false);
          setSelectedServiceForAdminProviders(null);
        }}
        selectedService={selectedServiceForAdminProviders}
        providers={providers}
        setProviders={setProviders}
        fetchProviders={fetchProviders}
        getProvidersForService={getProvidersForService}
        isDark={isDark}
        onViewProvider={(p: any) => {
          setSelectedProviderForDetail(p);
          setIsProviderDetailModalOpen(true);
        }}
        onEditProvider={(p: any) => {
          setEditingProvider(p);
          setIsEditProviderModalOpen(true);
        }}
        onBlockProvider={(p: any, action: 'SUSPEND' | 'BLOCK') => {
          setBlockingProvider(p);
          setBlockActionType(action);
          setIsBlockModalOpen(true);
        }}
      />

      <AdminBookingDetailModal
        isOpen={isBookingDetailModalOpen}
        onClose={() => setIsBookingDetailModalOpen(false)}
        booking={selectedBookingForDetail}
      />

      <AdminCreateCategoryModal
        isOpen={isCatModalOpen}
        onClose={() => setIsCatModalOpen(false)}
        onCreateCategory={handleCreateCategory}
      />

      <AdminCreateServiceModal
        isOpen={isSrvModalOpen}
        onClose={() => setIsSrvModalOpen(false)}
        categories={categories}
        onCreateService={handleCreateService}
      />

      <UserProfileModal
        isOpen={isAdminProfileModalOpen}
        onClose={() => setIsAdminProfileModalOpen(false)}
      />

      <EnterpriseExportModal
        isOpen={exportModalConfig.isOpen}
        onClose={() => setExportModalConfig((prev: any) => ({ ...prev, isOpen: false }))}
        title={exportModalConfig.title}
        datasetName={exportModalConfig.datasetName}
        data={exportModalConfig.data}
        columns={exportModalConfig.columns}
        summaryStats={exportModalConfig.summaryStats}
      />
    </>
  );
};

export default AdminDashboardModals;
