import React from 'react';
import { EmptyState } from './EmptyState.js';

export interface DataGridProps<T> {
  data?: T[];
  items?: T[];
  renderItem: (item: T, index: number) => React.ReactNode;
  keyExtractor?: (item: T, index: number) => string;
  minColWidth?: string | number;
  minItemWidth?: string | number;
  gap?: string | number;
  isLoading?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  isDark?: boolean;
  className?: string;
  containerStyle?: React.CSSProperties;
}

export function DataGrid<T>({
  data,
  items,
  renderItem,
  keyExtractor,
  minColWidth,
  minItemWidth = '280px',
  gap = '20px',
  isLoading = false,
  emptyTitle = 'No items found',
  emptyDescription = 'There are no items matching the criteria.',
  isDark = true,
  className = '',
  containerStyle,
}: DataGridProps<T>) {
  const list = data || items || [];
  const rawWidth = minColWidth || minItemWidth;
  const colWidth = typeof rawWidth === 'number' ? `${rawWidth}px` : rawWidth;
  const gapStr = typeof gap === 'number' ? `${gap}px` : gap;
  const getKey = keyExtractor || ((item: any, idx: number) => item?.id || item?._id || String(idx));

  if (isLoading) {
    return (
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(auto-fill, minmax(${colWidth}, 1fr))`,
          gap: gapStr,
        }}
      >
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div
            key={i}
            style={{
              height: '220px',
              borderRadius: '16px',
              background: isDark ? 'rgba(255, 255, 255, 0.03)' : '#f8fafc',
              border: isDark ? '1px solid rgba(255, 255, 255, 0.06)' : '1px solid #e2e8f0',
              animation: 'pulse 1.5s infinite',
            }}
          />
        ))}
      </div>
    );
  }

  if (!list || list.length === 0) {
    return (
      <div
        style={{
          background: isDark ? 'rgba(255, 255, 255, 0.02)' : '#ffffff',
          borderRadius: '12px',
          border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #e2e8f0',
          padding: '40px 20px',
        }}
      >
        <EmptyState title={emptyTitle} description={emptyDescription} />
      </div>
    );
  }

  return (
    <div
      className={className}
      style={{
        display: 'grid',
        gridTemplateColumns: `repeat(auto-fill, minmax(${colWidth}, 1fr))`,
        gap: gapStr,
        ...containerStyle,
      }}
    >
      {list.map((item, index) => (
        <React.Fragment key={getKey(item, index)}>
          {renderItem(item, index)}
        </React.Fragment>
      ))}
    </div>
  );
}
