import type { ReactNode } from 'react';

interface GlassPanelProps {
  children: ReactNode;
  variant?: 'default' | 'danger' | 'amber' | 'green' | 'neutral';
  className?: string;
  as?: 'div' | 'section' | 'article' | 'aside';
  id?: string;
  'aria-labelledby'?: string;
}

const VARIANT_CLASSES: Record<NonNullable<GlassPanelProps['variant']>, string> = {
  default: 'glass-panel',
  danger: 'glass-panel-danger',
  amber:
    'bg-amber-950/35 border border-amber-400/35 shadow-[0_14px_36px_-12px_rgba(120,53,15,0.45)] backdrop-blur-md',
  green:
    'bg-emerald-950/30 border border-emerald-400/30 shadow-[0_14px_36px_-12px_rgba(6,78,59,0.4)] backdrop-blur-md',
  neutral:
    'bg-slate-900/75 border border-slate-600/40 shadow-[0_14px_36px_-12px_rgba(2,6,23,0.75)] backdrop-blur-md',
};

export function GlassPanel({
  children,
  variant = 'default',
  className = '',
  as: Component = 'div',
  id,
  'aria-labelledby': ariaLabelledBy,
}: GlassPanelProps) {
  return (
    <Component
      id={id}
      aria-labelledby={ariaLabelledBy}
      className={`rounded-2xl ${VARIANT_CLASSES[variant]} ${className}`}
    >
      {children}
    </Component>
  );
}
