import React from 'react';
import { Layers, X, Search as SearchIcon, Check, ExternalLink } from 'lucide-react';
import { IN_CHAT_SERVICES } from '../chatbotTypes';

export interface ChatbotServicesSheetProps {
  isOpen: boolean;
  onClose: () => void;
  isHindi: boolean;
  drawerSearch: string;
  setDrawerSearch: (s: string) => void;
  drawerCategory: string;
  setDrawerCategory: (c: string) => void;
  drawerCategories: Array<{ id: string; label: string; icon: string }>;
  filteredDrawerServices: typeof IN_CHAT_SERVICES;
  onSelectService: (svc: typeof IN_CHAT_SERVICES[0]) => void;
  onOpenCatalogCopilot: () => void;
}

export const ChatbotServicesSheet: React.FC<ChatbotServicesSheetProps> = ({
  isOpen,
  onClose,
  isHindi,
  drawerSearch,
  setDrawerSearch,
  drawerCategory,
  setDrawerCategory,
  drawerCategories,
  filteredDrawerServices,
  onSelectService,
  onOpenCatalogCopilot,
}) => {
  if (!isOpen) return null;

  return (
    <div className="sh-inchat-drawer" onClick={(e) => e.stopPropagation()}>
      {/* Drawer Header */}
      <div
        style={{
          padding: '12px 16px',
          backgroundColor: '#0F172A',
          color: '#FFFFFF',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
          flexShrink: 0,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Layers size={18} color="#38BDF8" />
          <div>
            <h5 style={{ margin: 0, fontSize: '0.875rem', fontWeight: 700, color: '#FFFFFF' }}>
              {isHindi ? 'सर्विस कैटलॉग (In-Chat Catalog)' : 'Service Catalog'}
            </h5>
            <div style={{ fontSize: '0.6875rem', color: '#94A3B8' }}>
              {isHindi ? '100% सत्यापित कारीगर • ₹10,000 गारंटी' : 'Verified Specialists • ₹10,000 Guarantee'}
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          style={{
            background: 'rgba(255, 255, 255, 0.1)',
            border: 'none',
            color: '#94A3B8',
            cursor: 'pointer',
            padding: 5,
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
          title="Close Catalog"
        >
          <X size={15} />
        </button>
      </div>

      {/* Drawer Search & Filter */}
      <div style={{ padding: '10px 14px 6px', backgroundColor: '#F8FAFC', borderBottom: '1px solid #E2E8F0', flexShrink: 0 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            backgroundColor: '#FFFFFF',
            border: '1px solid #CBD5E1',
            borderRadius: 8,
            padding: '4px 10px',
            gap: 6,
            marginBottom: 8,
          }}
        >
          <SearchIcon size={14} color="#64748B" />
          <input
            type="text"
            placeholder={isHindi ? 'सर्विस खोजें... (जैसे leak, fan, ac)' : 'Search services (e.g. leak, fan, ac)...'}
            value={drawerSearch}
            onChange={(e) => setDrawerSearch(e.target.value)}
            style={{
              border: 'none',
              outline: 'none',
              fontSize: '0.78rem',
              width: '100%',
              backgroundColor: 'transparent',
            }}
          />
          {drawerSearch && (
            <button
              type="button"
              onClick={() => setDrawerSearch('')}
              style={{ border: 'none', background: 'none', cursor: 'pointer', color: '#94A3B8', padding: 0 }}
            >
              <X size={12} />
            </button>
          )}
        </div>

        {/* Category Filter Pills */}
        <div style={{ display: 'flex', gap: 6, overflowX: 'auto', scrollbarWidth: 'none', paddingBottom: 4 }}>
          {drawerCategories.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setDrawerCategory(c.id)}
              style={{
                padding: '4px 10px',
                borderRadius: 14,
                fontSize: '0.72rem',
                fontWeight: drawerCategory === c.id ? 700 : 500,
                backgroundColor: drawerCategory === c.id ? '#E91E63' : '#FFFFFF',
                color: drawerCategory === c.id ? '#FFFFFF' : '#475569',
                border: drawerCategory === c.id ? '1px solid #C2185B' : '1px solid #CBD5E1',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                flexShrink: 0,
                transition: 'all 120ms ease',
              }}
            >
              <span>{c.icon}</span> <span>{c.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Scrollable Services List */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '10px 14px', display: 'flex', flexDirection: 'column', gap: 10 }}>
        {filteredDrawerServices.length === 0 ? (
          <div style={{ padding: '30px 20px', textAlign: 'center', color: '#64748B', fontSize: '0.8125rem' }}>
            {isHindi ? 'कोई सर्विस नहीं मिली। कृपया अन्य शब्द खोजें।' : 'No services found matching your search.'}
          </div>
        ) : (
          filteredDrawerServices.map((svc) => (
            <div
              key={svc.id}
              style={{
                padding: '12px 14px',
                borderRadius: 12,
                backgroundColor: '#FFFFFF',
                border: '1px solid #E2E8F0',
                boxShadow: '0 2px 6px rgba(15, 23, 42, 0.04)',
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
                transition: 'transform 120ms ease, box-shadow 120ms ease',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ fontSize: '1.4rem' }}>{svc.icon}</span>
                  <div>
                    <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#0F172A', lineHeight: 1.2 }}>
                      {isHindi ? svc.nameHi : svc.name}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 3 }}>
                      <span style={{ fontSize: '0.7rem', color: '#D97706', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 2 }}>
                        ★ {svc.rating}
                      </span>
                      <span style={{ fontSize: '0.6875rem', color: '#64748B' }}>
                        • {svc.duration}
                      </span>
                    </div>
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '0.95rem', fontWeight: 800, color: '#059669' }}>
                    ₹{svc.price}
                  </div>
                  <span style={{ fontSize: '0.625rem', color: '#64748B' }}>
                    {isHindi ? 'शुरुआती रेट' : 'base price'}
                  </span>
                </div>
              </div>

              <div style={{ fontSize: '0.72rem', color: '#475569', lineHeight: 1.4 }}>
                {isHindi ? svc.descHi : svc.desc}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 8, marginTop: 2 }}>
                <button
                  type="button"
                  onClick={() => onSelectService(svc)}
                  style={{
                    padding: '6px 14px',
                    borderRadius: 8,
                    backgroundColor: '#E91E63',
                    color: '#FFFFFF',
                    border: 'none',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 5,
                    boxShadow: '0 2px 6px rgba(233, 30, 99, 0.3)',
                  }}
                >
                  <Check size={13} />
                  <span>{isHindi ? 'चुनें और स्लॉट देखें' : 'Select & View Slots'}</span>
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Drawer Footer: Co-Pilot Split-Screen Switcher */}
      <div
        style={{
          padding: '10px 14px',
          backgroundColor: '#F1F5F9',
          borderTop: '1px solid #E2E8F0',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
          flexShrink: 0,
        }}
      >
        <span style={{ fontSize: '0.7rem', color: '#64748B' }}>
          {isHindi ? 'बड़ी स्क्रीन में देखना है?' : 'Want full view?'}
        </span>
        <button
          type="button"
          onClick={onOpenCatalogCopilot}
          style={{
            background: 'none',
            border: 'none',
            color: '#2563EB',
            fontSize: '0.73rem',
            fontWeight: 700,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: 4,
            padding: 0,
          }}
        >
          <ExternalLink size={12} />
          <span>{isHindi ? 'पूरा कैटलॉग Co-Pilot मोड में खोलें' : 'Open in Co-Pilot Split-Screen'}</span>
        </button>
      </div>
    </div>
  );
};
