import React, { useState, useMemo } from 'react';
import { Layers, Tag, Plus, Users, Edit3 } from 'lucide-react';
import { Button } from '../../common/Button.js';
import { AdminPagination } from '../AdminPagination.js';

export interface AdminCatalogTabProps {
  isDark: boolean;
  categories: any[];
  services: any[];
  providers: any[];
  onOpenCreateCategory: () => void;
  onOpenCreateService: () => void;
  onOpenServiceProviders: (service: any) => void;
  onUpdatePrice: (serviceId: string, currentPrice: number) => void;
  onToggleService: (serviceId: string, currentActive: boolean) => void;
  getProvidersForService: (service: any) => any[];
}

export const AdminCatalogTab: React.FC<AdminCatalogTabProps> = ({
  isDark,
  categories,
  services,
  providers,
  onOpenCreateCategory,
  onOpenCreateService,
  onOpenServiceProviders,
  onUpdatePrice,
  onToggleService,
  getProvidersForService,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [servicesPage, setServicesPage] = useState(1);
  const [servicesPageSize, setServicesPageSize] = useState(10);

  const filteredServices = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return services.filter((s) => {
      return (
        s.name?.toLowerCase().includes(q) ||
        s.slug?.toLowerCase().includes(q)
      );
    });
  }, [services, searchQuery]);

  const paginatedServices = useMemo(() => {
    return filteredServices.slice(
      (servicesPage - 1) * servicesPageSize,
      servicesPage * servicesPageSize
    );
  }, [filteredServices, servicesPage, servicesPageSize]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Top Action Bar */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          backgroundColor: isDark ? '#162032' : '#FFFFFF',
          padding: '20px 24px',
          borderRadius: 16,
          border: isDark ? '1px solid #1E293B' : '1px solid #EEF2F6',
          boxShadow: isDark ? '0 4px 14px rgba(0,0,0,0.35)' : '0 1px 3px rgba(0,0,0,0.04)',
          flexWrap: 'wrap',
          gap: 16,
        }}
      >
        <div>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: isDark ? '#F8FAFC' : '#1E293B', margin: 0 }}>
            Marketplace Catalog Management
          </h3>
          <p style={{ color: isDark ? '#94A3B8' : '#64748B', fontSize: '0.875rem', margin: '4px 0 0 0' }}>
            Configure official service categories, add verified offerings, and manage base prices.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <Button variant="secondary" iconLeft={<Plus size={16} />} onClick={onOpenCreateCategory}>
            New Category
          </Button>
          <Button variant="primary" iconLeft={<Plus size={16} />} onClick={onOpenCreateService}>
            Add Service
          </Button>
        </div>
      </div>

      {/* Categories Grid */}
      <div
        style={{
          backgroundColor: isDark ? '#162032' : '#FFFFFF',
          borderRadius: 16,
          border: isDark ? '1px solid #1E293B' : '1px solid #EEF2F6',
          boxShadow: isDark ? '0 4px 14px rgba(0,0,0,0.35)' : '0 1px 3px rgba(0,0,0,0.04)',
          padding: '22px 24px',
        }}
      >
        <h4 style={{ fontSize: '1rem', fontWeight: 700, color: isDark ? '#F8FAFC' : '#1E293B', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
          <Layers size={18} color="#E11D48" /> Active Service Categories ({categories.length})
        </h4>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))', gap: 14 }}>
          {categories.map((cat) => (
            <div
              key={cat.id || cat._id}
              style={{
                border: isDark ? '1px solid #1E293B' : '1px solid #EEF2F6',
                borderRadius: 12,
                padding: 14,
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                backgroundColor: isDark ? '#0F172A' : '#F8FAFC',
              }}
            >
              <img
                src={cat.imageUrl}
                alt={cat.name}
                style={{ width: 44, height: 44, borderRadius: 8, objectFit: 'cover' }}
              />
              <div>
                <h5 style={{ fontWeight: 700, fontSize: '0.9375rem', margin: 0, color: isDark ? '#F8FAFC' : '#1E293B' }}>{cat.name}</h5>
                <span style={{ fontSize: '0.75rem', color: isDark ? '#64748B' : '#94A3B8' }}>{cat.slug}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Services Table with Pagination */}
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
            <h4 style={{ fontSize: '1.125rem', fontWeight: 800, color: isDark ? '#F8FAFC' : '#1E293B', margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Tag size={18} color="#E11D48" /> Catalog Services ({filteredServices.length})
            </h4>
            <div style={{ minWidth: 240 }}>
              <input
                type="text"
                placeholder="Search services (max 60 chars)..."
                value={searchQuery}
                maxLength={60}
                title="Search services (max 60 characters)"
                onChange={(e) => {
                  setSearchQuery(e.target.value.slice(0, 60));
                  setServicesPage(1);
                }}
                style={{
                  height: 38,
                  fontSize: '0.8125rem',
                  padding: '0 12px',
                  borderRadius: 8,
                  border: isDark ? '1px solid #334155' : '1px solid #E2E8F0',
                  backgroundColor: isDark ? '#0F172A' : '#F8FAFC',
                  color: isDark ? '#F8FAFC' : '#0F172A',
                  outline: 'none',
                  width: '100%',
                }}
              />
            </div>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
              <thead>
                <tr style={{ borderBottom: isDark ? '1px solid #1E293B' : '1px solid #EEF2F6', color: isDark ? '#94A3B8' : '#64748B' }}>
                  <th style={{ padding: '12px 14px', fontWeight: 700 }}>Service</th>
                  <th style={{ padding: '12px 14px', fontWeight: 700 }}>Category</th>
                  <th style={{ padding: '12px 14px', fontWeight: 700 }}>Duration</th>
                  <th style={{ padding: '12px 14px', fontWeight: 700 }}>Base Price</th>
                  <th style={{ padding: '12px 14px', fontWeight: 700 }}>Specialists Fleet</th>
                  <th style={{ padding: '12px 14px', fontWeight: 700 }}>Status</th>
                  <th style={{ padding: '12px 14px', fontWeight: 700, textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedServices.length === 0 ? (
                  <tr>
                    <td colSpan={7} style={{ padding: '36px', textAlign: 'center', color: '#94A3B8' }}>
                      No catalog services found.
                    </td>
                  </tr>
                ) : (
                  paginatedServices.map((srv: any) => {
                    const id = srv.id || srv._id;
                    const catName = typeof srv.categoryId === 'object' ? srv.categoryId?.name : categories.find(c => (c.id || c._id) === srv.categoryId)?.name || 'General';
                    const assignedSpecialists = getProvidersForService(srv);
                    return (
                      <tr key={id} style={{ borderBottom: isDark ? '1px solid #1E293B' : '1px solid #F1F5F9' }}>
                        <td style={{ padding: '12px 14px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                            <img
                              src={srv.imageUrl}
                              alt={srv.name}
                              style={{ width: 40, height: 40, borderRadius: 8, objectFit: 'cover' }}
                            />
                            <div>
                              <div style={{ fontWeight: 700, color: isDark ? '#F8FAFC' : '#1E293B' }}>{srv.name}</div>
                              <div style={{ fontSize: '0.75rem', color: isDark ? '#64748B' : '#94A3B8' }}>{srv.slug}</div>
                            </div>
                          </div>
                        </td>
                        <td style={{ padding: '12px 14px', color: isDark ? '#CBD5E1' : '#64748B' }}>{catName}</td>
                        <td style={{ padding: '12px 14px', color: isDark ? '#CBD5E1' : '#64748B' }}>{srv.durationMinutes} mins</td>
                        <td style={{ padding: '12px 14px', fontWeight: 800, color: '#E11D48' }}>
                          ₹{srv.basePrice}
                        </td>
                        <td style={{ padding: '12px 14px' }}>
                          <span
                            onClick={() => onOpenServiceProviders(srv)}
                            style={{
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 6,
                              padding: '4px 10px',
                              borderRadius: 8,
                              backgroundColor: isDark ? 'rgba(56, 189, 248, 0.12)' : '#E0F2FE',
                              color: isDark ? '#38BDF8' : '#0284C7',
                              fontWeight: 700,
                              fontSize: '0.75rem',
                              border: isDark ? '1px solid rgba(56, 189, 248, 0.25)' : '1px solid #BAE6FD',
                            }}
                          >
                            <Users size={12} />
                            {assignedSpecialists.length} Specialists
                          </span>
                        </td>
                        <td style={{ padding: '12px 14px' }}>
                          <span className={`sh-badge ${srv.isActive !== false ? 'sh-badge-completed' : 'sh-badge-cancelled'}`}>
                            {srv.isActive !== false ? 'ACTIVE' : 'INACTIVE'}
                          </span>
                        </td>
                        <td style={{ padding: '12px 14px', textAlign: 'right' }}>
                          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                            <Button
                              variant="outline"
                              size="sm"
                              iconLeft={<Users size={13} />}
                              style={{ borderColor: isDark ? '#334155' : '#CBD5E1', color: isDark ? '#38BDF8' : '#0284C7' }}
                              onClick={() => onOpenServiceProviders(srv)}
                            >
                              Specialists ({assignedSpecialists.length})
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              iconLeft={<Edit3 size={14} />}
                              onClick={() => onUpdatePrice(id, srv.basePrice)}
                            >
                              Price
                            </Button>
                            <Button
                              variant={srv.isActive !== false ? 'ghost' : 'secondary'}
                              size="sm"
                              style={srv.isActive !== false ? { color: '#E11D48' } : {}}
                              onClick={() => onToggleService(id, srv.isActive !== false)}
                            >
                              {srv.isActive !== false ? 'Deactivate' : 'Activate'}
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
        </div>

        {/* Enterprise Pagination Bar */}
        <AdminPagination
          currentPage={servicesPage}
          pageSize={servicesPageSize}
          totalItems={filteredServices.length}
          onPageChange={setServicesPage}
          onPageSizeChange={setServicesPageSize}
        />
      </div>
    </div>
  );
};
