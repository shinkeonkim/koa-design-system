import type { ReactNode } from 'react';
import { Icon, type IconName } from '../icons';
import { cx } from './cx';

export type ChipProps = {
  children: ReactNode;
  icon?: IconName;
  /** 뒤에 붙는 개수 */
  count?: number;
  /** 고른 상태 — onClick 이 있을 때 aria-pressed 로 읽어 준다(필터 칩) */
  selected?: boolean;
  onClick?: () => void;
  /** 지우기(x) — 칩 안에 따로 버튼을 둔다 */
  onRemove?: () => void;
  /** 지우기 버튼의 읽어 줄 이름. 기본 「<글자> 지우기」 */
  removeLabel?: string;
  size?: 'sm' | 'xs';
  /** outline(기본) · soft(옅은 면) · dashed(「추가」 같은 빈 자리) */
  variant?: 'outline' | 'soft' | 'dashed';
  disabled?: boolean;
  title?: string;
  className?: string;
};

/**
 * 칩 — 태그·필터·제안. 값 하나를 고르는 묶음이면 Segmented, 여러 개를 켜고 끄면 Chip 여럿.
 * onClick 이 있으면 버튼, 없으면 글자 표시. onRemove 가 있으면 x 버튼이 붙는다.
 */
export function Chip({ children, icon, count, selected, onClick, onRemove, removeLabel, size = 'sm', variant = 'outline', disabled, title, className }: ChipProps) {
  const cls = cx('ds-chip', size === 'xs' && 'ds-chip--xs', variant !== 'outline' && `ds-chip--${variant}`, onRemove && 'ds-chip--removable', className);
  const inner = (
    <>
      {icon && <Icon name={icon} />}
      <span className="ds-chip__label">{children}</span>
      {count !== undefined && <span className="ds-chip__count">{count}</span>}
    </>
  );
  if (onRemove) {
    const name = removeLabel ?? (typeof children === 'string' ? `${children} 지우기` : '지우기');
    return (
      <span className={cls} title={title}>
        {onClick ? (
          <button type="button" className="ds-chip__main" aria-pressed={selected} disabled={disabled} onClick={onClick}>
            {inner}
          </button>
        ) : (
          inner
        )}
        <button type="button" className="ds-chip__remove" aria-label={name} title={name} disabled={disabled} onClick={onRemove}>
          <Icon name="x" />
        </button>
      </span>
    );
  }
  return onClick ? (
    <button type="button" className={cls} aria-pressed={selected} disabled={disabled} title={title} onClick={onClick}>
      {inner}
    </button>
  ) : (
    <span className={cls} title={title}>
      {inner}
    </span>
  );
}
