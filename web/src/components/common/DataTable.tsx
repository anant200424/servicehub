import React from 'react';
import { EmptyState } from './EmptyState.js';

export interface ColumnDef<T> {
  header: React.ReactNode;
  key?: keyof T | string;
  render?: (row: T, index: number) => React.ReactNode;
  width?: string;
  align?: 'left' | 'center' | 'right';
  className?: string;
  headerStyle?: React.CSSProperties;
  cellStyle?: React.CSSProperties;
}

export interface DataTableProps<T> {
  columns: ColumnDef<T>[];
  data: T[];
  keyExtractor?: (item: T, index: number) => string;
  rowKey?: (item: T, index: number) => string;
  isLoading?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyMessage?: string;
  emptyActionLabel?: string;
  onEmptyAction?: () => void;
  customEmpty?: React.ReactNode;
  isDark?: boolean;
  onRowClick?: (item: T) => void;
  className?: string;
  containerStyle?: React.CSSProperties;
  tableStyle?: React.CSSProperties;
  headerRowStyle?: React.CSSProperties;
  rowStyle?: (row: T, index: number) => React.CSSProperties;
  cellPadding?: string;
  headerPadding?: string;
}

export function DataTable<T>({
  columns,
  data,
  keyExtractor,
  rowKey,
  isLoading = false,
  emptyTitle = 'No records found',
  emptyDescription = 'There are no items to display at this time.',
  emptyMessage,
  emptyActionLabel,
  onEmptyAction,
  customEmpty,
  isDark = true,
  onRowClick,
  className = '',
  containerStyle,
  tableStyle,
  headerRowStyle,
  rowStyle,
  cellPadding,
  headerPadding,
}: DataTableProps<T>) {
  const getKey = keyExtractor || rowKey || ((item: any, idx: number) => item?.id || item?._id || String(idx));
  if (isLoading) {
    return (
      <div
        style={{
          background: isDark ? 'rgba(255, 255, 255, 0.02)' : '#ffffff',
          borderRadius: '12px',
          border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #E9ECF1',
          padding: '32px',
          textAlign: 'center',
          ...containerStyle,
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {[1, 2, 3, 4, 5].map((idx) => (
            <div
              key={idx}
              style={{
                height: '48px',
                borderRadius: '8px',
                background: isDark
                  ? 'linear-gradient(90deg, rgba(255,255,255,0.03) 25%, rgba(255,255,255,0.06) 50%, rgba(255,255,255,0.03) 75%)'
                  : 'linear-gradient(90deg, #f1f5f9 25%, #E9ECF1 50%, #f1f5f9 75%)',
                animation: 'pulse 1.5s infinite',
              }}
            />
          ))}
        </div>
      </div>
    );
  }

  if (!data || data.length === 0) {
    if (customEmpty) {
      return (
        <div
          style={{
            background: isDark ? 'rgba(255, 255, 255, 0.02)' : '#ffffff',
            borderRadius: '12px',
            border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #E9ECF1',
            padding: '40px 20px',
            ...containerStyle,
          }}
        >
          {customEmpty}
        </div>
      );
    }
    return (
      <div
        style={{
          background: isDark ? 'rgba(255, 255, 255, 0.02)' : '#ffffff',
          borderRadius: '12px',
          border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #E9ECF1',
          padding: '40px 20px',
          ...containerStyle,
        }}
      >
        <EmptyState
          title={emptyMessage || emptyTitle}
          description={emptyDescription}
          actionText={emptyActionLabel}
          onAction={onEmptyAction}
        />
      </div>
    );
  }

  const defaultMinWidth = columns.length >= 8 ? 820 : columns.length >= 6 ? 720 : columns.length >= 5 ? 640 : undefined;

  return (
    <div
      className={className}
      style={{
        overflowX: 'auto',
        WebkitOverflowScrolling: 'touch',
        borderRadius: '12px',
        border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #E9ECF1',
        ...containerStyle,
      }}
    >
      <table
        style={{
          width: '100%',
          minWidth: defaultMinWidth,
          borderCollapse: 'collapse',
          fontSize: '13px',
          textAlign: 'left',
          ...tableStyle,
        }}
      >
        <thead>
          <tr
            style={{
              background: isDark ? 'rgba(255, 255, 255, 0.04)' : '#F8FAFC',
              borderBottom: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #E9ECF1',
              ...headerRowStyle,
            }}
          >
            {columns.map((col, idx) => (
              <th
                key={idx}
                style={{
                  padding: headerPadding || cellPadding || '10px 12px',
                  fontWeight: 700,
                  color: isDark ? '#94A3B8' : '#5F6878',
                  width: col.width,
                  textAlign: col.align || 'left',
                  boxSizing: 'border-box',
                  whiteSpace: 'nowrap',
                  ...col.headerStyle,
                }}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, rowIdx) => {
            const customStyles = rowStyle ? rowStyle(row, rowIdx) : {};
            return (
              <tr
                key={getKey(row, rowIdx)}
                onClick={() => onRowClick && onRowClick(row)}
                style={{
                  borderBottom:
                    rowIdx === data.length - 1
                      ? 'none'
                      : isDark
                      ? '1px solid rgba(255, 255, 255, 0.04)'
                      : '1px solid #F1F5F9',
                  cursor: onRowClick ? 'pointer' : 'default',
                  transition: 'background-color 0.15s ease',
                  ...customStyles,
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = isDark
                    ? 'rgba(255, 255, 255, 0.03)'
                    : '#FAFBFC';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'transparent';
                }}
              >
                {columns.map((col, colIdx) => (
                  <td
                    key={colIdx}
                    style={{
                      padding: cellPadding || '10px 12px',
                      color: isDark ? '#F1F5F9' : '#172033',
                      textAlign: col.align || 'left',
                      verticalAlign: 'middle',
                      boxSizing: 'border-box',
                      overflow: 'hidden',
                      ...col.cellStyle,
                    }}
                    className={col.className}
                  >
                    {col.render
                      ? col.render(row, rowIdx)
                      : col.key
                      ? String((row as Record<string, unknown>)[String(col.key)] ?? '')
                      : null}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
