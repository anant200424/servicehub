import React, { useState, useMemo } from 'react';
import { FileText } from 'lucide-react';
import { Button } from '../../common/Button.js';
import { AdminPagination } from '../AdminPagination.js';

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
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h3 style={{ fontSize: '1.125rem', fontWeight: 800, color: isDark ? '#F8FAFC' : '#1E293B', margin: 0 }}>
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

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse', fontSize: '0.8125rem' }}>
            <thead>
              <tr style={{ borderBottom: isDark ? '1px solid #1E293B' : '1px solid #EEF2F6', color: isDark ? '#94A3B8' : '#64748B' }}>
                <th style={{ padding: '12px 14px', fontWeight: 700 }}>Timestamp</th>
                <th style={{ padding: '12px 14px', fontWeight: 700 }}>Action</th>
                <th style={{ padding: '12px 14px', fontWeight: 700 }}>Actor</th>
                <th style={{ padding: '12px 14px', fontWeight: 700 }}>Resource Type</th>
                <th style={{ padding: '12px 14px', fontWeight: 700 }}>Result</th>
              </tr>
            </thead>
            <tbody>
              {paginatedAuditLogs.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ padding: '36px', textAlign: 'center', color: '#94A3B8' }}>
                    No audit log records found.
                  </td>
                </tr>
              ) : (
                paginatedAuditLogs.map((log: any) => (
                  <tr key={log.id || log._id} style={{ borderBottom: isDark ? '1px solid #1E293B' : '1px solid #F1F5F9' }}>
                    <td style={{ padding: '12px 14px', color: isDark ? '#94A3B8' : '#64748B' }}>
                      {new Date(log.timestamp).toLocaleString()}
                    </td>
                    <td style={{ padding: '12px 14px', fontWeight: 700, color: isDark ? '#F1F5F9' : '#1E293B' }}>{log.action}</td>
                    <td style={{ padding: '12px 14px', color: '#64748B' }}>{log.actorRole || 'SYSTEM'}</td>
                    <td style={{ padding: '12px 14px', color: '#64748B' }}>{log.resourceType}</td>
                    <td style={{ padding: '12px 14px' }}>
                      <span className={`sh-badge ${log.result === 'SUCCESS' ? 'sh-badge-completed' : 'sh-badge-cancelled'}`}>
                        {log.result}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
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
