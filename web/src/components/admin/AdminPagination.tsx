import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useThemeLanguage } from '../../context/ThemeLanguageContext.js';

export interface AdminPaginationProps {
  currentPage: number;
  pageSize: number;
  totalItems: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}

export const AdminPagination: React.FC<AdminPaginationProps> = ({
  currentPage,
  pageSize,
  totalItems,
  onPageChange,
  onPageSizeChange,
}) => {
  const { theme } = useThemeLanguage();
  const isDark = theme === 'dark';
  const totalPages = Math.ceil(totalItems / pageSize) || 1;
  const startItem = totalItems === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, totalItems);

  const getPageNumbers = () => {
    const pages: number[] = [];
    const maxVisible = 5;
    let start = Math.max(1, currentPage - Math.floor(maxVisible / 2));
    let end = Math.min(totalPages, start + maxVisible - 1);
    if (end - start + 1 < maxVisible) {
      start = Math.max(1, end - maxVisible + 1);
    }
    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    return pages;
  };

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '16px 24px',
        backgroundColor: isDark ? '#162032' : '#FFFFFF',
        borderTop: isDark ? '1px solid #1E293B' : '1px solid #E9ECF1',
        borderRadius: '0 0 14px 14px',
        flexWrap: 'wrap',
        gap: 14,
      }}
    >
      {/* Left: Rows Per Page Selector & Info */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: '0.8125rem', color: isDark ? '#94A3B8' : '#64748B' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontWeight: 500 }}>Rows per page:</span>
          <select
            value={pageSize}
            onChange={(e) => {
              onPageSizeChange(Number(e.target.value));
              onPageChange(1);
            }}
            style={{
              padding: '5px 10px',
              borderRadius: 8,
              border: isDark ? '1px solid #334155' : '1px solid #E9ECF1',
              backgroundColor: isDark ? '#0F172A' : '#F8FAFC',
              color: isDark ? '#F1F5F9' : '#1E293B',
              fontWeight: 700,
              fontSize: '0.8125rem',
              cursor: 'pointer',
              outline: 'none',
              transition: 'border-color 0.15s ease',
            }}
          >
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={20}>20</option>
            <option value={50}>50</option>
          </select>
        </div>
        <span style={{ color: isDark ? '#475569' : '#CBD5E1' }}>•</span>
        <span>
          Showing <strong style={{ color: isDark ? '#F1F5F9' : '#1E293B' }}>{startItem}</strong> - <strong style={{ color: isDark ? '#F1F5F9' : '#1E293B' }}>{endItem}</strong> of <strong style={{ color: isDark ? '#F1F5F9' : '#1E293B' }}>{totalItems}</strong> entries
        </span>
      </div>

      {/* Right: Previous, Page Numbers, Next */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <button
          type="button"
          disabled={currentPage <= 1}
          onClick={() => onPageChange(currentPage - 1)}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
            padding: '6px 12px',
            borderRadius: 8,
            border: isDark ? '1px solid #334155' : '1px solid #E9ECF1',
            backgroundColor: currentPage <= 1 ? (isDark ? '#0F172A' : '#F8FAFC') : (isDark ? '#1E293B' : '#FFFFFF'),
            color: currentPage <= 1 ? (isDark ? '#64748B' : '#94A3B8') : (isDark ? '#F1F5F9' : '#172033'),
            fontSize: '0.8125rem',
            fontWeight: 600,
            cursor: currentPage <= 1 ? 'not-allowed' : 'pointer',
            transition: 'all 0.15s ease',
          }}
        >
          <ChevronLeft size={14} />
          <span>Previous</span>
        </button>

        {getPageNumbers().map((num) => {
          const isActive = num === currentPage;
          return (
            <button
              key={num}
              type="button"
              onClick={() => onPageChange(num)}
              style={{
                minWidth: 32,
                height: 32,
                padding: '0 8px',
                borderRadius: 8,
                border: isActive ? '1px solid #E91E63' : (isDark ? '1px solid #334155' : '1px solid #E9ECF1'),
                backgroundColor: isActive ? '#E91E63' : (isDark ? '#1E293B' : '#FFFFFF'),
                color: isActive ? '#FFFFFF' : (isDark ? '#CBD5E1' : '#475569'),
                fontSize: '0.8125rem',
                fontWeight: isActive ? 700 : 500,
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              {num}
            </button>
          );
        })}

        <button
          type="button"
          disabled={currentPage >= totalPages || totalPages === 0}
          onClick={() => onPageChange(currentPage + 1)}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
            padding: '6px 12px',
            borderRadius: 8,
            border: isDark ? '1px solid #334155' : '1px solid #E9ECF1',
            backgroundColor: (currentPage >= totalPages || totalPages === 0) ? (isDark ? '#0F172A' : '#F8FAFC') : (isDark ? '#1E293B' : '#FFFFFF'),
            color: (currentPage >= totalPages || totalPages === 0) ? (isDark ? '#64748B' : '#94A3B8') : (isDark ? '#F1F5F9' : '#172033'),
            fontSize: '0.8125rem',
            fontWeight: 600,
            cursor: (currentPage >= totalPages || totalPages === 0) ? 'not-allowed' : 'pointer',
            transition: 'all 0.15s ease',
          }}
        >
          <span>Next</span>
          <ChevronRight size={14} />
        </button>
      </div>
    </div>
  );
};
