import { useEffect, useRef, type ReactNode } from 'react';
import { Icon } from '../art/svgArt';
import { compact } from '../game/constants';
export function Money({
  amount,
  type = 'seeds',
  size = 19,
}: {
  amount: number;
  type?: string;
  size?: number;
}) {
  return (
    <span className="money">
      <Icon name={type} size={size} />
      {compact(amount)}
    </span>
  );
}
export function Toggle({
  value,
  onChange,
  label,
}: {
  value: boolean;
  onChange: () => void;
  label: string;
}) {
  return (
    <button
      className={`toggle ${value ? 'is-on' : ''}`}
      role="switch"
      aria-checked={value}
      aria-label={label}
      onClick={onChange}
    >
      <span />
    </button>
  );
}
export function Tabs({
  items,
  active,
  onChange,
}: {
  items: string[];
  active: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="sheet-tabs" role="tablist">
      {items.map((n) => (
        <button
          key={n}
          role="tab"
          aria-selected={active === n}
          className={active === n ? 'active' : ''}
          onClick={() => onChange(n)}
        >
          {n}
        </button>
      ))}
    </div>
  );
}
export function Ornament() {
  return (
    <div className="ornament" aria-hidden="true">
      <i />
      <svg width="36" height="12" viewBox="0 0 36 12">
        <path
          d="M2 6Q10 6 14 3Q13 7 9 7Q14 7 18 5Q23 8 27 7Q22 6 22 3Q27 6 34 6M18 2L21 6L18 10L15 6Z"
          stroke="currentColor"
          fill="none"
          strokeWidth="1"
        />
      </svg>
      <i />
    </div>
  );
}
export function Panel({
  title,
  kicker = 'YOUR SANCTUARY',
  icon,
  children,
  onClose,
  wide = false,
}: {
  title: string;
  kicker?: string;
  icon?: string;
  children: ReactNode;
  onClose: () => void;
  wide?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null),
    close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    const last = document.activeElement as HTMLElement | null;
    ref.current?.querySelector<HTMLButtonElement>('.sheet-close')?.focus({ preventScroll: true });
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopImmediatePropagation();
        close.current();
      }
      if (e.key === 'Tab') {
        const focusables = Array.from(
          ref.current?.querySelectorAll<HTMLElement>(
            'button:not([disabled]),input,select,[tabindex="0"]',
          ) ?? [],
        ).filter((el) => el.getClientRects().length);
        const first = focusables[0],
          end = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          end?.focus();
        } else if (!e.shiftKey && document.activeElement === end) {
          e.preventDefault();
          first?.focus();
        }
      }
    };
    document.addEventListener('keydown', key, true);
    return () => {
      document.removeEventListener('keydown', key, true);
      last?.focus({ preventScroll: true });
    };
  }, []);
  return (
    <div
      className={`modal-scrim ${wide ? 'centered' : ''}`}
      onPointerDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="parchment-sheet" role="dialog" aria-modal="true" aria-label={title} ref={ref}>
        <div className="sheet-handle" />
        <header className="sheet-head">
          <div className="sheet-title">
            {icon && <Icon name={icon} size={38} />}
            <div>
              <span className="eyebrow">{kicker}</span>
              <h2>{title}</h2>
            </div>
          </div>
          <button className="round-button sheet-close" aria-label="Close dialog" onClick={onClose}>
            <Icon name="close" size={24} />
          </button>
        </header>
        <div className="sheet-body">{children}</div>
      </div>
    </div>
  );
}
export function SectionLabel({ children }: { children: ReactNode }) {
  return <h3 className="section-label">{children}</h3>;
}
export function PriceButton({
  cost,
  type = 'seeds',
  onClick,
  text,
  disabled = false,
}: {
  cost: number;
  type?: string;
  onClick: () => void;
  text?: string;
  disabled?: boolean;
}) {
  return (
    <button className="price-button" onClick={onClick} disabled={disabled}>
      {text && <span>{text}</span>}
      <Money amount={cost} type={type} />
    </button>
  );
}
