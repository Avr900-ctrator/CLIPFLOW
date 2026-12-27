import { useEffect, useRef, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

interface MagneticProps {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  disabled?: boolean;
  type?: 'button' | 'submit';
  title?: string;
  as?: 'button' | 'div';
}

/** Button wrapper with hover scale + violet glow, active press. */
export default function MagneticButton({
  children,
  className,
  onClick,
  disabled,
  type = 'button',
  title,
  as = 'button',
}: MagneticProps) {
  const ref = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const enter = () => {
      el.style.transform = 'scale(1.03)';
      el.style.boxShadow = '0 0 24px rgba(124,58,237,0.4), 0 0 64px rgba(124,58,237,0.15)';
    };
    const leave = () => {
      el.style.transform = '';
      el.style.boxShadow = '';
    };
    const down = () => {
      el.style.transform = 'scale(0.97)';
    };
    const up = () => {
      el.style.transform = 'scale(1.03)';
    };
    el.addEventListener('mouseenter', enter);
    el.addEventListener('mouseleave', leave);
    el.addEventListener('mousedown', down);
    el.addEventListener('mouseup', up);
    return () => {
      el.removeEventListener('mouseenter', enter);
      el.removeEventListener('mouseleave', leave);
      el.removeEventListener('mousedown', down);
      el.removeEventListener('mouseup', up);
    };
  }, []);

  const cls = cn(
    'transition-[transform,box-shadow] duration-200 will-change-transform',
    disabled && 'pointer-events-none opacity-50',
    className
  );

  if (as === 'div') {
    return (
      <div ref={ref as never} className={cls} title={title}>
        {children}
      </div>
    );
  }

  return (
    <button ref={ref} type={type} onClick={onClick} disabled={disabled} title={title} className={cls}>
      {children}
    </button>
  );
}
