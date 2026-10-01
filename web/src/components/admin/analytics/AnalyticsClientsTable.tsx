import React from 'react';
import { Search, CheckCircle2 } from 'lucide-react';
import { AnalyticsClientItem } from './types';

export interface AnalyticsClientsTableProps {
  isDark: boolean;
  filteredClients: AnalyticsClientItem[];
  clientSearch: string;
  setClientSearch: (val: string) => void;
}

export const AnalyticsClientsTable: React.FC<AnalyticsClientsTableProps> = ({
  isDark,
  filteredClients,
  clientSearch,
  setClientSearch,
}) => {
  return (
    <div
      style={{
        backgroundColor: isDark ? '#162032' : '#FFFFFF',
        borderRadius: 16,
        padding: '24px',
        border: isDark ? '1px solid #1E293B' : '1px solid #EEF2F6',
        boxShadow: isDark ? '0 4px 14px rgba(0,0,0,0.35)' : '0 1px 3px rgba(0,0,0,0.04)',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14, marginBottom: 18 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: isDark ? '#F8FAFC' : '#0F172A', margin: 0 }}>
              Client Intelligence &amp; High-Value Customers (Client Info)
            </h3>
            <span
              style={{
                fontSize: '0.72rem',
                fontWeight: 700,
                color: isDark ? '#38BDF8' : '#0284C7',
                backgroundColor: isDark ? 'rgba(2, 132, 199, 0.2)' : '#E0F2FE',
                border: isDark ? '1px solid rgba(56, 189, 248, 0.3)' : 'none',
                padding: '2px 8px',
                borderRadius: 9999,
              }}
            >
              {filteredClients.length} Featured Clients
            </span>
          </div>
          <p style={{ fontSize: '0.8125rem', color: isDark ? '#94A3B8' : '#64748B', margin: '4px 0 0 0' }}>
            Lifetime buy volume, completed doorstep orders, and category preferences across active client profiles.
          </p>
        </div>

        <div style={{ position: 'relative', width: 240 }}>
          <Search size={15} color={isDark ? '#64748B' : '#94A3B8'} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
          <input
            type="text"
            placeholder="Search client name, email..."
            value={clientSearch}
            onChange={(e) => setClientSearch(e.target.value)}
            style={{
              width: '100%',
              padding: '8px 12px 8px 34px',
              borderRadius: 8,
              border: isDark ? '1px solid #334155' : '1px solid #E2E8F0',
              fontSize: '0.8125rem',
              outline: 'none',
              backgroundColor: isDark ? '#0F172A' : '#F8FAFC',
              color: isDark ? '#F8FAFC' : '#0F172A',
            }}
          />
        </div>
      </div>

      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8125rem' }}>
          <thead>
            <tr style={{ borderBottom: isDark ? '1px solid #1E293B' : '1px solid #EEF2F6', backgroundColor: isDark ? '#0F172A' : '#F8FAFC', textAlign: 'left' }}>
              <th style={{ padding: '12px 16px', fontWeight: 700, color: isDark ? '#94A3B8' : '#64748B' }}>Client / Customer</th>
              <th style={{ padding: '12px 16px', fontWeight: 700, color: isDark ? '#94A3B8' : '#64748B' }}>Contact Phone</th>
              <th style={{ padding: '12px 16px', fontWeight: 700, color: isDark ? '#94A3B8' : '#64748B' }}>Total Orders</th>
              <th style={{ padding: '12px 16px', fontWeight: 700, color: isDark ? '#94A3B8' : '#64748B' }}>Lifetime Buy (Spend)</th>
              <th style={{ padding: '12px 16px', fontWeight: 700, color: isDark ? '#94A3B8' : '#64748B' }}>Preferred Category</th>
              <th style={{ padding: '12px 16px', fontWeight: 700, color: isDark ? '#94A3B8' : '#64748B' }}>Status</th>
            </tr>
          </thead>
          <tbody>
            {filteredClients.map((client) => (
              <tr
                key={client.id}
                style={{
                  borderBottom: isDark ? '1px solid #1E293B' : '1px solid #F1F5F9',
                  transition: 'background-color 0.15s ease',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = isDark ? '#1E293B' : '#FFF5F7')}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
              >
                <td style={{ padding: '14px 16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <img
                      src={client.avatar}
                      alt={client.name}
                      style={{ width: 34, height: 34, borderRadius: '50%', objectFit: 'cover' }}
                    />
                    <div>
                      <div style={{ fontWeight: 700, color: isDark ? '#F8FAFC' : '#0F172A', display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span>{client.name}</span>
                        {client.verified && (
                          <span title="Verified Customer">
                            <CheckCircle2 size={13} color="#10B981" />
                          </span>
                        )}
                      </div>
                      <div style={{ fontSize: '0.72rem', color: isDark ? '#94A3B8' : '#64748B' }}>{client.email}</div>
                    </div>
                  </div>
                </td>
                <td style={{ padding: '14px 16px', color: isDark ? '#CBD5E1' : '#475569', fontWeight: 500 }}>
                  {client.phone}
                </td>
                <td style={{ padding: '14px 16px' }}>
                  <span
                    style={{
                      padding: '3px 8px',
                      borderRadius: 6,
                      backgroundColor: isDark ? '#1E293B' : '#F1F5F9',
                      fontWeight: 700,
                      color: isDark ? '#F8FAFC' : '#0F172A',
                      border: isDark ? '1px solid #334155' : 'none',
                    }}
                  >
                    {client.totalOrders} Bookings
                  </span>
                </td>
                <td style={{ padding: '14px 16px', fontWeight: 800, color: '#E11D48' }}>
                  ₹{client.totalSpend.toLocaleString('en-IN')}
                </td>
                <td style={{ padding: '14px 16px', color: isDark ? '#CBD5E1' : '#475569', fontWeight: 600 }}>
                  {client.favoriteCategory}
                </td>
                <td style={{ padding: '14px 16px' }}>
                  <span
                    style={{
                      padding: '4px 10px',
                      borderRadius: 9999,
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      backgroundColor: client.status === 'VIP Customer' ? (isDark ? 'rgba(225, 29, 72, 0.2)' : '#FFF1F2') : (isDark ? 'rgba(16, 185, 129, 0.2)' : '#ECFDF5'),
                      color: client.status === 'VIP Customer' ? (isDark ? '#FB7185' : '#E11D48') : (isDark ? '#34D399' : '#059669'),
                      border: client.status === 'VIP Customer' ? (isDark ? '1px solid rgba(225, 29, 72, 0.4)' : '1px solid #FECDD3') : (isDark ? '1px solid rgba(16, 185, 129, 0.4)' : '1px solid #A7F3D0'),
                    }}
                  >
                    {client.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
