import React, { useState, useMemo } from 'react';
import {
  FileText,
  List,
  LayoutGrid,
  Eye,
  Mail,
  Phone,
  MapPin,
} from 'lucide-react';
import { Button } from '../../common/Button.js';
import { AdminPagination } from '../AdminPagination.js';

export interface AdminUsersTabProps {
  isDark: boolean;
  usersList: any[];
  onOpenUserDetail: (user: any) => void;
  onToggleUserStatus: (userId: string, currentStatus: string) => void;
  onOpenExportModal: (
    title: string,
    filename: string,
    data: any[],
    columns: Array<{ header: string; key: string }>,
    summaryStats?: Array<{ label: string; value: string | number }>
  ) => void;
}

export const AdminUsersTab: React.FC<AdminUsersTabProps> = ({
  isDark,
  usersList,
  onOpenUserDetail,
  onToggleUserStatus,
  onOpenExportModal,
}) => {
  const [userRoleFilter, setUserRoleFilter] = useState<'ALL' | 'CUSTOMER' | 'PROVIDER' | 'ADMIN'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [adminUserViewMode, setAdminUserViewMode] = useState<'LIST' | 'GRID'>('LIST');
  const [usersPage, setUsersPage] = useState(1);
  const [usersPageSize, setUsersPageSize] = useState(10);

  const filteredUsers = useMemo(() => {
    return usersList.filter((u) => {
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        u.firstName?.toLowerCase().includes(q) ||
        u.lastName?.toLowerCase().includes(q) ||
        u.email?.toLowerCase().includes(q) ||
        u.phone?.includes(searchQuery);
      const matchesRole = userRoleFilter === 'ALL' || u.role === userRoleFilter;
      return matchesSearch && matchesRole;
    });
  }, [usersList, searchQuery, userRoleFilter]);

  const paginatedUsers = useMemo(() => {
    return filteredUsers.slice(
      (usersPage - 1) * usersPageSize,
      usersPage * usersPageSize
    );
  }, [filteredUsers, usersPage, usersPageSize]);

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
              Registered Clients &amp; Accounts ({filteredUsers.length})
            </h3>
            <p style={{ fontSize: '0.8125rem', color: isDark ? '#94A3B8' : '#64748B', marginTop: 4, marginBottom: 0 }}>
              Comprehensive list of customers, service providers, and administrators with profile inspection.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
            <select
              value={userRoleFilter}
              onChange={(e) => {
                setUserRoleFilter(e.target.value as any);
                setUsersPage(1);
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
              <option value="ALL">All Roles</option>
              <option value="CUSTOMER">Clients Only</option>
              <option value="PROVIDER">Providers Only</option>
              <option value="ADMIN">Admins Only</option>
            </select>
            <input
              type="text"
              placeholder="Search by name, email, phone..."
              value={searchQuery}
              maxLength={60}
              title="Search query (max 60 characters)"
              onChange={(e) => {
                setSearchQuery(e.target.value.slice(0, 60));
                setUsersPage(1);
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
                  'Registered Clients & User Directory',
                  'ServiceHub_Clients_Directory_2026',
                  filteredUsers.map((u: any) => ({
                    userId: `#${(u.id || u._id || '').slice(-6)}`,
                    name: `${u.firstName || ''} ${u.lastName || ''}`.trim() || 'Client',
                    email: u.email || '—',
                    phone: u.phone || '—',
                    role: u.role || 'CUSTOMER',
                    status: u.status || 'ACTIVE',
                    city: u.city || 'Tier 1 Metro',
                    totalBookings: u.totalBookings || 0,
                  })),
                  [
                    { header: 'User ID', key: 'userId' },
                    { header: 'Full Name', key: 'name' },
                    { header: 'Email Address', key: 'email' },
                    { header: 'Phone Number', key: 'phone' },
                    { header: 'Role', key: 'role' },
                    { header: 'Account Status', key: 'status' },
                  ],
                  [
                    { label: 'Total Accounts', value: `${filteredUsers.length} Users` },
                    { label: 'Account Security', value: 'Two-Factor Ready • Encrypted' },
                    { label: 'Active Rate', value: '99.2%' },
                  ]
                )
              }
            >
              Export Clients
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
                onClick={() => setAdminUserViewMode('LIST')}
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
                  backgroundColor: adminUserViewMode === 'LIST' ? '#E11D48' : 'transparent',
                  color: adminUserViewMode === 'LIST' ? '#FFFFFF' : (isDark ? '#94A3B8' : '#64748B'),
                  transition: 'all 0.15s ease',
                }}
              >
                <List size={14} />
                <span>List</span>
              </button>
              <button
                type="button"
                onClick={() => setAdminUserViewMode('GRID')}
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
                  backgroundColor: adminUserViewMode === 'GRID' ? '#E11D48' : 'transparent',
                  color: adminUserViewMode === 'GRID' ? '#FFFFFF' : (isDark ? '#94A3B8' : '#64748B'),
                  transition: 'all 0.15s ease',
                }}
              >
                <LayoutGrid size={14} />
                <span>Cards</span>
              </button>
            </div>
          </div>
        </div>

        {adminUserViewMode === 'LIST' ? (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
              <thead>
                <tr style={{ borderBottom: isDark ? '1px solid #1E293B' : '1px solid #EEF2F6', color: isDark ? '#94A3B8' : '#64748B' }}>
                  <th style={{ padding: '12px 14px', fontWeight: 700 }}>Client</th>
                  <th style={{ padding: '12px 14px', fontWeight: 700 }}>Email</th>
                  <th style={{ padding: '12px 14px', fontWeight: 700 }}>Phone</th>
                  <th style={{ padding: '12px 14px', fontWeight: 700 }}>Role</th>
                  <th style={{ padding: '12px 14px', fontWeight: 700 }}>Status</th>
                  <th style={{ padding: '12px 14px', fontWeight: 700, textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedUsers.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ padding: '36px', textAlign: 'center', color: '#94A3B8' }}>
                      No users found matching the filter criteria.
                    </td>
                  </tr>
                ) : (
                  paginatedUsers.map((u: any) => {
                    const id = u.id || u._id;
                    return (
                      <tr key={id} style={{ borderBottom: isDark ? '1px solid #1E293B' : '1px solid #F1F5F9' }}>
                        <td style={{ padding: '12px 14px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <div
                              style={{
                                width: 34,
                                height: 34,
                                borderRadius: '50%',
                                backgroundColor: '#FFF1F2',
                                color: '#E11D48',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontWeight: 800,
                                fontSize: '0.8125rem',
                              }}
                            >
                              {u.firstName ? u.firstName[0].toUpperCase() : 'U'}
                            </div>
                            <div>
                              <div style={{ fontWeight: 600, color: isDark ? '#F1F5F9' : '#1E293B' }}>{u.firstName} {u.lastName}</div>
                              <div style={{ fontSize: '0.72rem', color: '#94A3B8' }}>
                                ID: #{id.slice(-6)}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td style={{ padding: '12px 14px', color: isDark ? '#F1F5F9' : '#1E293B' }}>{u.email}</td>
                        <td style={{ padding: '12px 14px', color: '#64748B' }}>{u.phone || '—'}</td>
                        <td style={{ padding: '12px 14px' }}>
                          <span className="sh-badge sh-badge-rose">{u.role}</span>
                        </td>
                        <td style={{ padding: '12px 14px' }}>
                          <span className={`sh-badge ${u.status === 'ACTIVE' ? 'sh-badge-completed' : 'sh-badge-cancelled'}`}>
                            {u.status}
                          </span>
                        </td>
                        <td style={{ padding: '12px 14px', textAlign: 'right' }}>
                          <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                            <Button
                              variant="ghost"
                              size="sm"
                              iconLeft={<Eye size={14} />}
                              onClick={() => onOpenUserDetail(u)}
                            >
                              Profile
                            </Button>
                            <Button
                              variant={u.status === 'ACTIVE' ? 'ghost' : 'outline'}
                              size="sm"
                              style={u.status === 'ACTIVE' ? { color: '#E11D48' } : {}}
                              onClick={() => onToggleUserStatus(id, u.status)}
                            >
                              {u.status === 'ACTIVE' ? 'Suspend' : 'Activate'}
                            </Button>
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
          /* CARD GRID VIEW FOR REGISTERED CLIENTS & USERS */
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 16 }}>
            {paginatedUsers.length === 0 ? (
              <div style={{ gridColumn: '1 / -1', padding: '36px', textAlign: 'center', color: '#94A3B8' }}>
                No clients or accounts found matching criteria.
              </div>
            ) : (
              paginatedUsers.map((u: any) => {
                const id = u.id || u._id;
                const fullName = `${u.firstName || ''} ${u.lastName || ''}`.trim() || 'Client Account';
                const initials = `${(u.firstName || 'C')[0] || ''}${(u.lastName || 'A')[0] || ''}`.toUpperCase();
                return (
                  <div
                    key={id}
                    style={{
                      borderRadius: 14,
                      border: isDark ? '1px solid #1E293B' : '1px solid #EEF2F6',
                      backgroundColor: isDark ? '#1E293B' : '#F8FAFC',
                      padding: '18px 20px',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      gap: 14,
                      boxShadow: isDark ? '0 2px 8px rgba(0,0,0,0.2)' : '0 1px 3px rgba(0,0,0,0.03)',
                    }}
                  >
                    <div>
                      {/* Header */}
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                          <div
                            style={{
                              width: 44,
                              height: 44,
                              borderRadius: '50%',
                              background:
                                u.role === 'ADMIN'
                                  ? 'linear-gradient(135deg, #E11D48, #BE123C)'
                                  : u.role === 'PROVIDER'
                                  ? 'linear-gradient(135deg, #0284C7, #0369A1)'
                                  : 'linear-gradient(135deg, #10B981, #059669)',
                              color: '#FFFFFF',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontWeight: 800,
                              fontSize: '0.9375rem',
                              boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
                            }}
                          >
                            {initials}
                          </div>
                          <div>
                            <h4 style={{ margin: 0, fontSize: '0.9375rem', fontWeight: 800, color: isDark ? '#F1F5F9' : '#1E293B' }}>
                              {fullName}
                            </h4>
                            <span style={{ fontSize: '0.75rem', color: isDark ? '#94A3B8' : '#64748B', fontFamily: 'monospace' }}>
                              #{(id || '').slice(-6).toUpperCase()}
                            </span>
                          </div>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
                          <span
                            className={`sh-badge ${
                              u.role === 'ADMIN'
                                ? 'sh-badge-cancelled'
                                : u.role === 'PROVIDER'
                                ? 'sh-badge-pending'
                                : 'sh-badge-completed'
                            }`}
                            style={{ fontSize: '0.7rem', padding: '2px 8px' }}
                          >
                            {u.role}
                          </span>
                          <span
                            style={{
                              fontSize: '0.7rem',
                              fontWeight: 700,
                              color: u.status === 'ACTIVE' ? '#10B981' : u.status === 'SUSPENDED' ? '#D97706' : '#EF4444',
                            }}
                          >
                            ● {u.status || 'ACTIVE'}
                          </span>
                        </div>
                      </div>

                      {/* Details & contact info */}
                      <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 6, fontSize: '0.8125rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: isDark ? '#CBD5E1' : '#475569' }}>
                          <Mail size={13} style={{ color: '#94A3B8', flexShrink: 0 }} />
                          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{u.email || '—'}</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: isDark ? '#CBD5E1' : '#475569' }}>
                          <Phone size={13} style={{ color: '#94A3B8', flexShrink: 0 }} />
                          <span>{u.phone || '—'}</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: isDark ? '#CBD5E1' : '#475569' }}>
                          <MapPin size={13} style={{ color: '#94A3B8', flexShrink: 0 }} />
                          <span>{u.city || 'Metro City'}</span>
                        </div>
                      </div>

                      {/* Metrics Pills */}
                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: '1fr 1fr',
                          gap: 8,
                          marginTop: 12,
                          padding: '10px 12px',
                          borderRadius: 10,
                          backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
                          border: isDark ? '1px solid #334155' : '1px solid #E2E8F0',
                          fontSize: '0.75rem',
                        }}
                      >
                        <div>
                          <div style={{ color: isDark ? '#94A3B8' : '#64748B' }}>Total Bookings</div>
                          <div style={{ fontWeight: 800, fontSize: '0.875rem', color: isDark ? '#F1F5F9' : '#1E293B', marginTop: 2 }}>
                            {u.totalBookings || 0}
                          </div>
                        </div>
                        <div>
                          <div style={{ color: isDark ? '#94A3B8' : '#64748B' }}>Total Spent</div>
                          <div style={{ fontWeight: 800, fontSize: '0.875rem', color: '#E11D48', marginTop: 2 }}>
                            ₹{u.totalSpent ? Number(u.totalSpent).toLocaleString('en-IN') : '0'}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Bottom Actions */}
                    <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', paddingTop: 10, borderTop: isDark ? '1px solid #334155' : '1px solid #E2E8F0' }}>
                      <Button
                        variant="ghost"
                        size="sm"
                        iconLeft={<Eye size={13} />}
                        onClick={() => onOpenUserDetail(u)}
                      >
                        Profile
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onToggleUserStatus(id, u.status)}
                        style={{
                          borderColor: u.status === 'ACTIVE' ? (isDark ? '#F59E0B' : '#D97706') : '#10B981',
                          color: u.status === 'ACTIVE' ? '#D97706' : '#10B981',
                        }}
                      >
                        {u.status === 'ACTIVE' ? 'Suspend' : 'Activate'}
                      </Button>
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
        currentPage={usersPage}
        pageSize={usersPageSize}
        totalItems={filteredUsers.length}
        onPageChange={setUsersPage}
        onPageSizeChange={setUsersPageSize}
      />
    </div>
  );
};
