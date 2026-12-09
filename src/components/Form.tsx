import { forwardRef, useEffect, useId, useImperativeHandle, useRef, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react';
import { Icon, type IconName } from '../icons';
import { cx } from './cx';

export type FieldProps = {
  label?: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  htmlFor?: string;
  /** 설명·오류 글의 id — 칸의 aria-describedby 로 잇는다 */
  msgId?: string;
  className?: string;
  children: ReactNode;
};

/** 라벨 · 설명 · 오류를 붙인 폼 칸 */
export function Field({ label, hint, error, htmlFor, msgId, className, children }: FieldProps) {
  return (
    <div className={cx('ds-field', className)}>
      {label && (
        <label className="ds-field__label" htmlFor={htmlFor}>
          {label}
        </label>
      )}
      {children}
      {error ? (
        <span id={msgId} className="ds-field__error">
          {error}
        </span>
      ) : hint ? (
        <span id={msgId} className="ds-field__hint">
          {hint}
        </span>
      ) : null}
    </div>
  );
}

export type InputProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> & {
  /** xs: 줄 안·툴바의 작은 칸(22px) */
  size?: 'xs' | 'sm' | 'md';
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
  const input = <input ref={ref} id={fid} className={cx('ds-input', size !== 'md' && `ds-input--${size}`, className)} aria-invalid={error ? true : undefined} aria-describedby={error || hint ? `${fid}-msg` : undefined} {...rest} />;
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
    <Field label={label} hint={hint} error={error} htmlFor={fid} msgId={`${fid}-msg`} className={wrapperClassName}>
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
      aria-describedby={error || hint ? `${fid}-msg` : undefined}
      {...rest}
    />
  );
  if (!label && !hint && !error) return wrapperClassName ? <div className={wrapperClassName}>{ta}</div> : ta;
  return (
    <Field label={label} hint={hint} error={error} htmlFor={fid} msgId={`${fid}-msg`} className={wrapperClassName}>
      {ta}
    </Field>
  );
});

/** label 이 글자·숫자가 아니면(<option> 안에는 글자만 들어간다) text 를 보여 준다 — 둘 다 없으면 value */
export type SelectOption = { value: string; label: ReactNode; text?: string; disabled?: boolean };
export type SelectProps = Omit<SelectHTMLAttributes<HTMLSelectElement>, 'size' | 'onChange'> & {
  options: SelectOption[];
  value: string;
  onChange: (value: string) => void;
  /** xs: 줄 안·툴바의 작은 칸(22px) */
  size?: 'xs' | 'sm' | 'md';
  /** ghost: 테두리 없이 글자만 — 줄 안에서 값만 바꾸는 곳(올리면 테두리) */
  variant?: 'default' | 'ghost';
  /** 칸 폭을 내용에 맞춘다(툴바·줄 안). 기본은 가로 전체 */
  inline?: boolean;
  label?: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  /** 맨 위 빈 값(""). 「동작 select」(고르면 바로 무언가 하고 "" 로 돌아가는 것)는 placeholder 를 고를 수 없는 첫 줄로 둔다 */
  placeholder?: string;
  wrapperClassName?: string;
};

const optionText = (o: SelectOption) => (typeof o.label === 'string' || typeof o.label === 'number' ? String(o.label) : (o.text ?? o.value));

/** 브라우저 기본 셀렉트를 같은 높이·테두리로 */
export function Select({ options, value, onChange, size = 'md', variant = 'default', inline, label, hint, error, placeholder, className, wrapperClassName, id, ...rest }: SelectProps) {
  const auto = useId();
  const fid = id ?? auto;
  const el = (
    <select
      id={fid}
      className={cx('ds-select', size !== 'md' && `ds-select--${size}`, variant === 'ghost' && 'ds-select--ghost', (inline || variant === 'ghost') && 'ds-select--inline', className)}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      aria-invalid={error ? true : undefined}
      aria-describedby={error || hint ? `${fid}-msg` : undefined}
      {...rest}
    >
      {placeholder !== undefined && (
        <option value="" disabled>
          {placeholder}
        </option>
      )}
      {options.map((o) => (
        <option key={o.value} value={o.value} disabled={o.disabled}>
          {optionText(o)}
        </option>
      ))}
    </select>
  );
  return label || hint || error ? (
    <Field label={label} hint={hint} error={error} htmlFor={fid} msgId={`${fid}-msg`} className={wrapperClassName}>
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

export type RangeProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'type' | 'value' | 'min' | 'max' | 'step'> & {
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
  step?: number;
  label?: ReactNode;
  hint?: ReactNode;
  /** 라벨 줄 오른쪽에 보일 지금 값 — 주지 않으면 숫자 그대로 */
  format?: (value: number) => ReactNode;
  wrapperClassName?: string;
};

/** 슬라이더 — 범위 안의 값(음량·속도·지연 보정). 지금 값은 라벨 줄 오른쪽 <output> 으로 읽어 준다 */
export function Range({ value, onChange, min, max, step = 1, label, hint, format, wrapperClassName, className, id, style, ...rest }: RangeProps) {
  const auto = useId();
  const fid = id ?? auto;
  const pct = max > min ? ((value - min) / (max - min)) * 100 : 0;
  return (
    <div className={cx('ds-field', wrapperClassName)}>
      {label && (
        <div className="ds-range__head">
          <label className="ds-field__label" htmlFor={fid}>
            {label}
          </label>
          <output className="ds-range__value" htmlFor={fid}>
            {format ? format(value) : value}
          </output>
        </div>
      )}
      <input
        id={fid}
        type="range"
        className={cx('ds-range', className)}
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-describedby={hint ? `${fid}-msg` : undefined}
        style={{ ['--_pct' as string]: `${pct}%`, ...style }}
        {...rest}
      />
      {hint && (
        <span id={`${fid}-msg`} className="ds-field__hint">
          {hint}
        </span>
      )}
    </div>
  );
}
