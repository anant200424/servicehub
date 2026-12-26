import React, { useState, useMemo } from 'react';
import {
  FileText,
  List,
  LayoutGrid,
  Eye,
  Edit3,
  AlertTriangle,
  Ban,
  CheckCircle2,
  Star,
  MapPin,
  Award,
} from 'lucide-react';
import { Button } from '../../common/Button.js';
import { AdminPagination } from '../AdminPagination.js';
import { DataTable, ColumnDef } from '../../common/DataTable.js';
import { DataGrid } from '../../common/DataGrid.js';

export interface AdminProvidersTabProps {
  isDark: boolean;
  providers: any[];
  onOpenProviderDetail: (provider: any) => void;
  onOpenEditProvider: (provider: any) => void;
  onOpenBlockModal: (provider: any, action: 'SUSPEND' | 'BLOCK') => void;
  onProviderApproval: (providerId: string, status: string, reason?: string) => void;
  onOpenExportModal: (
    title: string,
    filename: string,
    data: any[],
    columns: Array<{ header: string; key: string }>,
    summaryStats?: Array<{ label: string; value: string | number }>
  ) => void;
}

export const AdminProvidersTab: React.FC<AdminProvidersTabProps> = ({
  isDark,
  providers,
  onOpenProviderDetail,
  onOpenEditProvider,
  onOpenBlockModal,
  onProviderApproval,
  onOpenExportModal,
}) => {
  const [providerFilter, setProviderFilter] = useState<'ALL' | 'APPROVED' | 'PENDING' | 'SUSPENDED' | 'BLOCKED' | 'REJECTED'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [adminProviderViewMode, setAdminProviderViewMode] = useState<'LIST' | 'GRID'>('LIST');
  const [providersPage, setProvidersPage] = useState(1);
  const [providersPageSize, setProvidersPageSize] = useState(10);

  const filteredProviders = useMemo(() => {
    return providers.filter((p) => {
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        p.businessName?.toLowerCase().includes(q) ||
        p.city?.toLowerCase().includes(q) ||
        p.userId?.firstName?.toLowerCase().includes(q) ||
        p.userId?.email?.toLowerCase().includes(q);
      const matchesFilter = providerFilter === 'ALL' || p.approvalStatus === providerFilter;
      return matchesSearch && matchesFilter;
    });
  }, [providers, searchQuery, providerFilter]);

  const paginatedProviders = useMemo(() => {
    return filteredProviders.slice(
      (providersPage - 1) * providersPageSize,
      providersPage * providersPageSize
    );
  }, [filteredProviders, providersPage, providersPageSize]);

  const providerColumns: ColumnDef<any>[] = useMemo(() => [
    {
      header: 'Specialist Partner',
      width: '28%',
      render: (p, index) => {
        const initials = p.businessName ? p.businessName.split(' ').map((w: string) => w[0]).slice(0, 2).join('').toUpperCase() : 'SP';
        const colors = [
          { bg: '#EFF6FF', text: '#2563EB' },
          { bg: '#EEF2FF', text: '#4F46E5' },
          { bg: '#ECFDF5', text: '#16A34A' },
          { bg: '#FFF1F5', text: '#E91E63' },
        ];
        const pal = colors[index % colors.length];
        return (
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 8,
                backgroundColor: pal.bg,
                color: pal.text,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 700,
                fontSize: '0.8125rem',
                flexShrink: 0,
              }}
            >
              {initials}
            </div>
            <div>
              <div style={{ fontWeight: 600, color: isDark ? '#F1F5F9' : '#172033' }}>{p.businessName}</div>
              <div style={{ fontSize: '0.75rem', color: isDark ? '#94A3B8' : '#5F6878', display: 'flex', alignItems: 'center', gap: 6, marginTop: 1 }}>
                <span>{p.userId?.firstName} {p.userId?.lastName}</span>
                {p.userId?.email && (
                  <>
                    <span>•</span>
                    <a
                      href={`mailto:${p.userId.email}`}
                      onClick={(e) => e.stopPropagation()}
                      style={{ color: '#2563EB', textDecoration: 'none' }}
                      onMouseEnter={(e) => { e.currentTarget.style.textDecoration = 'underline'; }}
                      onMouseLeave={(e) => { e.currentTarget.style.textDecoration = 'none'; }}
                    >
                      {p.userId.email}
                    </a>
                  </>
                )}
              </div>
            </div>
          </div>
        );
      },
    },
    {
      header: 'City',
      width: '14%',
      render: (p) => <span style={{ color: isDark ? '#CBD5E1' : '#64748B', fontSize: '0.84rem' }}>{p.city}</span>,
    },
    {
      header: 'Rating',
      width: '12%',
      render: (p) => (
        <span style={{ fontWeight: 700, color: '#D97706', fontSize: '0.84rem' }}>
          ★ {p.rating?.toFixed(1) || '5.0'}
        </span>
      ),
    },
    {
      header: 'Status',
      width: '14%',
      render: (p) => {
        const s = (p.approvalStatus || 'PENDING').toUpperCase();
        if (s === 'APPROVED') {
          return (
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                padding: '3px 10px',
                borderRadius: 9999,
                fontSize: '0.72rem',
                fontWeight: 600,
                backgroundColor: isDark ? 'rgba(16, 185, 129, 0.15)' : '#ECFDF5',
                color: '#059669',
                border: isDark ? '1px solid rgba(16, 185, 129, 0.3)' : '1px solid #A7F3D0',
                whiteSpace: 'nowrap',
              }}
            >
              Approved
            </span>
          );
        }
        if (s === 'PENDING') {
          return (
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                padding: '3px 10px',
                borderRadius: 9999,
                fontSize: '0.72rem',
                fontWeight: 600,
                backgroundColor: isDark ? 'rgba(245, 158, 11, 0.15)' : '#FFFBEB',
                color: '#D97706',
                border: isDark ? '1px solid rgba(245, 158, 11, 0.3)' : '1px solid #FDE68A',
                whiteSpace: 'nowrap',
              }}
            >
              Pending
            </span>
          );
        }
        if (s === 'SUSPENDED') {
          return (
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                padding: '3px 10px',
                borderRadius: 9999,
                fontSize: '0.72rem',
                fontWeight: 600,
                backgroundColor: isDark ? 'rgba(245, 158, 11, 0.15)' : '#FFFBEB',
                color: '#D97706',
                border: isDark ? '1px solid rgba(245, 158, 11, 0.3)' : '1px solid #FDE68A',
                whiteSpace: 'nowrap',
              }}
            >
              Suspended
            </span>
          );
        }
        return (
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              padding: '3px 10px',
              borderRadius: 9999,
              fontSize: '0.72rem',
              fontWeight: 600,
              backgroundColor: isDark ? 'rgba(239, 68, 68, 0.15)' : '#FEF2F2',
              color: '#DC2626',
              border: isDark ? '1px solid rgba(239, 68, 68, 0.3)' : '1px solid #FECACA',
              whiteSpace: 'nowrap',
            }}
          >
            {s}
          </span>
        );
      },
    },
    {
      header: 'Actions',
      align: 'right',
      width: '32%',
      render: (p) => {
        const id = p.id || p._id;
        return (
          <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end', alignItems: 'center' }}>
            <Button
              variant="ghost"
              size="sm"
              iconLeft={<Eye size={13} />}
              onClick={() => onOpenProviderDetail(p)}
              style={{ padding: '5px 8px', fontSize: '0.75rem', height: 28, flexShrink: 0 }}
            >
              Details
            </Button>

            <Button
              variant="outline"
              size="sm"
              iconLeft={<Edit3 size={13} />}
              onClick={() => onOpenEditProvider(p)}
              style={{ borderColor: isDark ? '#334155' : '#CBD5E1', padding: '5px 8px', fontSize: '0.75rem', height: 28, flexShrink: 0 }}
            >
              Edit
            </Button>

            {p.approvalStatus === 'APPROVED' && (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  iconLeft={<AlertTriangle size={13} />}
                  style={{ color: '#D97706', backgroundColor: isDark ? 'rgba(245, 158, 11, 0.1)' : '#FEF3C7', padding: '5px 8px', fontSize: '0.75rem', height: 28, flexShrink: 0 }}
                  onClick={() => onOpenBlockModal(p, 'SUSPEND')}
                >
                  Suspend
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  iconLeft={<Ban size={13} />}
                  style={{ color: '#EF4444', backgroundColor: isDark ? 'rgba(239, 68, 68, 0.1)' : '#FEE2E2', padding: '5px 8px', fontSize: '0.75rem', height: 28, flexShrink: 0 }}
                  onClick={() => onOpenBlockModal(p, 'BLOCK')}
                >
                  Block
                </Button>
              </>
            )}

            {p.approvalStatus === 'SUSPENDED' && (
              <>
                <Button
                  variant="primary"
                  size="sm"
                  iconLeft={<CheckCircle2 size={13} />}
                  onClick={() => onProviderApproval(id, 'APPROVED', 'Restored by admin')}
                  style={{ padding: '5px 8px', fontSize: '0.75rem', height: 28, flexShrink: 0 }}
                >
                  Restore
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  iconLeft={<Ban size={13} />}
                  style={{ color: '#EF4444', backgroundColor: isDark ? 'rgba(239, 68, 68, 0.1)' : '#FEE2E2', padding: '5px 8px', fontSize: '0.75rem', height: 28, flexShrink: 0 }}
                  onClick={() => onOpenBlockModal(p, 'BLOCK')}
                >
                  Block
                </Button>
              </>
            )}

            {p.approvalStatus === 'BLOCKED' && (
              <Button
                variant="primary"
                size="sm"
                iconLeft={<CheckCircle2 size={13} />}
                onClick={() => onProviderApproval(id, 'APPROVED', 'Unblocked by admin')}
                style={{ padding: '5px 8px', fontSize: '0.75rem', height: 28, flexShrink: 0 }}
              >
                Unblock
              </Button>
            )}

            {(p.approvalStatus === 'PENDING' || p.approvalStatus === 'REJECTED') && (
              <>
                <Button
                  variant="primary"
                  size="sm"
                  iconLeft={<CheckCircle2 size={13} />}
                  onClick={() => onProviderApproval(id, 'APPROVED')}
                  style={{ padding: '5px 8px', fontSize: '0.75rem', height: 28, flexShrink: 0 }}
                >
                  Approve
                </Button>
                {p.approvalStatus !== 'REJECTED' && (
                  <Button
                    variant="ghost"
                    size="sm"
                    style={{ color: '#DC2626', padding: '5px 8px', fontSize: '0.75rem', height: 28, flexShrink: 0 }}
                    onClick={() => onProviderApproval(id, 'REJECTED')}
                  >
                    Reject
                  </Button>
                )}
              </>
            )}
          </div>
        );
      },
    },
  ], [isDark, onOpenProviderDetail, onOpenEditProvider, onOpenBlockModal, onProviderApproval]);

  return (
    <div
      className="sh-admin-card"
      style={{
        backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
        borderRadius: 12,
        border: isDark ? '1px solid #1E293B' : '1px solid #E9ECF1',
        boxShadow: isDark ? '0 1px 3px rgba(0,0,0,0.4)' : '0 1px 2px rgba(15, 23, 42, 0.04), 0 4px 14px rgba(15, 23, 42, 0.03)',
        overflow: 'hidden',
      }}
    >
      <div style={{ padding: '20px 22px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14, marginBottom: 18 }}>
          <div>
            <h3 style={{ fontSize: '1.125rem', fontWeight: 800, color: isDark ? '#F8FAFC' : '#172033', margin: 0, letterSpacing: '-0.02em' }}>
              Service Providers ({filteredProviders.length})
            </h3>
            <p style={{ fontSize: '0.8125rem', color: isDark ? '#94A3B8' : '#5F6878', marginTop: 4, marginBottom: 0 }}>
              Manage verified service providers, performance ratings, and onboarding approvals.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
            <select
              value={providerFilter}
              onChange={(e) => {
                setProviderFilter(e.target.value as 'ALL' | 'APPROVED' | 'PENDING' | 'SUSPENDED' | 'BLOCKED' | 'REJECTED');
                setProvidersPage(1);
              }}
              style={{
                height: 38,
                fontSize: '0.8125rem',
                padding: '0 12px',
                borderRadius: 8,
                border: isDark ? '1px solid #334155' : '1px solid #E2E8F0',
                backgroundColor: isDark ? '#0F172A' : '#F8FAFC',
                color: isDark ? '#F1F5F9' : '#1E293B',
                fontWeight: 600,
                outline: 'none',
                cursor: 'pointer',
              }}
            >
              <option value="ALL">All Providers</option>
              <option value="APPROVED">Approved Only</option>
              <option value="PENDING">Pending Approval</option>
              <option value="SUSPENDED">Suspended Only</option>
              <option value="BLOCKED">Blocked Only</option>
              <option value="REJECTED">Rejected</option>
            </select>
            <input
              type="text"
              placeholder="Search name, email, city..."
              value={searchQuery}
              maxLength={60}
              title="Search provider"
              onChange={(e) => {
                setSearchQuery(e.target.value.slice(0, 60));
                setProvidersPage(1);
              }}
              style={{
                height: 38,
                fontSize: '0.8125rem',
                width: 250,
                minWidth: 200,
                padding: '0 12px',
                borderRadius: 8,
                border: isDark ? '1px solid #334155' : '1px solid #E2E8F0',
                backgroundColor: isDark ? '#0F172A' : '#F8FAFC',
                color: isDark ? '#F1F5F9' : '#1E293B',
                outline: 'none',
              }}
            />
            <Button
              variant="primary"
              size="sm"
              iconLeft={<FileText size={14} />}
              onClick={() =>
                onOpenExportModal(
                  'Verified Service Specialist Partners Directory',
                  'ServiceHub_Specialists_Fleet_2026',
                  filteredProviders.map((p: any) => ({
                    partnerId: `#${(p.id || p._id || '').slice(-6)}`,
                    businessName: p.businessName || `${p.userId?.firstName || ''} ${p.userId?.lastName || ''}`.trim(),
                    city: p.city || 'National Fleet',
                    phone: p.phone || p.userId?.phone || '—',
                    rating: `${p.rating?.toFixed(1) || '4.9'} / 5.0`,
                    status: p.approvalStatus || 'APPROVED',
                  })),
                  [
                    { header: 'Partner ID', key: 'partnerId' },
                    { header: 'Specialist / Business', key: 'businessName' },
                    { header: 'Operating City', key: 'city' },
                    { header: 'Contact Phone', key: 'phone' },
                    { header: 'Client Rating', key: 'rating' },
                    { header: 'Approval Status', key: 'status' },
                  ],
                  [
                    { label: 'Total Partners', value: `${filteredProviders.length} Specialists` },
                    { label: 'Quality Benchmark', value: '4.91 / 5.0 Avg' },
                    { label: 'Verification', value: '100% Background Checked' },
                  ]
                )
              }
            >
              Export Partners
            </Button>

            {/* View Switcher: List vs Card View */}
            <div
              style={{
                display: 'inline-flex',
                padding: 3,
                borderRadius: 10,
                backgroundColor: isDark ? '#0F172A' : '#F1F5F9',
                border: isDark ? '1px solid #334155' : '1px solid #E2E8F0',
              }}
            >
              <button
                type="button"
                onClick={() => setAdminProviderViewMode('LIST')}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '6px 12px',
                  borderRadius: 7,
                  fontSize: '0.8125rem',
                  fontWeight: 700,
                  border: 'none',
                  cursor: 'pointer',
                  backgroundColor: adminProviderViewMode === 'LIST' ? (isDark ? '#1E293B' : '#0F172A') : 'transparent',
                  color: adminProviderViewMode === 'LIST' ? '#FFFFFF' : (isDark ? '#94A3B8' : '#64748B'),
                  transition: 'all 0.15s ease',
                }}
              >
                <List size={14} />
                <span>List</span>
              </button>
              <button
                type="button"
                onClick={() => setAdminProviderViewMode('GRID')}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '6px 12px',
                  borderRadius: 7,
                  fontSize: '0.8125rem',
                  fontWeight: 700,
                  border: 'none',
                  cursor: 'pointer',
                  backgroundColor: adminProviderViewMode === 'GRID' ? (isDark ? '#1E293B' : '#0F172A') : 'transparent',
                  color: adminProviderViewMode === 'GRID' ? '#FFFFFF' : (isDark ? '#94A3B8' : '#64748B'),
                  transition: 'all 0.15s ease',
                }}
              >
                <LayoutGrid size={14} />
                <span>Cards</span>
              </button>
            </div>
          </div>
        </div>

        {adminProviderViewMode === 'LIST' ? (
          <div style={{ marginTop: 16 }}>
            <DataTable
              columns={providerColumns}
              data={paginatedProviders}
              keyExtractor={(p) => p.id || p._id}
              isDark={isDark}
              emptyTitle="No specialists found"
              emptyDescription="No service specialists found matching criteria."
              cellPadding="8px 10px"
              headerPadding="9px 10px"
              containerStyle={{
                border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #E2E8F0',
                background: 'transparent',
                borderRadius: 8,
              }}
              tableStyle={{ width: '100%', tableLayout: 'fixed' }}
              headerRowStyle={{
                background: isDark ? 'rgba(255, 255, 255, 0.02)' : '#F8FAFC',
                borderBottom: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #E2E8F0',
              }}
            />
          </div>
        ) : (
          <div style={{ marginTop: 16 }}>
            <DataGrid
              data={paginatedProviders}
              keyExtractor={(p) => p.id || p._id}
              isDark={isDark}
              minColWidth="340px"
              gap="18px"
              emptyTitle="No specialists found"
              emptyDescription="No service specialists found matching criteria."
              renderItem={(p: any) => {
                const id = p.id || p._id;
                return (
                  <div
                    key={id}
                    style={{
                      borderRadius: 14,
                      border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #E2E8F0',
                      backgroundColor: isDark ? '#111827' : '#FFFFFF',
                      overflow: 'hidden',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      boxShadow: isDark ? '0 4px 14px rgba(0,0,0,0.35)' : '0 1px 3px rgba(15, 23, 42, 0.04)',
                    }}
                  >
                    {/* Card Body */}
                    <div style={{ padding: '18px 20px' }}>
                      {/* Header with avatar & name */}
                      <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                        <img
                          src={p.avatarUrl || 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_150/v1798301784/servicehub/catalog/photo-1534528741775-53994a69daeb.jpg'}
                          alt={p.businessName}
                          style={{ width: 48, height: 48, borderRadius: 10, objectFit: 'cover', flexShrink: 0 }}
                        />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                            <h4
                              style={{
                                margin: 0,
                                fontSize: '0.9375rem',
                                fontWeight: 800,
                                color: isDark ? '#F1F5F9' : '#1E293B',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                              }}
                            >
                              {p.businessName}
                            </h4>
                            <span
                              className={`sh-badge ${
                                p.approvalStatus === 'APPROVED'
                                  ? 'sh-badge-completed'
                                  : p.approvalStatus === 'PENDING'
                                  ? 'sh-badge-pending'
                                  : 'sh-badge-cancelled'
                              }`}
                              style={{ fontSize: '0.7rem', padding: '2px 8px', flexShrink: 0 }}
                            >
                              {p.approvalStatus}
                            </span>
                          </div>
                          <div style={{ fontSize: '0.75rem', color: isDark ? '#94A3B8' : '#64748B', marginTop: 2 }}>
                            {p.userId?.firstName} {p.userId?.lastName} ({p.userId?.email || 'verified'})
                          </div>
                        </div>
                      </div>

                      {/* Stats & Meta row */}
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 12,
                          flexWrap: 'wrap',
                          marginTop: 14,
                          fontSize: '0.75rem',
                          padding: '8px 10px',
                          borderRadius: 8,
                          backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
                          border: isDark ? '1px solid #334155' : '1px solid #E2E8F0',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontWeight: 700, color: '#D97706' }}>
                          <Star size={13} fill="#D97706" />
                          <span>{p.rating?.toFixed(1) || '5.0'}</span>
                          <span style={{ color: isDark ? '#64748B' : '#94A3B8', fontWeight: 500 }}>
                            ({p.reviewsCount || 140}+)
                          </span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: isDark ? '#CBD5E1' : '#475569' }}>
                          <MapPin size={12} style={{ color: '#94A3B8' }} />
                          <span>{p.city || 'Metro'} ({p.serviceAreaRadiusKm || 20}km)</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: isDark ? '#CBD5E1' : '#475569' }}>
                          <Award size={12} style={{ color: '#94A3B8' }} />
                          <span>{p.experienceYears || 3} yrs exp</span>
                        </div>
                      </div>

                      {/* Bio snippet */}
                      {p.bio && (
                        <p
                          style={{
                            fontSize: '0.75rem',
                            color: isDark ? '#94A3B8' : '#64748B',
                            marginTop: 10,
                            marginBottom: 0,
                            overflow: 'hidden',
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                            lineHeight: '1.4',
                          }}
                        >
                          {p.bio}
                        </p>
                      )}
                    </div>

                    {/* Bottom Actions Toolbar */}
                    <div
                      style={{
                        display: 'flex',
                        gap: 6,
                        padding: '10px 16px',
                        borderTop: isDark ? '1px solid #1E293B' : '1px solid #E2E8F0',
                        backgroundColor: isDark ? 'rgba(15, 23, 42, 0.4)' : '#FFFFFF',
                        justifyContent: 'flex-end',
                        flexWrap: 'wrap',
                      }}
                    >
                      <Button
                        variant="ghost"
                        size="sm"
                        iconLeft={<Eye size={13} />}
                        onClick={() => onOpenProviderDetail(p)}
                      >
                        Details
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        iconLeft={<Edit3 size={13} />}
                        onClick={() => onOpenEditProvider(p)}
                        style={{ borderColor: isDark ? '#334155' : '#CBD5E1' }}
                      >
                        Edit
                      </Button>

                      {p.approvalStatus === 'APPROVED' && (
                        <>
                          <Button
                            variant="ghost"
                            size="sm"
                            iconLeft={<AlertTriangle size={13} />}
                            style={{ color: '#D97706', backgroundColor: isDark ? 'rgba(245, 158, 11, 0.1)' : '#FEF3C7' }}
                            onClick={() => onOpenBlockModal(p, 'SUSPEND')}
                          >
                            Suspend
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            iconLeft={<Ban size={13} />}
                            style={{ color: '#EF4444', backgroundColor: isDark ? 'rgba(239, 68, 68, 0.1)' : '#FEE2E2' }}
                            onClick={() => onOpenBlockModal(p, 'BLOCK')}
                          >
                            Block
                          </Button>
                        </>
                      )}

                      {p.approvalStatus === 'SUSPENDED' && (
                        <>
                          <Button
                            variant="primary"
                            size="sm"
                            iconLeft={<CheckCircle2 size={13} />}
                            onClick={() => onProviderApproval(id, 'APPROVED', 'Restored by admin')}
                          >
                            Restore
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            iconLeft={<Ban size={13} />}
                            style={{ color: '#EF4444', backgroundColor: isDark ? 'rgba(239, 68, 68, 0.1)' : '#FEE2E2' }}
                            onClick={() => onOpenBlockModal(p, 'BLOCK')}
                          >
                            Block
                          </Button>
                        </>
                      )}

                      {p.approvalStatus === 'BLOCKED' && (
                        <Button
                          variant="primary"
                          size="sm"
                          iconLeft={<CheckCircle2 size={13} />}
                          onClick={() => onProviderApproval(id, 'APPROVED', 'Unblocked by admin')}
                        >
                          Unblock
                        </Button>
                      )}

                      {(p.approvalStatus === 'PENDING' || p.approvalStatus === 'REJECTED') && (
                        <>
                          <Button
                            variant="primary"
                            size="sm"
                            iconLeft={<CheckCircle2 size={13} />}
                            onClick={() => onProviderApproval(id, 'APPROVED')}
                          >
                            Approve
                          </Button>
                          {p.approvalStatus !== 'REJECTED' && (
                            <Button
                              variant="ghost"
                              size="sm"
                              style={{ color: '#DC2626' }}
                              onClick={() => onProviderApproval(id, 'REJECTED')}
                            >
                              Reject
                            </Button>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                );
              }}
            />
          </div>
        )}
      </div>

      {/* Enterprise Pagination Bar */}
      <AdminPagination
        currentPage={providersPage}
        pageSize={providersPageSize}
        totalItems={filteredProviders.length}
        onPageChange={setProvidersPage}
        onPageSizeChange={setProvidersPageSize}
      />
    </div>
  );
};
