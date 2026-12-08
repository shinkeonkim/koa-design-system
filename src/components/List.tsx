import type { HTMLAttributes, ReactNode } from 'react';
import { Icon, type IconName } from '../icons';
import { cx } from './cx';

export type ListProps = HTMLAttributes<HTMLUListElement> & {
  /** 줄 사이에 선 — 카드 안 목록 */
  divided?: boolean;
};

/** 목록 — 안에 <li><ListItem/></li> 를 둔다 */
export function List({ divided, className, ...rest }: ListProps) {
  return <ul className={cx('ds-list', divided && 'ds-list--divided', className)} {...rest} />;
}

export type ListItemProps = {
  title: ReactNode;
  description?: ReactNode;
  /** 앞 아이콘(이름) 또는 아무 내용(점·아바타) */
  icon?: IconName | ReactNode;
  /** 뒤 — 배지·개수·시각 */
  trailing?: ReactNode;
  /** 지금 고른 줄(목록에서 하나를 열어 보는 곳) — aria-current 로 읽어 준다 */
  current?: boolean;
  /** 누르면 고른다 — 있으면 버튼으로 그린다 */
  onClick?: () => void;
  /** 링크로 그린다(앱 안 이동) */
  href?: string;
  size?: 'sm' | 'md';
  /** 제목·설명을 줄이지 않고 여러 줄로 */
  wrap?: boolean;
  disabled?: boolean;
  className?: string;
  /** 마우스를 올리면 보이는 설명 */
  tooltip?: string;
};

/**
 * 고를 수 있는 목록 줄 — 앞(아이콘) · 제목 · 설명 · 뒤(배지·숫자).
 * 누를 수 없으면 div, onClick 이면 button, href 면 a. 고른 줄은 current.
 */
export function ListItem({ title, description, icon, trailing, current, onClick, href, size = 'md', wrap, disabled, className, tooltip }: ListItemProps) {
  const cls = cx('ds-list-item', size === 'sm' && 'ds-list-item--sm', wrap && 'ds-list-item--wrap', className);
  const lead = icon === undefined ? null : <span className="ds-list-item__lead">{typeof icon === 'string' ? <Icon name={icon as IconName} /> : icon}</span>;
  const inner = (
    <>
      {lead}
      <span className="ds-list-item__text">
        <span className="ds-list-item__title">{title}</span>
        {description && <span className="ds-list-item__desc">{description}</span>}
      </span>
      {trailing !== undefined && <span className="ds-list-item__trail">{trailing}</span>}
    </>
  );
  const aria = current ? ('true' as const) : undefined;
  if (href)
    return (
      <a className={cls} href={href} aria-current={aria} title={tooltip} onClick={onClick}>
        {inner}
      </a>
    );
  if (onClick)
    return (
      <button type="button" className={cls} aria-current={aria} disabled={disabled} title={tooltip} onClick={onClick}>
        {inner}
      </button>
    );
  return (
    <div className={cls} aria-current={aria} title={tooltip}>
      {inner}
    </div>
  );
}
