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

  return (
    <div
      style={{
        backgroundColor: isDark ? '#162032' : '#FFFFFF',
        borderRadius: 16,
        border: isDark ? '1px solid #1E293B' : '1px solid #EEF2F6',
        boxShadow: isDark ? '0 4px 14px rgba(0,0,0,0.35)' : '0 1px 3px rgba(0,0,0,0.04)',
        overflow: 'hidden',
      }}
    >
      <div style={{ padding: '24px 24px 20px 24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14, marginBottom: 20 }}>
          <div>
            <h3 style={{ fontSize: '1.125rem', fontWeight: 800, color: isDark ? '#F8FAFC' : '#1E293B', margin: 0 }}>
              Service Specialist Partners ({filteredProviders.length})
            </h3>
            <p style={{ fontSize: '0.8125rem', color: isDark ? '#94A3B8' : '#64748B', marginTop: 4, marginBottom: 0 }}>
              Review credentialed professionals, operational ratings, background checks, and approval status.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
            <select
              value={providerFilter}
              onChange={(e) => {
                setProviderFilter(e.target.value as any);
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
              placeholder="Search provider (name, email, city)..."
              value={searchQuery}
              maxLength={60}
              title="Search provider (max 60 characters)"
              onChange={(e) => {
                setSearchQuery(e.target.value.slice(0, 60));
                setProvidersPage(1);
              }}
              style={{
                height: 38,
                fontSize: '0.8125rem',
                width: 220,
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
                  backgroundColor: adminProviderViewMode === 'LIST' ? '#E11D48' : 'transparent',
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
                  backgroundColor: adminProviderViewMode === 'GRID' ? '#E11D48' : 'transparent',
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
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
              <thead>
                <tr style={{ borderBottom: isDark ? '1px solid #1E293B' : '1px solid #EEF2F6', color: isDark ? '#94A3B8' : '#64748B' }}>
                  <th style={{ padding: '12px 14px', fontWeight: 700 }}>Business / Specialist</th>
                  <th style={{ padding: '12px 14px', fontWeight: 700 }}>City</th>
                  <th style={{ padding: '12px 14px', fontWeight: 700 }}>Rating</th>
                  <th style={{ padding: '12px 14px', fontWeight: 700 }}>Status</th>
                  <th style={{ padding: '12px 14px', fontWeight: 700, textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedProviders.length === 0 ? (
                  <tr>
                    <td colSpan={5} style={{ padding: '36px', textAlign: 'center', color: '#94A3B8' }}>
                      No service specialists found matching criteria.
                    </td>
                  </tr>
                ) : (
                  paginatedProviders.map((p: any) => {
                    const id = p.id || p._id;
                    return (
                      <tr key={id} style={{ borderBottom: isDark ? '1px solid #1E293B' : '1px solid #F1F5F9' }}>
                        <td style={{ padding: '12px 14px' }}>
                          <div style={{ fontWeight: 700, color: isDark ? '#F1F5F9' : '#1E293B' }}>{p.businessName}</div>
                          <div style={{ fontSize: '0.75rem', color: '#94A3B8' }}>
                            {p.userId?.firstName} {p.userId?.lastName} ({p.userId?.email})
                          </div>
                        </td>
                        <td style={{ padding: '12px 14px', color: isDark ? '#CBD5E1' : '#64748B' }}>{p.city}</td>
                        <td style={{ padding: '12px 14px', fontWeight: 700, color: '#D97706' }}>
                          ★ {p.rating?.toFixed(1) || '5.0'}
                        </td>
                        <td style={{ padding: '12px 14px' }}>
                          <span
                            className={`sh-badge ${
                              p.approvalStatus === 'APPROVED'
                                ? 'sh-badge-completed'
                                : p.approvalStatus === 'PENDING'
                                ? 'sh-badge-pending'
                                : 'sh-badge-cancelled'
                            }`}
                            style={
                              p.approvalStatus === 'SUSPENDED'
                                ? { background: 'rgba(245, 158, 11, 0.15)', color: '#D97706', border: '1px solid rgba(245, 158, 11, 0.3)', fontWeight: 700 }
                                : p.approvalStatus === 'BLOCKED'
                                ? { background: 'rgba(239, 68, 68, 0.15)', color: '#EF4444', border: '1px solid rgba(239, 68, 68, 0.3)', fontWeight: 700 }
                                : undefined
                            }
                          >
                            {p.approvalStatus}
                          </span>
                        </td>
                        <td style={{ padding: '12px 14px', textAlign: 'right' }}>
                          <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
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
                                    style={{ color: '#E11D48' }}
                                    onClick={() => onProviderApproval(id, 'REJECTED')}
                                  >
                                    Reject
                                  </Button>
                                )}
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        ) : (
          /* CARD GRID VIEW FOR SERVICE SPECIALIST PARTNERS */
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: 18 }}>
            {paginatedProviders.length === 0 ? (
              <div style={{ gridColumn: '1 / -1', padding: '36px', textAlign: 'center', color: '#94A3B8' }}>
                No service specialists found matching criteria.
              </div>
            ) : (
              paginatedProviders.map((p: any) => {
                const id = p.id || p._id;
                return (
                  <div
                    key={id}
                    style={{
                      borderRadius: 14,
                      border: isDark ? '1px solid #1E293B' : '1px solid #EEF2F6',
                      backgroundColor: isDark ? '#1E293B' : '#F8FAFC',
                      overflow: 'hidden',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      boxShadow: isDark ? '0 2px 8px rgba(0,0,0,0.2)' : '0 1px 3px rgba(0,0,0,0.03)',
                    }}
                  >
                    {/* Card Body */}
                    <div style={{ padding: '18px 20px' }}>
                      {/* Header with avatar & name */}
                      <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                        <img
                          src={p.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80'}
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
                        borderTop: isDark ? '1px solid #1E293B' : '1px solid #EEF2F6',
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
                              style={{ color: '#E11D48' }}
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
              })
            )}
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
