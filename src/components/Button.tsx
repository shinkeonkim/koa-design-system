import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { Icon, type IconName } from '../icons';
import { cx } from './cx';

export type ButtonVariant = 'primary' | 'secondary' | 'soft' | 'ghost' | 'danger' | 'danger-solid';
export type ButtonSize = 'xs' | 'sm' | 'md';

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** 앞 아이콘 */
  icon?: IconName;
  /** 뒤 아이콘 */
  iconAfter?: IconName;
  /** 처리 중 — 누를 수 없고 아이콘 자리에 도는 표시 */
  loading?: boolean;
  block?: boolean;
  children?: ReactNode;
};

/** 버튼. 기본은 secondary · md, type="button" */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'secondary', size = 'md', icon, iconAfter, loading, block, className, children, disabled, type = 'button', ...rest },
  ref,
) {
  const iconOnly = !children && (icon || loading);
  return (
    <button
      ref={ref}
      type={type}
      className={cx('ds-btn', `ds-btn--${variant}`, size !== 'md' && `ds-btn--${size}`, iconOnly && 'ds-btn--icon', block && 'ds-btn--block', className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading ? <span className="ds-spinner" aria-hidden /> : icon ? <Icon name={icon} /> : null}
      {children}
      {iconAfter && <Icon name={iconAfter} />}
    </button>
  );
});

export type IconButtonProps = Omit<ButtonProps, 'icon' | 'children'> & { icon: IconName; label: string };

/** 아이콘만 있는 버튼 — label 은 읽어 줄 이름이자 마우스를 올리면 보이는 설명 */
export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton({ icon, label, variant = 'ghost', size = 'sm', title, ...rest }, ref) {
  return <Button ref={ref} variant={variant} size={size} icon={icon} aria-label={label} title={title ?? label} {...rest} />;
});
