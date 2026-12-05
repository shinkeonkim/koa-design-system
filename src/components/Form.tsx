import { forwardRef, useEffect, useId, useImperativeHandle, useRef, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react';
import { Icon, type IconName } from '../icons';
import { cx } from './cx';

export type FieldProps = { label?: ReactNode; hint?: ReactNode; error?: ReactNode; htmlFor?: string; className?: string; children: ReactNode };

/** 라벨 · 설명 · 오류를 붙인 폼 칸 */
export function Field({ label, hint, error, htmlFor, className, children }: FieldProps) {
  return (
    <div className={cx('ds-field', className)}>
      {label && (
        <label className="ds-field__label" htmlFor={htmlFor}>
          {label}
        </label>
      )}
      {children}
      {error ? <span className="ds-field__error">{error}</span> : hint ? <span className="ds-field__hint">{hint}</span> : null}
    </div>
  );
}

export type InputProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> & {
  size?: 'sm' | 'md';
  icon?: IconName;
  label?: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  wrapperClassName?: string;
};

/** 한 줄 입력. label 을 주면 Field 로 감싼다 */
export const Input = forwardRef<HTMLInputElement, InputProps>(function Input({ size = 'md', icon, label, hint, error, wrapperClassName, className, id, ...rest }, ref) {
  const auto = useId();
  const fid = id ?? auto;
  const input = <input ref={ref} id={fid} className={cx('ds-input', size === 'sm' && 'ds-input--sm', className)} aria-invalid={error ? true : undefined} {...rest} />;
  const body = icon ? (
    <div className="ds-input-wrap">
      <Icon name={icon} />
      {input}
    </div>
  ) : (
    input
  );
  if (!label && !hint && !error) return wrapperClassName ? <div className={wrapperClassName}>{body}</div> : body;
  return (
    <Field label={label} hint={hint} error={error} htmlFor={fid} className={wrapperClassName}>
      {body}
    </Field>
  );
});

export type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label?: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  /** 내용에 맞춰 늘어난다 — 최소·최대 줄 */
  minRows?: number;
  maxRows?: number;
  wrapperClassName?: string;
};

/** 여러 줄 입력 — maxRows 를 주면 내용에 맞춰 늘어난다 */
export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { label, hint, error, minRows = 2, maxRows, wrapperClassName, className, id, style, ...rest },
  ref,
) {
  const auto = useId();
  const fid = id ?? auto;
  const inner = useRef<HTMLTextAreaElement>(null);
  useImperativeHandle(ref, () => inner.current as HTMLTextAreaElement);
  useEffect(() => {
    const el = inner.current;
    if (!el || !maxRows) return;
    const line = parseFloat(getComputedStyle(el).lineHeight) || 20;
    const pad = 18;
    el.style.height = 'auto';
    el.style.height = `${Math.min(Math.max(el.scrollHeight, line * minRows + pad), line * maxRows + pad)}px`;
  });
  const ta = (
    <textarea
      ref={inner}
      id={fid}
      rows={minRows}
      className={cx('ds-textarea', maxRows && 'ds-textarea--auto', className)}
      style={maxRows ? { resize: 'none', minHeight: 0, ...style } : style}
      aria-invalid={error ? true : undefined}
      {...rest}
    />
  );
  if (!label && !hint && !error) return wrapperClassName ? <div className={wrapperClassName}>{ta}</div> : ta;
  return (
    <Field label={label} hint={hint} error={error} htmlFor={fid} className={wrapperClassName}>
      {ta}
    </Field>
  );
});

export type SelectOption = { value: string; label: ReactNode; disabled?: boolean };
export type SelectProps = Omit<SelectHTMLAttributes<HTMLSelectElement>, 'size' | 'onChange'> & {
  options: SelectOption[];
  value: string;
  onChange: (value: string) => void;
  size?: 'sm' | 'md';
  label?: ReactNode;
  placeholder?: string;
};

/** 브라우저 기본 셀렉트를 같은 높이·테두리로 */
export function Select({ options, value, onChange, size = 'md', label, placeholder, className, id, ...rest }: SelectProps) {
  const auto = useId();
  const fid = id ?? auto;
  const el = (
    <select id={fid} className={cx('ds-select', size === 'sm' && 'ds-select--sm', className)} value={value} onChange={(e) => onChange(e.target.value)} {...rest}>
      {placeholder !== undefined && (
        <option value="" disabled>
          {placeholder}
        </option>
      )}
      {options.map((o) => (
        <option key={o.value} value={o.value} disabled={o.disabled}>
          {typeof o.label === 'string' ? o.label : o.value}
        </option>
      ))}
    </select>
  );
  return label ? (
    <Field label={label} htmlFor={fid}>
      {el}
    </Field>
  ) : (
    el
  );
}

export type CheckboxProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'type'> & {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: ReactNode;
  description?: ReactNode;
};

export function Checkbox({ checked, onChange, label, description, disabled, className, ...rest }: CheckboxProps) {
  return (
    <label className={cx('ds-check', disabled && 'ds-check--disabled', className)}>
      <input type="checkbox" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} {...rest} />
      {(label || description) && (
        <span className="ds-check__text">
          {label && <span>{label}</span>}
          {description && <span className="ds-check__desc">{description}</span>}
        </span>
      )}
    </label>
  );
}

export type SwitchProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'type'> & {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: ReactNode;
};

/** 켜고 끄기 — 바로 반영되는 설정에 쓴다(저장 버튼이 따로 있으면 Checkbox) */
export function Switch({ checked, onChange, label, disabled, className, ...rest }: SwitchProps) {
  return (
    <label className={cx('ds-switch', disabled && 'ds-switch--disabled', className)}>
      <input type="checkbox" role="switch" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} {...rest} />
      {label && <span>{label}</span>}
    </label>
  );
}
