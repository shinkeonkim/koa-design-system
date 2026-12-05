import type { HTMLAttributes, ReactNode } from 'react';
import { Icon, type IconName } from '../icons';
import { IconButton } from './Button';
import { cx } from './cx';

export type Tone = 'neutral' | 'accent' | 'info' | 'success' | 'warning' | 'danger';
const ALERT_ICON: Record<string, IconName> = { neutral: 'info', info: 'info', accent: 'info', success: 'check-circle', warning: 'alert-triangle', danger: 'alert-triangle' };

export type AlertProps = Omit<HTMLAttributes<HTMLDivElement>, 'title'> & {
  tone?: Exclude<Tone, 'accent'>;
  title?: ReactNode;
  icon?: IconName | false;
  actions?: ReactNode;
  onClose?: () => void;
};

/** 화면 안 알림 상자 — 위험은 role=alert 로 읽어 준다 */
export function Alert({ tone = 'info', title, icon, actions, onClose, className, children, ...rest }: AlertProps) {
  const name = icon === false ? null : (icon ?? ALERT_ICON[tone]);
  return (
    <div role={tone === 'danger' ? 'alert' : 'status'} className={cx('ds-alert', `ds-alert--${tone}`, className)} {...rest}>
      {name && <Icon name={name} className="ds-alert__icon" size={16} />}
      <div className="ds-alert__content">
        {title && <div className="ds-alert__title">{title}</div>}
        {children && <div className={title ? 'ds-alert__body' : undefined}>{children}</div>}
        {actions && <div className="ds-row" style={{ marginTop: 8 }}>{actions}</div>}
      </div>
      {onClose && <IconButton icon="x" label="닫기" size="xs" className="ds-alert__close" onClick={onClose} />}
    </div>
  );
}
