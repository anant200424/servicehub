import React, { useState, useMemo } from 'react';
import {
  Layers,
  Tag,
  Plus,
  Users,
  Edit3,
  Clock,
  PowerOff,
  CheckCircle2,
  Search,
  X,
  ChevronRight,
  Hammer,
  ShieldCheck,
  Snowflake,
  Sparkles,
  Zap,
  Droplets,
  Scissors,
  Flame,
} from 'lucide-react';
import { Button } from '../../common/Button.js';
import { AdminPagination } from '../AdminPagination.js';
import { DataTable, ColumnDef } from '../../common/DataTable.js';
import { getServiceImageUrl, getLocalFallbackUrl } from '../../../data/customerServicesData.js';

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

/**
 * Returns a reliable Lucide icon component for a category or service
 */
const getCategoryIconComponent = (catName: string, size = 16) => {
  const c = catName.toLowerCase();
  if (
    c.includes('carpenter') ||
    c.includes('wood') ||
    c.includes('furniture') ||
    c.includes('hinge') ||
    c.includes('door') ||
    c.includes('wardrobe')
  ) {
    return <Hammer size={size} />;
  }
  if (c.includes('pest') || c.includes('safety') || c.includes('termite') || c.includes('bug')) {
    return <ShieldCheck size={size} />;
  }
  if (c.includes('ac') || c.includes('cool') || c.includes('hvac') || c.includes('jet pump')) {
    return <Snowflake size={size} />;
  }
  if (c.includes('clean') || c.includes('wash') || c.includes('hygiene') || c.includes('sofa') || c.includes('bhk')) {
    return <Sparkles size={size} />;
  }
  if (c.includes('elect') || c.includes('power') || c.includes('wire') || c.includes('switch') || c.includes('mcb')) {
    return <Zap size={size} />;
  }
  if (c.includes('plumb') || c.includes('water') || c.includes('drain') || c.includes('pipe') || c.includes('leak')) {
    return <Droplets size={size} />;
  }
  if (c.includes('salon') || c.includes('spa') || c.includes('groom') || c.includes('beauty') || c.includes('hair') || c.includes('facial')) {
    return <Scissors size={size} />;
  }
  if (c.includes('chimney') || c.includes('appliance')) {
    return <Flame size={size} />;
  }
  return <Layers size={size} />;
};

/**
 * Enterprise styling for category badges
 */
const getCategoryBadgeMeta = (catName: string, isDark: boolean) => {
  const c = catName.toLowerCase();
  if (c.includes('carpenter') || c.includes('wood') || c.includes('furniture')) {
    return {
      bg: isDark ? 'rgba(245, 158, 11, 0.12)' : '#FEF3C7',
      color: isDark ? '#FBBF24' : '#B45309',
      border: isDark ? 'rgba(245, 158, 11, 0.3)' : '#FDE68A',
    };
  }
  if (c.includes('pest') || c.includes('safety') || c.includes('termite')) {
    return {
      bg: isDark ? 'rgba(16, 185, 129, 0.12)' : '#D1FAE5',
      color: isDark ? '#34D399' : '#047857',
      border: isDark ? 'rgba(16, 185, 129, 0.3)' : '#A7F3D0',
    };
  }
  if (c.includes('ac') || c.includes('cool') || c.includes('hvac')) {
    return {
      bg: isDark ? 'rgba(14, 165, 233, 0.12)' : '#E0F2FE',
      color: isDark ? '#38BDF8' : '#0369A1',
      border: isDark ? 'rgba(14, 165, 233, 0.3)' : '#BAE6FD',
    };
  }
  if (c.includes('clean') || c.includes('wash') || c.includes('hygiene')) {
    return {
      bg: isDark ? 'rgba(139, 92, 246, 0.12)' : '#EDE9FE',
      color: isDark ? '#A78BFA' : '#6D28D9',
      border: isDark ? 'rgba(139, 92, 246, 0.3)' : '#DDD6FE',
    };
  }
  if (c.includes('elect') || c.includes('power') || c.includes('circuit')) {
    return {
      bg: isDark ? 'rgba(234, 179, 8, 0.12)' : '#FEF9C3',
      color: isDark ? '#FACC15' : '#854D0E',
      border: isDark ? 'rgba(234, 179, 8, 0.3)' : '#FEF08A',
    };
  }
  if (c.includes('plumb') || c.includes('water') || c.includes('drain')) {
    return {
      bg: isDark ? 'rgba(6, 182, 212, 0.12)' : '#CFFAFE',
      color: isDark ? '#22D3EE' : '#0E7490',
      border: isDark ? 'rgba(6, 182, 212, 0.3)' : '#A5F3FC',
    };
  }
  if (c.includes('salon') || c.includes('spa') || c.includes('groom') || c.includes('beauty')) {
    return {
      bg: isDark ? 'rgba(244, 63, 94, 0.12)' : '#FFE4E6',
      color: isDark ? '#FB7185' : '#BE123C',
      border: isDark ? 'rgba(244, 63, 94, 0.3)' : '#FECDD3',
    };
  }
  return {
    bg: isDark ? 'rgba(100, 116, 139, 0.12)' : '#F1F5F9',
    color: isDark ? '#94A3B8' : '#475569',
    border: isDark ? 'rgba(100, 116, 139, 0.25)' : '#E2E8F0',
  };
};

/**
 * Resilient thumbnail with instant fallback & Lucide icon fallback
 */
const ServiceThumbnail: React.FC<{ srv: any; isDark: boolean }> = ({ srv, isDark }) => {
  const [imgError, setImgError] = useState(false);
  const fallbackUrl = getServiceImageUrl(srv) || getLocalFallbackUrl(srv);
  const initialUrl = srv.imageUrl || srv.image || fallbackUrl;
  const [currentSrc, setCurrentSrc] = useState(initialUrl);

  const catMeta = getCategoryBadgeMeta(srv.name + ' ' + (srv.category || srv.categoryId?.name || ''), isDark);

  if (imgError) {
    return (
      <div
        style={{
          width: 44,
          height: 44,
          minWidth: 44,
          borderRadius: 10,
          background: isDark ? '#1E293B' : '#F1F5F9',
          border: `1px solid ${catMeta.border}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: catMeta.color,
          boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
          flexShrink: 0,
        }}
      >
        {getCategoryIconComponent(srv.name + ' ' + (srv.category || srv.categoryId?.name || ''), 20)}
      </div>
    );
  }

  return (
    <div
      style={{
        width: 44,
        height: 44,
        minWidth: 44,
        borderRadius: 10,
        overflow: 'hidden',
        border: isDark ? '1px solid #334155' : '1px solid #E2E8F0',
        backgroundColor: isDark ? '#1E293B' : '#F1F5F9',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
        flexShrink: 0,
      }}
    >
      <img
        src={currentSrc}
        alt=""
        onError={() => {
          if (currentSrc !== fallbackUrl && fallbackUrl) {
            setCurrentSrc(fallbackUrl);
          } else {
            setImgError(true);
          }
        }}
        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
      />
    </div>
  );
};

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
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ACTIVE' | 'INACTIVE'>('ALL');
  const [servicesPage, setServicesPage] = useState(1);
  const [servicesPageSize, setServicesPageSize] = useState(10);

  // Helper to extract category name from service
  const getServiceCategoryName = (srv: any) => {
    if (typeof srv.categoryId === 'object' && srv.categoryId?.name) {
      return srv.categoryId.name;
    }
    const found = categories.find((c) => (c.id || c._id) === srv.categoryId);
    return found?.name || srv.category || 'General';
  };

  // Filtered Services List
  const filteredServices = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return services.filter((s) => {
      // 1. Text Search
      const matchesSearch =
        !q ||
        s.name?.toLowerCase().includes(q) ||
        s.slug?.toLowerCase().includes(q) ||
        (s.id && String(s.id).toLowerCase().includes(q)) ||
        (s._id && String(s._id).toLowerCase().includes(q)) ||
        getServiceCategoryName(s).toLowerCase().includes(q);

      if (!matchesSearch) return false;

      // 2. Category Filter
      if (selectedCategoryFilter !== 'ALL') {
        const catName = getServiceCategoryName(s).toLowerCase();
        const catId = String(s.categoryId?._id || s.categoryId?.id || s.categoryId || '').toLowerCase();
        const filterVal = selectedCategoryFilter.toLowerCase();
        const matchesCategory =
          catName.includes(filterVal) ||
          catId === filterVal ||
          s.slug?.toLowerCase().includes(filterVal);
        if (!matchesCategory) return false;
      }

      // 3. Status Filter
      if (statusFilter === 'ACTIVE' && s.isActive === false) return false;
      if (statusFilter === 'INACTIVE' && s.isActive !== false) return false;

      return true;
    });
  }, [services, searchQuery, selectedCategoryFilter, statusFilter, categories]);

  const paginatedServices = useMemo(() => {
    return filteredServices.slice(
      (servicesPage - 1) * servicesPageSize,
      servicesPage * servicesPageSize
    );
  }, [filteredServices, servicesPage, servicesPageSize]);

  // Compute category service counts intelligently
  const categoryCounts = useMemo(() => {
    const map: Record<string, number> = {};
    categories.forEach((cat) => {
      const cId = String(cat.id || cat._id || '').toLowerCase();
      const cSlug = String(cat.slug || '').toLowerCase();
      const cName = String(cat.name || '').toLowerCase();

      const count = services.filter((s) => {
        const sCatId = String(s.categoryId?._id || s.categoryId?.id || s.categoryId || '').toLowerCase();
        const sCatName = String(s.category || s.categoryId?.name || '').toLowerCase();
        const sSlug = String(s.slug || '').toLowerCase();
        const sName = String(s.name || '').toLowerCase();
        const combined = `${sCatName} ${sSlug} ${sName}`;

        if (sCatId && (sCatId === cId || sCatId === cSlug)) return true;
        if (cSlug && (sCatName.includes(cSlug) || sSlug.includes(cSlug))) return true;
        if (cName && sCatName.includes(cName)) return true;

        if (cSlug.includes('ac') || cName.includes('ac') || cName.includes('appliance')) {
          if (combined.includes('ac') || combined.includes('cooling') || combined.includes('hvac') || combined.includes('jet pump') || combined.includes('appliance') || combined.includes('chimney')) return true;
        }
        if (cSlug.includes('clean') || cName.includes('clean')) {
          if (combined.includes('clean') || combined.includes('sanit') || combined.includes('sofa') || combined.includes('wash') || combined.includes('bhk')) return true;
        }
        if (cSlug.includes('elect') || cName.includes('elect')) {
          if (combined.includes('elect') || combined.includes('switch') || combined.includes('wire') || combined.includes('mcb')) return true;
        }
        if (cSlug.includes('plumb') || cName.includes('plumb')) {
          if (combined.includes('plumb') || combined.includes('pipe') || combined.includes('leak') || combined.includes('tap') || combined.includes('drain')) return true;
        }
        if (cSlug.includes('hair') || cSlug.includes('salon') || cName.includes('hair') || cName.includes('salon') || cName.includes('spa')) {
          if (combined.includes('hair') || combined.includes('salon') || combined.includes('spa') || combined.includes('groom') || combined.includes('facial') || combined.includes('beard')) return true;
        }
        if (cSlug.includes('pest') || cName.includes('pest')) {
          if (combined.includes('pest') || combined.includes('termite') || combined.includes('bug') || combined.includes('cockroach') || combined.includes('ant')) return true;
        }
        if (cSlug.includes('carpenter') || cSlug.includes('carpentry') || cName.includes('carpenter') || cName.includes('carpentry') || cName.includes('furniture')) {
          if (combined.includes('carpenter') || combined.includes('wood') || combined.includes('wardrobe') || combined.includes('lock') || combined.includes('hinge') || combined.includes('furniture')) return true;
        }

        return false;
      }).length;

      map[cat.name] = count;
    });
    return map;
  }, [services, categories]);

  const serviceColumns: ColumnDef<any>[] = useMemo(() => [
    {
      header: 'Service Item & Code',
      width: '24%',
      render: (srv) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
          <ServiceThumbnail srv={srv} isDark={isDark} />
          <div style={{ minWidth: 0, flex: 1 }}>
            <div
              style={{
                fontWeight: 700,
                fontSize: '0.875rem',
                color: isDark ? '#F8FAFC' : '#0F172A',
                lineHeight: 1.35,
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
                wordBreak: 'break-word',
              }}
              title={srv.name}
            >
              {srv.name}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4, flexWrap: 'wrap' }}>
              <code
                style={{
                  fontSize: '0.6875rem',
                  padding: '2px 7px',
                  borderRadius: 5,
                  backgroundColor: isDark ? '#1E293B' : '#F1F5F9',
                  color: isDark ? '#94A3B8' : '#64748B',
                  fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
                  border: isDark ? '1px solid #334155' : '1px solid #E2E8F0',
                  maxWidth: 150,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                #{srv.slug ? srv.slug.slice(0, 20) : (srv.id || srv._id || '').slice(-6)}
              </code>
              {srv.rating ? (
                <span
                  style={{
                    fontSize: '0.6875rem',
                    color: '#D97706',
                    fontWeight: 700,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 3,
                  }}
                >
                  ★ {srv.rating?.toFixed(1) || '4.8'}
                </span>
              ) : null}
            </div>
          </div>
        </div>
      ),
    },
    {
      header: 'Category',
      width: '17%',
      render: (srv) => {
        const catName = getServiceCategoryName(srv);
        const meta = getCategoryBadgeMeta(catName, isDark);
        return (
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              padding: '4px 8px',
              borderRadius: 8,
              backgroundColor: meta.bg,
              color: meta.color,
              border: `1px solid ${meta.border}`,
              fontSize: '0.72rem',
              fontWeight: 600,
              maxWidth: '100%',
              boxSizing: 'border-box',
            }}
          >
            <span style={{ flexShrink: 0 }}>{getCategoryIconComponent(catName, 12)}</span>
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{catName}</span>
          </span>
        );
      },
    },
    {
      header: 'Duration',
      width: '8%',
      render: (srv) => (
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 5,
            padding: '4px 8px',
            borderRadius: 6,
            backgroundColor: isDark ? '#1E293B' : '#F1F5F9',
            color: isDark ? '#CBD5E1' : '#475569',
            fontSize: '0.75rem',
            fontWeight: 600,
            border: isDark ? '1px solid #334155' : '1px solid #E2E8F0',
            whiteSpace: 'nowrap',
          }}
        >
          <Clock size={12} style={{ color: isDark ? '#94A3B8' : '#64748B' }} />
          {srv.durationMinutes || srv.duration || 45}m
        </span>
      ),
    },
    {
      header: 'Base Rate',
      width: '10%',
      render: (srv) => (
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <span
            style={{
              fontWeight: 800,
              fontSize: '0.9375rem',
              color: isDark ? '#F8FAFC' : '#0F172A',
              letterSpacing: '-0.01em',
            }}
          >
            ₹{Number(srv.basePrice || srv.price || 0).toLocaleString('en-IN')}
          </span>
          <span style={{ fontSize: '0.6875rem', color: isDark ? '#64748B' : '#94A3B8', fontWeight: 500 }}>
            Fixed Base
          </span>
        </div>
      ),
    },
    {
      header: 'Specialists Fleet',
      width: '14%',
      render: (srv) => {
        const assignedSpecialists = getProvidersForService(srv);
        const count = assignedSpecialists.length;
        return (
          <button
            type="button"
            onClick={() => onOpenServiceProviders(srv)}
            title={`View ${count} active specialists for ${srv.name}`}
            style={{
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              padding: '4px 8px',
              borderRadius: 8,
              backgroundColor: count > 0
                ? (isDark ? 'rgba(56, 189, 248, 0.12)' : '#EFF6FF')
                : (isDark ? 'rgba(245, 158, 11, 0.12)' : '#FFFBEB'),
              color: count > 0
                ? (isDark ? '#38BDF8' : '#0284C7')
                : (isDark ? '#FBBF24' : '#D97706'),
              fontWeight: 700,
              fontSize: '0.72rem',
              border: count > 0
                ? (isDark ? '1px solid rgba(56, 189, 248, 0.25)' : '1px solid #BAE6FD')
                : (isDark ? '1px solid rgba(245, 158, 11, 0.3)' : '1px solid #FDE68A'),
              transition: 'all 0.15s ease',
              whiteSpace: 'nowrap',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-1px)';
              e.currentTarget.style.boxShadow = '0 2px 6px rgba(0,0,0,0.08)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'none';
              e.currentTarget.style.boxShadow = 'none';
            }}
          >
            <Users size={12} />
            <span>{count} {count === 1 ? 'Specialist' : 'Specialists'}</span>
            <ChevronRight size={11} style={{ opacity: 0.6 }} />
          </button>
        );
      },
    },
    {
      header: 'Status',
      width: '10%',
      render: (srv) => {
        const isActive = srv.isActive !== false;
        return (
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              padding: '4px 8px',
              borderRadius: 20,
              backgroundColor: isActive
                ? (isDark ? 'rgba(16, 185, 129, 0.14)' : '#ECFDF5')
                : (isDark ? 'rgba(148, 163, 184, 0.14)' : '#F1F5F9'),
              color: isActive ? '#10B981' : (isDark ? '#94A3B8' : '#64748B'),
              border: isActive
                ? (isDark ? '1px solid rgba(16, 185, 129, 0.3)' : '1px solid #A7F3D0')
                : (isDark ? '1px solid rgba(148, 163, 184, 0.3)' : '1px solid #CBD5E1'),
              fontSize: '0.6875rem',
              fontWeight: 700,
              letterSpacing: '0.04em',
              textTransform: 'uppercase',
              whiteSpace: 'nowrap',
            }}
          >
            <span
              style={{
                width: 6,
                height: 6,
                borderRadius: '50%',
                backgroundColor: isActive ? '#10B981' : '#94A3B8',
                boxShadow: isActive ? '0 0 6px rgba(16, 185, 129, 0.6)' : 'none',
              }}
            />
            {isActive ? 'ACTIVE' : 'INACTIVE'}
          </span>
        );
      },
    },
    {
      header: 'Actions',
      align: 'right',
      width: '17%',
      render: (srv) => {
        const id = srv.id || srv._id;
        const isActive = srv.isActive !== false;
        return (
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4, justifyContent: 'flex-end', whiteSpace: 'nowrap', flexShrink: 0 }}>
            <button
              type="button"
              onClick={() => {
                const newPriceStr = window.prompt(`Update Base Price for "${srv.name}":`, String(srv.basePrice || 499));
                if (newPriceStr !== null) {
                  const parsed = parseInt(newPriceStr.replace(/[^0-9]/g, ''), 10);
                  if (!isNaN(parsed) && parsed > 0) {
                    onUpdatePrice(id, parsed);
                  }
                }
              }}
              title="Edit Base Price"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 3,
                padding: '4px 6px',
                borderRadius: 6,
                border: isDark ? '1px solid #334155' : '1px solid #CBD5E1',
                backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
                color: isDark ? '#F1F5F9' : '#1E293B',
                fontSize: '0.72rem',
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'all 0.15s ease',
                flexShrink: 0,
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = '#0284C7';
                e.currentTarget.style.color = '#0284C7';
                e.currentTarget.style.backgroundColor = isDark ? '#0F172A' : '#F0F9FF';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = isDark ? '#334155' : '#CBD5E1';
                e.currentTarget.style.color = isDark ? '#F1F5F9' : '#1E293B';
                e.currentTarget.style.backgroundColor = isDark ? '#1E293B' : '#FFFFFF';
              }}
            >
              <Edit3 size={11} />
              <span>Price</span>
            </button>

            <button
              type="button"
              onClick={() => onToggleService(id, isActive)}
              title={isActive ? 'Deactivate Service' : 'Activate Service'}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 3,
                padding: '4px 6px',
                borderRadius: 6,
                border: isActive
                  ? (isDark ? '1px solid rgba(220, 38, 38, 0.3)' : '1px solid #FECDD3')
                  : (isDark ? '1px solid rgba(22, 163, 74, 0.3)' : '1px solid #DCFCE7'),
                backgroundColor: isActive
                  ? (isDark ? 'rgba(220, 38, 38, 0.08)' : '#FEF2F2')
                  : (isDark ? 'rgba(22, 163, 74, 0.08)' : '#ECFDF3'),
                color: isActive ? '#DC2626' : '#16A34A',
                fontSize: '0.72rem',
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'all 0.15s ease',
                flexShrink: 0,
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-1px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'none';
              }}
            >
              {isActive ? <PowerOff size={11} /> : <CheckCircle2 size={11} />}
              <span>{isActive ? 'Deactivate' : 'Activate'}</span>
            </button>
          </div>
        );
      },
    },
  ], [isDark, categories, getProvidersForService, onOpenServiceProviders, onUpdatePrice, onToggleService]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20, paddingBottom: 56 }}>
      {/* Top Action Bar */}
      <div
        className="sh-admin-card"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
          padding: '18px 22px',
          borderRadius: 12,
          border: isDark ? '1px solid #1E293B' : '1px solid #E9ECF1',
          boxShadow: isDark ? '0 1px 3px rgba(0,0,0,0.4)' : '0 1px 2px rgba(15, 23, 42, 0.04), 0 4px 14px rgba(15, 23, 42, 0.03)',
          flexWrap: 'wrap',
          gap: 16,
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: isDark ? '#F8FAFC' : '#172033', margin: 0, letterSpacing: '-0.02em' }}>
              Service Catalog
            </h3>
            <span
              style={{
                fontSize: '0.6875rem',
                fontWeight: 700,
                padding: '2px 7px',
                borderRadius: 6,
                backgroundColor: isDark ? 'rgba(233, 30, 99, 0.16)' : '#FFF1F5',
                color: '#E91E63',
                border: isDark ? '1px solid rgba(233, 30, 99, 0.3)' : '1px solid #FCE4EC',
              }}
            >
              {services.length} Total Services
            </span>
          </div>
          <p style={{ color: isDark ? '#94A3B8' : '#5F6878', fontSize: '0.8125rem', margin: '4px 0 0 0' }}>
            Manage marketplace categories, standardized pricing, and specialist coverage.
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

      {/* Categories Grid (Interactive Quick Filter) */}
      <div
        className="sh-admin-card"
        style={{
          backgroundColor: isDark ? '#111827' : '#FFFFFF',
          borderRadius: 14,
          border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #E2E8F0',
          boxShadow: isDark ? '0 4px 14px rgba(0,0,0,0.35)' : '0 1px 3px rgba(15, 23, 42, 0.04)',
          padding: '18px 22px',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexWrap: 'wrap', gap: 10 }}>
          <h4
            style={{
              fontSize: '0.9375rem',
              fontWeight: 700,
              color: isDark ? '#F8FAFC' : '#1E293B',
              margin: 0,
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <Layers size={17} color="#E91E63" /> Active Service Categories ({categories.length})
          </h4>
          <span style={{ fontSize: '0.75rem', color: isDark ? '#94A3B8' : '#5F6878' }}>
            Click any category card to filter offerings
          </span>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
            gap: 10,
          }}
        >
          {/* "All Categories" Card */}
          <button
            type="button"
            onClick={() => {
              setSelectedCategoryFilter('ALL');
              setServicesPage(1);
            }}
            style={{
              border: selectedCategoryFilter === 'ALL'
                ? '2px solid #E91E63'
                : (isDark ? '1px solid #1E293B' : '1px solid #E9ECF1'),
              borderRadius: 12,
              padding: '10px 12px',
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              backgroundColor: selectedCategoryFilter === 'ALL'
                ? (isDark ? 'rgba(233, 30, 99, 0.12)' : '#FFF1F5')
                : (isDark ? '#0F172A' : '#F8FAFC'),
              cursor: 'pointer',
              textAlign: 'left',
              transition: 'all 0.15s ease',
            }}
          >
            <div
              style={{
                width: 36,
                height: 36,
                minWidth: 36,
                borderRadius: 8,
                backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#E91E63',
                border: isDark ? '1px solid #334155' : '1px solid #E9ECF1',
              }}
            >
              <Layers size={17} />
            </div>
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: '0.8125rem', color: isDark ? '#F8FAFC' : '#1E293B', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                All Categories
              </div>
              <div style={{ fontSize: '0.6875rem', color: isDark ? '#94A3B8' : '#64748B', marginTop: 1 }}>
                {services.length} Total Services
              </div>
            </div>
          </button>

          {categories.map((cat: any) => {
            const catId = cat.id || cat._id;
            const count = categoryCounts[cat.name] || 0;
            const isSelected = selectedCategoryFilter.toLowerCase() === cat.name?.toLowerCase();
            const meta = getCategoryBadgeMeta(cat.name, isDark);

            return (
              <button
                key={catId}
                type="button"
                onClick={() => {
                  setSelectedCategoryFilter(isSelected ? 'ALL' : cat.name);
                  setServicesPage(1);
                }}
                style={{
                  border: isSelected
                    ? '2px solid #E91E63'
                    : (isDark ? '1px solid #1E293B' : '1px solid #E9ECF1'),
                  borderRadius: 12,
                  padding: '10px 12px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  backgroundColor: isSelected
                    ? (isDark ? 'rgba(233, 30, 99, 0.12)' : '#FFF1F5')
                    : (isDark ? '#0F172A' : '#F8FAFC'),
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'all 0.15s ease',
                }}
                onMouseEnter={(e) => {
                  if (!isSelected) {
                    e.currentTarget.style.transform = 'translateY(-1px)';
                    e.currentTarget.style.borderColor = isDark ? '#334155' : '#CBD5E1';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isSelected) {
                    e.currentTarget.style.transform = 'none';
                    e.currentTarget.style.borderColor = isDark ? '#1E293B' : '#E2E8F0';
                  }
                }}
              >
                <div
                  style={{
                    width: 36,
                    height: 36,
                    minWidth: 36,
                    borderRadius: 8,
                    overflow: 'hidden',
                    backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    border: isDark ? '1px solid #334155' : '1px solid #E2E8F0',
                    color: meta.color,
                  }}
                >
                  {cat.imageUrl ? (
                    <img
                      src={cat.imageUrl}
                      alt=""
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  ) : (
                    getCategoryIconComponent(cat.name, 16)
                  )}
                </div>
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div
                    style={{
                      fontWeight: 700,
                      fontSize: '0.8125rem',
                      color: isDark ? '#F8FAFC' : '#1E293B',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                    title={cat.name}
                  >
                    {cat.name}
                  </div>
                  <div style={{ fontSize: '0.6875rem', color: isDark ? '#94A3B8' : '#64748B', marginTop: 1 }}>
                    {count} {count === 1 ? 'Service' : 'Services'}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Services Table Card */}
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
        {/* Table Header & Toolbar */}
        <div style={{ padding: '18px 22px 14px 22px', borderBottom: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #E2E8F0' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 16,
            }}
          >
            {/* Title & Count */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 10,
                  backgroundColor: isDark ? 'rgba(233, 30, 99, 0.12)' : '#FFF1F5',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#E91E63',
                }}
              >
                <Tag size={18} />
              </div>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <h4 style={{ fontSize: '1.125rem', fontWeight: 800, color: isDark ? '#F8FAFC' : '#172033', margin: 0 }}>
                    Catalog Offerings
                  </h4>
                  <span
                    style={{
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      padding: '2px 8px',
                      borderRadius: 12,
                      backgroundColor: isDark ? '#1E293B' : '#F1F5F9',
                      color: isDark ? '#94A3B8' : '#5F6878',
                      border: isDark ? '1px solid #334155' : '1px solid #E9ECF1',
                    }}
                  >
                    {filteredServices.length} {filteredServices.length === 1 ? 'Service' : 'Services'}
                  </span>
                </div>
                <div style={{ fontSize: '0.75rem', color: isDark ? '#94A3B8' : '#5F6878', marginTop: 2 }}>
                  Showing verified items with real-time base rates & provider assignments
                </div>
              </div>
            </div>

            {/* Filter Controls Bar */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              {/* Status Filter */}
              <div
                style={{
                  display: 'inline-flex',
                  borderRadius: 8,
                  padding: 2,
                  backgroundColor: isDark ? '#0F172A' : '#F1F5F9',
                  border: isDark ? '1px solid #1E293B' : '1px solid #E9ECF1',
                }}
              >
                {(['ALL', 'ACTIVE', 'INACTIVE'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => {
                      setStatusFilter(st);
                      setServicesPage(1);
                    }}
                    style={{
                      padding: '5px 12px',
                      borderRadius: 6,
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      border: 'none',
                      cursor: 'pointer',
                      backgroundColor: statusFilter === st
                        ? (isDark ? '#1E293B' : '#FFFFFF')
                        : 'transparent',
                      color: statusFilter === st
                        ? (isDark ? '#F8FAFC' : '#172033')
                        : (isDark ? '#94A3B8' : '#5F6878'),
                      boxShadow: statusFilter === st ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    {st === 'ALL' ? 'All' : st === 'ACTIVE' ? 'Active' : 'Inactive'}
                  </button>
                ))}
              </div>

              {/* Search Box */}
              <div style={{ position: 'relative', width: 280 }}>
                <Search
                  size={15}
                  style={{
                    position: 'absolute',
                    left: 12,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: isDark ? '#64748B' : '#94A3B8',
                  }}
                />
                <input
                  type="text"
                  placeholder="Search catalog services or codes..."
                  value={searchQuery}
                  maxLength={60}
                  title="Search services"
                  onChange={(e) => {
                    setSearchQuery(e.target.value.slice(0, 60));
                    setServicesPage(1);
                  }}
                  style={{
                    height: 38,
                    fontSize: '0.8125rem',
                    paddingLeft: 34,
                    paddingRight: searchQuery ? 32 : 12,
                    borderRadius: 8,
                    border: isDark ? '1px solid #334155' : '1px solid #E9ECF1',
                    backgroundColor: isDark ? '#0F172A' : '#F8FAFC',
                    color: isDark ? '#F8FAFC' : '#172033',
                    outline: 'none',
                    width: '100%',
                    transition: 'border-color 0.15s ease',
                  }}
                  onFocus={(e) => {
                    e.currentTarget.style.borderColor = '#E91E63';
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.borderColor = isDark ? '#334155' : '#E9ECF1';
                  }}
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setServicesPage(1);
                    }}
                    style={{
                      position: 'absolute',
                      right: 10,
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'none',
                      border: 'none',
                      color: isDark ? '#64748B' : '#94A3B8',
                      cursor: 'pointer',
                      padding: 2,
                    }}
                  >
                    <X size={14} />
                  </button>
                )}
              </div>

              {/* Reset Filters button if active */}
              {(searchQuery || selectedCategoryFilter !== 'ALL' || statusFilter !== 'ALL') && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategoryFilter('ALL');
                    setStatusFilter('ALL');
                    setServicesPage(1);
                  }}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                    padding: '6px 12px',
                    borderRadius: 8,
                    border: isDark ? '1px solid #334155' : '1px solid #E2E8F0',
                    backgroundColor: 'transparent',
                    color: isDark ? '#94A3B8' : '#64748B',
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  <X size={12} />
                  <span>Clear Filters</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Enterprise Data Table */}
        <DataTable<any>
          columns={serviceColumns}
          data={paginatedServices}
          isDark={isDark}
          rowKey={(srv: any) => srv.id || srv._id}
          emptyMessage="No catalog services match the selected criteria."
          cellPadding="8px 8px"
          headerPadding="8px 8px"
          containerStyle={{ border: 'none', borderRadius: 0 }}
          tableStyle={{ width: '100%', tableLayout: 'fixed' }}
        />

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
