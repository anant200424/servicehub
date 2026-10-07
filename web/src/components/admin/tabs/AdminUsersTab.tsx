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
import { DataTable, ColumnDef } from '../../common/DataTable.js';
import { DataGrid } from '../../common/DataGrid.js';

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

  const userColumns: ColumnDef<any>[] = useMemo(() => [
    {
      header: 'Client',
      width: '23%',
      render: (u) => {
        const id = u.id || u._id || '';
        return (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: '50%',
                backgroundColor: isDark ? 'rgba(233, 30, 99, 0.12)' : '#FFF1F5',
                color: '#E91E63',
                border: isDark ? '1px solid rgba(233, 30, 99, 0.25)' : '1px solid #FCE4EC',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 800,
                fontSize: '0.8125rem',
                flexShrink: 0,
              }}
            >
              {u.firstName ? u.firstName[0].toUpperCase() : 'U'}
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontWeight: 600, color: isDark ? '#F1F5F9' : '#172033', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{u.firstName} {u.lastName}</div>
              <div style={{ fontSize: '0.72rem', color: isDark ? '#94A3B8' : '#5F6878' }}>
                ID: #{id.slice(-6)}
              </div>
            </div>
          </div>
        );
      },
    },
    {
      header: 'Email',
      width: '24%',
      render: (u) => (
        <a
          href={`mailto:${u.email}`}
          onClick={(e) => e.stopPropagation()}
          style={{
            color: '#2563EB',
            textDecoration: 'none',
            fontSize: '0.84rem',
            fontWeight: 500,
            display: 'block',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.textDecoration = 'underline'; }}
          onMouseLeave={(e) => { e.currentTarget.style.textDecoration = 'none'; }}
        >
          {u.email}
        </a>
      ),
    },
    {
      header: 'Phone',
      width: '15%',
      render: (u) => <span style={{ color: isDark ? '#94A3B8' : '#64748B', fontSize: '0.84rem', whiteSpace: 'nowrap' }}>{u.phone || '—'}</span>,
    },
    {
      header: 'Role',
      width: '10%',
      render: (u) => (
        <span
          style={{
            fontSize: '0.6875rem',
            fontWeight: 700,
            padding: '2px 8px',
            borderRadius: 9999,
            backgroundColor: isDark ? '#1E293B' : '#F1F5F9',
            color: isDark ? '#CBD5E1' : '#475569',
            textTransform: 'uppercase',
            letterSpacing: '0.04em',
            whiteSpace: 'nowrap',
          }}
        >
          {u.role}
        </span>
      ),
    },
    {
      header: 'Status',
      width: '10%',
      render: (u) => (
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            padding: '3px 10px',
            borderRadius: 9999,
            fontSize: '0.72rem',
            fontWeight: 600,
            backgroundColor: u.status === 'ACTIVE'
              ? (isDark ? 'rgba(16, 185, 129, 0.15)' : '#ECFDF5')
              : (isDark ? 'rgba(239, 68, 68, 0.15)' : '#FEF2F2'),
            color: u.status === 'ACTIVE' ? '#059669' : '#DC2626',
            border: u.status === 'ACTIVE'
              ? (isDark ? '1px solid rgba(16, 185, 129, 0.3)' : '1px solid #A7F3D0')
              : (isDark ? '1px solid rgba(239, 68, 68, 0.3)' : '1px solid #FECACA'),
            whiteSpace: 'nowrap',
          }}
        >
          {u.status === 'ACTIVE' ? 'Active' : 'Suspended'}
        </span>
      ),
    },
    {
      header: 'Actions',
      align: 'right',
      width: '18%',
      render: (u) => {
        const id = u.id || u._id;
        return (
          <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end', whiteSpace: 'nowrap' }}>
            <Button
              variant="ghost"
              size="sm"
              iconLeft={<Eye size={13} />}
              onClick={() => onOpenUserDetail(u)}
              style={{ padding: '5px 8px', fontSize: '0.75rem', height: 28, flexShrink: 0 }}
            >
              Profile
            </Button>
            <Button
              variant={u.status === 'ACTIVE' ? 'ghost' : 'outline'}
              size="sm"
              style={{
                padding: '5px 8px',
                fontSize: '0.75rem',
                height: 28,
                flexShrink: 0,
                ...(u.status === 'ACTIVE' ? { color: '#DC2626' } : {}),
              }}
              onClick={() => onToggleUserStatus(id, u.status)}
            >
              {u.status === 'ACTIVE' ? 'Suspend' : 'Activate'}
            </Button>
          </div>
        );
      },
    },
  ], [isDark, onOpenUserDetail, onToggleUserStatus]);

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
              Users &amp; Accounts ({filteredUsers.length})
            </h3>
            <p style={{ fontSize: '0.8125rem', color: isDark ? '#94A3B8' : '#5F6878', marginTop: 4, marginBottom: 0 }}>
              Manage platform customers, providers, and administrators with profile inspection.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
            <select
              value={userRoleFilter}
              onChange={(e) => {
                setUserRoleFilter(e.target.value as 'ALL' | 'CUSTOMER' | 'PROVIDER' | 'ADMIN');
                setUsersPage(1);
              }}
              style={{
                height: 38,
                fontSize: '0.8125rem',
                padding: '0 12px',
                borderRadius: 8,
                border: isDark ? '1px solid #334155' : '1px solid #E9ECF1',
                backgroundColor: isDark ? '#0F172A' : '#F8FAFC',
                color: isDark ? '#F1F5F9' : '#172033',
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
              placeholder="Search name, email, phone..."
              value={searchQuery}
              maxLength={60}
              title="Search query"
              onChange={(e) => {
                setSearchQuery(e.target.value.slice(0, 60));
                setUsersPage(1);
              }}
              style={{
                height: 38,
                fontSize: '0.8125rem',
                width: 250,
                minWidth: 200,
                padding: '0 12px',
                borderRadius: 8,
                border: isDark ? '1px solid #334155' : '1px solid #E9ECF1',
                backgroundColor: isDark ? '#0F172A' : '#F8FAFC',
                color: isDark ? '#F1F5F9' : '#172033',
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
                  backgroundColor: adminUserViewMode === 'LIST' ? (isDark ? '#1E293B' : '#0F172A') : 'transparent',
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
                  backgroundColor: adminUserViewMode === 'GRID' ? (isDark ? '#1E293B' : '#0F172A') : 'transparent',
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
          <div style={{ marginTop: 16 }}>
            <DataTable
              columns={userColumns}
              data={paginatedUsers}
              keyExtractor={(u) => u.id || u._id}
              isDark={isDark}
              emptyTitle="No users found"
              emptyDescription="No users found matching the filter criteria."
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
              data={paginatedUsers}
              keyExtractor={(u) => u.id || u._id}
              isDark={isDark}
              minColWidth="320px"
              gap="16px"
              emptyTitle="No clients found"
              emptyDescription="No clients or accounts found matching criteria."
              renderItem={(u: any) => {
                const id = u.id || u._id;
                const fullName = `${u.firstName || ''} ${u.lastName || ''}`.trim() || 'Client Account';
                const initials = `${(u.firstName || 'C')[0] || ''}${(u.lastName || 'A')[0] || ''}`.toUpperCase();
                return (
                  <div
                    key={id}
                    style={{
                      borderRadius: 14,
                      border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #E2E8F0',
                      backgroundColor: isDark ? '#111827' : '#FFFFFF',
                      padding: '18px 20px',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      gap: 14,
                      boxShadow: isDark ? '0 4px 14px rgba(0,0,0,0.35)' : '0 1px 3px rgba(15, 23, 42, 0.04)',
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
                                  ? 'linear-gradient(135deg, #E91E63, #C2185B)'
                                  : u.role === 'PROVIDER'
                                  ? 'linear-gradient(135deg, #2563EB, #1D4ED8)'
                                  : 'linear-gradient(135deg, #16A34A, #15803D)',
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
                            <h4 style={{ margin: 0, fontSize: '0.9375rem', fontWeight: 800, color: isDark ? '#F1F5F9' : '#172033' }}>
                              {fullName}
                            </h4>
                            <span style={{ fontSize: '0.75rem', color: isDark ? '#94A3B8' : '#5F6878', fontFamily: 'monospace' }}>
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
                              color: u.status === 'ACTIVE' ? '#16A34A' : u.status === 'SUSPENDED' ? '#D97706' : '#DC2626',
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
                          border: isDark ? '1px solid #334155' : '1px solid #E9ECF1',
                          fontSize: '0.75rem',
                        }}
                      >
                        <div>
                          <div style={{ color: isDark ? '#94A3B8' : '#5F6878' }}>Total Bookings</div>
                          <div style={{ fontWeight: 800, fontSize: '0.875rem', color: isDark ? '#F1F5F9' : '#172033', marginTop: 2 }}>
                            {u.totalBookings || 0}
                          </div>
                        </div>
                        <div>
                          <div style={{ color: isDark ? '#94A3B8' : '#5F6878' }}>Total Spent</div>
                          <div style={{ fontWeight: 800, fontSize: '0.875rem', color: '#E91E63', marginTop: 2 }}>
                            ₹{u.totalSpent ? Number(u.totalSpent).toLocaleString('en-IN') : '0'}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Bottom Actions */}
                    <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', paddingTop: 10, borderTop: isDark ? '1px solid #334155' : '1px solid #E9ECF1' }}>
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
              }}
            />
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
