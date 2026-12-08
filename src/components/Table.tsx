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
  /** 표 이름 — 화면 읽기가 표를 부를 때 */
  label?: string;
  /** 지금 고른 줄(옆 칸에 자세히 보기) — aria-current 로 읽어 준다 */
  currentKey?: string | null;
  className?: string;
};

/** 단순 표 — 머리는 모노 대문자 라벨, 줄 사이에만 선. onRowClick 이 있으면 줄이 Tab 으로 가고 Enter·Space 로 열린다 */
export function Table<T>({ columns, rows, rowKey, onRowClick, loading, empty, label, currentKey, className }: TableProps<T>) {
  return (
    <div className={cx('ds-table-wrap', className)}>
      <table className="ds-table" aria-label={label} aria-busy={loading || undefined}>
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
              <tr
                key={rowKey(r)}
                data-clickable={onRowClick ? '' : undefined}
                tabIndex={onRowClick ? 0 : undefined}
                aria-current={currentKey != null && rowKey(r) === currentKey ? 'true' : undefined}
                onClick={onRowClick ? () => onRowClick(r) : undefined}
                onKeyDown={
                  onRowClick
                    ? (e) => {
                        // 줄 안의 버튼·링크가 받은 키는 그대로 둔다
                        if (e.target !== e.currentTarget) return;
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onRowClick(r);
                        }
                      }
                    : undefined
                }
              >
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
