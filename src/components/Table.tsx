import type { ReactNode } from 'react';
import { EmptyState, Spinner } from './Feedback';
import { cx } from './cx';

export type Column<T> = { key: string; header: ReactNode; render: (row: T) => ReactNode; width?: string | number; align?: 'left' | 'right' | 'center'; className?: string };

export type TableProps<T> = {
  columns: Array<Column<T>>;
  rows: T[];
  rowKey: (row: T) => string;
  onRowClick?: (row: T) => void;
  loading?: boolean;
  empty?: ReactNode;
  className?: string;
};

/** 단순 표 — 머리는 모노 대문자 라벨, 줄 사이에만 선 */
export function Table<T>({ columns, rows, rowKey, onRowClick, loading, empty, className }: TableProps<T>) {
  return (
    <div className={cx('ds-table-wrap', className)}>
      <table className="ds-table">
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c.key} style={{ width: c.width, textAlign: c.align }}>
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr>
              <td colSpan={columns.length} style={{ textAlign: 'center', padding: 24 }}>
                <Spinner />
              </td>
            </tr>
          ) : rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length}>{empty ?? <EmptyState compact title="항목이 없습니다" />}</td>
            </tr>
          ) : (
            rows.map((r) => (
              <tr key={rowKey(r)} data-clickable={onRowClick ? '' : undefined} onClick={onRowClick ? () => onRowClick(r) : undefined}>
                {columns.map((c) => (
                  <td key={c.key} className={c.className} style={{ textAlign: c.align }}>
                    {c.render(r)}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
