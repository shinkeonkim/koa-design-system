import type { AnchorHTMLAttributes, HTMLAttributes, ReactNode } from 'react';
import { Icon, type IconName } from '../icons';
import { cx } from './cx';

/** 왼쪽 사이드바 + 본문 */
export function AppShell({ sidebar, collapsed, children, className }: { sidebar: ReactNode; collapsed?: boolean; children: ReactNode; className?: string }) {
  return (
    <div className={cx('ds-shell', collapsed && 'ds-shell--collapsed', className)}>
      {sidebar}
      <main className="ds-main">{children}</main>
    </div>
  );
}

export function Sidebar({ brand, footer, children }: { brand?: ReactNode; footer?: ReactNode; children: ReactNode }) {
  return (
    <aside className="ds-sidebar">
      {brand && <div className="ds-sidebar__brand">{brand}</div>}
      <nav className="ds-sidebar__nav">{children}</nav>
      {footer && <div className="ds-sidebar__footer">{footer}</div>}
    </aside>
  );
}

export function NavSection({ title, children }: { title?: ReactNode; children: ReactNode }) {
  return (
    <div className="ds-nav-section">
      {title && <div className="ds-label ds-nav-section__title">{title}</div>}
      {children}
    </div>
  );
}

export type NavItemProps = AnchorHTMLAttributes<HTMLAnchorElement> & { icon?: IconName; active?: boolean; count?: number; alert?: boolean };

/** 메뉴 한 줄 — 링크(href)로 그린다. count 가 0 이면 숨긴다 */
export function NavItem({ icon, active, count, alert, children, className, title, ...rest }: NavItemProps) {
  return (
    <a className={cx('ds-nav-item', className)} aria-current={active ? 'page' : undefined} title={title ?? (typeof children === 'string' ? children : undefined)} {...rest}>
      {icon && <Icon name={icon} />}
      <span className="ds-nav-item__label">{children}</span>
      {!!count && <span className={cx('ds-nav-item__count', alert && 'ds-nav-item__count--alert')}>{count}</span>}
    </a>
  );
}

export type PageHeaderProps = { title: ReactNode; description?: ReactNode; eyebrow?: ReactNode; actions?: ReactNode; className?: string };

export function PageHeader({ title, description, eyebrow, actions, className }: PageHeaderProps) {
  return (
    <header className={cx('ds-page-header', className)}>
      <div className="ds-page-header__text">
        {eyebrow && <div className="ds-label ds-page-header__eyebrow">{eyebrow}</div>}
        <h1 className="ds-page-header__title">{title}</h1>
        {description && <p className="ds-page-header__desc">{description}</p>}
      </div>
      {actions && <div className="ds-page-header__actions">{actions}</div>}
    </header>
  );
}

/** 화면 본문 — 좌우 여백·세로 간격 */
export function Page({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cx('ds-page', className)} {...rest} />;
}

/** 키-값 목록 */
export function DescriptionList({ items, className }: { items: Array<[ReactNode, ReactNode]>; className?: string }) {
  return (
    <dl className={cx('ds-dl', className)}>
      {items.map(([k, v], i) => (
        <div key={i} style={{ display: 'contents' }}>
          <dt>{k}</dt>
          <dd>{v}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Label({ className, ...rest }: HTMLAttributes<HTMLSpanElement>) {
  return <span className={cx('ds-label', className)} {...rest} />;
}

