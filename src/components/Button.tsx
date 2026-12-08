import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { Icon, type IconName } from '../icons';
import { cx } from './cx';

/** link: 글 사이·카드 안 글자 버튼(높이·여백 없이 둘레 글 크기를 따른다) */
export type ButtonVariant = 'primary' | 'secondary' | 'soft' | 'ghost' | 'danger' | 'danger-solid' | 'link';
export type ButtonSize = 'xs' | 'sm' | 'md';
/** ghost·link 에서 글자색 — accent(강조) · danger(지우기) · muted(덜 중요한 링크) */
export type ButtonTone = 'accent' | 'danger' | 'muted';

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** ghost·link 의 글자색 */
  tone?: ButtonTone;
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
  { variant = 'secondary', size = 'md', tone, icon, iconAfter, loading, block, className, children, disabled, type = 'button', ...rest },
  ref,
) {
  const iconOnly = !children && (icon || loading);
  const link = variant === 'link';
  return (
    <button
      ref={ref}
      type={type}
      className={cx(
        'ds-btn',
        `ds-btn--${variant}`,
        !link && size !== 'md' && `ds-btn--${size}`,
        !link && iconOnly && 'ds-btn--icon',
        tone && `ds-btn--tone-${tone}`,
        block && 'ds-btn--block',
        className,
      )}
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

export type IconButtonProps = Omit<ButtonProps, 'icon' | 'children'> & {
  icon: IconName;
  label: string;
  /** 켜고 끄는 버튼(고정·알림 등)의 켜짐 — aria-pressed 로 읽어 준다. 주지 않으면 그냥 버튼 */
  pressed?: boolean;
};

/** 아이콘만 있는 버튼 — label 은 읽어 줄 이름이자 마우스를 올리면 보이는 설명 */
export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton({ icon, label, variant = 'ghost', size = 'sm', title, pressed, ...rest }, ref) {
  return <Button ref={ref} variant={variant} size={size} icon={icon} aria-label={label} aria-pressed={pressed} title={title ?? label} {...rest} />;
});
