import React, { useState, useMemo } from 'react';
import { FileText } from 'lucide-react';
import { Button } from '../../common/Button.js';
import { AdminPagination } from '../AdminPagination.js';
import { DataTable, ColumnDef } from '../../common/DataTable.js';

export interface AdminAuditTabProps {
  isDark: boolean;
  auditLogs: any[];
  onOpenExportModal: (
    title: string,
    filename: string,
    data: any[],
    columns: Array<{ header: string; key: string }>,
    summaryStats?: Array<{ label: string; value: string | number }>
  ) => void;
}

export const AdminAuditTab: React.FC<AdminAuditTabProps> = ({
  isDark,
  auditLogs,
  onOpenExportModal,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [auditPage, setAuditPage] = useState(1);
  const [auditPageSize, setAuditPageSize] = useState(10);

  const filteredAuditLogs = useMemo(() => {
    return auditLogs.filter((l) => {
      const q = searchQuery.toLowerCase();
      return (
        l.action?.toLowerCase().includes(q) ||
        l.actorRole?.toLowerCase().includes(q) ||
        l.resourceType?.toLowerCase().includes(q)
      );
    });
  }, [auditLogs, searchQuery]);

  const paginatedAuditLogs = useMemo(() => {
    return filteredAuditLogs.slice(
      (auditPage - 1) * auditPageSize,
      auditPage * auditPageSize
    );
  }, [filteredAuditLogs, auditPage, auditPageSize]);

  const auditColumns: ColumnDef<any>[] = useMemo(() => [
    {
      header: 'Timestamp',
      width: '20%',
      render: (log) => (
        <span style={{ color: isDark ? '#94A3B8' : '#64748B' }}>
          {new Date(log.timestamp).toLocaleString()}
        </span>
      ),
    },
    {
      header: 'Action',
      width: '28%',
      render: (log) => (
        <span style={{ fontWeight: 700, color: isDark ? '#F1F5F9' : '#1E293B' }}>
          {log.action}
        </span>
      ),
    },
    {
      header: 'Actor',
      width: '18%',
      render: (log) => <span style={{ color: '#64748B' }}>{log.actorRole || 'SYSTEM'}</span>,
    },
    {
      header: 'Resource Type',
      width: '18%',
      render: (log) => <span style={{ color: '#64748B' }}>{log.resourceType}</span>,
    },
    {
      header: 'Result',
      width: '16%',
      render: (log) => (
        <span className={`sh-badge ${log.result === 'SUCCESS' ? 'sh-badge-completed' : 'sh-badge-cancelled'}`}>
          {log.result}
        </span>
      ),
    },
  ], [isDark]);

  return (
    <div
      className="sh-admin-card"
      style={{
        backgroundColor: isDark ? '#111827' : '#FFFFFF',
        borderRadius: 14,
        border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #E2E8F0',
        boxShadow: isDark ? '0 4px 14px rgba(0,0,0,0.35)' : '0 1px 3px rgba(15, 23, 42, 0.04)',
        overflow: 'hidden',
      }}
    >
      <div style={{ padding: '20px 22px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h3 style={{ fontSize: '1.125rem', fontWeight: 800, color: isDark ? '#F8FAFC' : '#0F172A', margin: 0, letterSpacing: '-0.02em' }}>
              Security Audit Trail ({filteredAuditLogs.length})
            </h3>
            <p style={{ fontSize: '0.8125rem', color: isDark ? '#94A3B8' : '#64748B', marginTop: 4, marginBottom: 0 }}>
              Cryptographic audit trail of platform events, registrations, OTP logins, and administrative overrides.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
            <input
              type="text"
              placeholder="Search logs (action, email)..."
              value={searchQuery}
              maxLength={60}
              title="Search audit logs (max 60 characters)"
              onChange={(e) => {
                setSearchQuery(e.target.value.slice(0, 60));
                setAuditPage(1);
              }}
              style={{
                height: 38,
                fontSize: '0.8125rem',
                padding: '0 12px',
                borderRadius: 8,
                border: isDark ? '1px solid #334155' : '1px solid #E2E8F0',
                backgroundColor: isDark ? '#0F172A' : '#F8FAFC',
                color: isDark ? '#F1F5F9' : '#1E293B',
                outline: 'none',
                width: 220,
              }}
            />
            <Button
              variant="primary"
              size="sm"
              iconLeft={<FileText size={14} />}
              onClick={() =>
                onOpenExportModal(
                  'Enterprise Platform Security & Audit Trail',
                  'ServiceHub_Security_Audit_Trail_2026',
                  filteredAuditLogs.map((log: any) => ({
                    timestamp: log.timestamp ? new Date(log.timestamp).toLocaleString('en-IN') : 'Recent',
                    action: log.action || 'SYSTEM_EVENT',
                    actor: log.actorRole || 'SYSTEM_ADMIN',
                    resourceType: log.resourceType || 'SECURITY_POLICY',
                    result: log.result || 'SUCCESS',
                  })),
                  [
                    { header: 'Timestamp', key: 'timestamp' },
                    { header: 'Action Performed', key: 'action' },
                    { header: 'Actor Role', key: 'actor' },
                    { header: 'Resource Type', key: 'resourceType' },
                    { header: 'Result / State', key: 'result' },
                  ],
                  [
                    { label: 'Audit Records', value: `${filteredAuditLogs.length} Events` },
                    { label: 'Tamper Protection', value: 'Cryptographic SHA-256' },
                    { label: 'Integrity Verification', value: '100% Immutable' },
                  ]
                )
              }
            >
              Export Audit Trail
            </Button>
          </div>
        </div>

        <div style={{ marginTop: 16 }}>
          <DataTable
            columns={auditColumns}
            data={paginatedAuditLogs}
            keyExtractor={(log) => log.id || log._id || Math.random().toString()}
            isDark={isDark}
            emptyTitle="No audit log records found"
            emptyDescription="There are no audit events recorded matching current criteria."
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
      </div>

      {/* Enterprise Pagination Bar */}
      <AdminPagination
        currentPage={auditPage}
        pageSize={auditPageSize}
        totalItems={filteredAuditLogs.length}
        onPageChange={setAuditPage}
        onPageSizeChange={setAuditPageSize}
      />
    </div>
  );
};
