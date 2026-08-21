import React from 'react';

/**
 * Maps accent color tokens to Tailwind classes & border positions
 */
const ACCENT_COLOR_MAP = {
  navy: {
    top: 'border-t-[4px] border-t-navy-ink border-t-[#0C447C]',
    left: 'border-l-[4px] border-l-navy-ink border-l-[#0C447C]',
    bottom: 'border-b-[4px] border-b-navy-ink border-b-[#0C447C]',
    bg: 'bg-navy-ink/10 text-navy-ink',
  },
  saffron: {
    top: 'border-t-[4px] border-t-saffron-action border-t-[#FF9933]',
    left: 'border-l-[4px] border-l-saffron-action border-l-[#FF9933]',
    bottom: 'border-b-[4px] border-b-saffron-action border-b-[#FF9933]',
    bg: 'bg-saffron-action/10 text-saffron-action',
  },
  green: {
    top: 'border-t-[4px] border-t-growth-green border-t-[#138808]',
    left: 'border-l-[4px] border-l-growth-green border-l-[#138808]',
    bottom: 'border-b-[4px] border-b-growth-green border-b-[#138808]',
    bg: 'bg-growth-green/10 text-growth-green',
  },
  error: {
    top: 'border-t-[4px] border-t-error border-t-[#ba1a1a]',
    left: 'border-l-[4px] border-l-error border-l-[#ba1a1a]',
    bottom: 'border-b-[4px] border-b-error border-b-[#ba1a1a]',
    bg: 'bg-error/10 text-error',
  },
  tertiary: {
    top: 'border-t-[4px] border-t-tertiary border-t-[#325f99]',
    left: 'border-l-[4px] border-l-tertiary border-l-[#325f99]',
    bottom: 'border-b-[4px] border-b-tertiary border-b-[#325f99]',
    bg: 'bg-tertiary/10 text-tertiary',
  },
  none: {
    top: '',
    left: '',
    bottom: '',
    bg: '',
  },
};

const PADDING_MAP = {
  none: '',
  xs: 'p-2',
  sm: 'p-3',
  md: 'p-4', // Snug standard 16px from Citizen Service Framework
  lg: 'p-6',
};

/**
 * Card Component
 *
 * Generic card wrapper adhering to the Nirvaran Setu design system.
 * Features 10px rounded corners, subtle low-contrast borders, soft diffused shadow,
 * and standard 4px top/left colored category accent lines (Navy, Saffron, Green, etc.).
 *
 * @param {React.ReactNode} children - Card content
 * @param {'navy' | 'saffron' | 'green' | 'error' | 'tertiary' | 'none'} accent - Top/Left accent color
 * @param {'top' | 'left' | 'bottom' | 'none'} accentPosition - Accent bar position (defaults to 'top')
 * @param {'none' | 'xs' | 'sm' | 'md' | 'lg'} padding - Internal padding (defaults to 'md' -> 16px)
 * @param {boolean} hover - Whether to add hover elevation shadow
 * @param {string} className - Additional CSS classes
 * @param {string} as - HTML element to render as ('div', 'section', 'article', 'a')
 * @param {string} title - Optional title (renders standard card header if supplied)
 * @param {string} subtitle - Optional subtitle
 * @param {React.ReactNode} badge - Optional badge / status pill
 * @param {React.ReactNode} headerAction - Optional action button placed in top right
 * @param {function} onClick - Optional click handler
 */
export const Card = ({
  children,
  accent = 'navy',
  accentPosition = 'top',
  padding = 'md',
  hover = true,
  className = '',
  as: Component = 'div',
  title,
  subtitle,
  badge,
  headerAction,
  onClick,
  ...rest
}) => {
  const accentStyles =
    ACCENT_COLOR_MAP[accent]?.[accentPosition] || ACCENT_COLOR_MAP.none.top;
  const paddingStyles = PADDING_MAP[padding] ?? PADDING_MAP.md;
  const hoverStyles = hover
    ? 'hover:shadow-md transition-shadow duration-200'
    : '';

  const hasHeaderProps = title || subtitle || badge || headerAction;

  return (
    <Component
      onClick={onClick}
      className={`bg-surface-white bg-white border border-border-subtle dark:border-outline-variant rounded-lg shadow-[0px_2px_4px_rgba(12,68,124,0.05)] relative overflow-hidden flex flex-col ${accentStyles} ${paddingStyles} ${hoverStyles} ${className}`}
      {...rest}
    >
      {hasHeaderProps && (
        <div className="flex justify-between items-start mb-4 gap-3">
          <div>
            {title && (
              <h3 className="text-headline-sm font-headline-sm text-navy-ink font-semibold">
                {title}
              </h3>
            )}
            {subtitle && (
              <p className="text-label-md font-label-md text-on-surface-variant mt-0.5">
                {subtitle}
              </p>
            )}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {badge}
            {headerAction}
          </div>
        </div>
      )}
      {children}
    </Component>
  );
};

/**
 * Card Header subcomponent
 */
export const CardHeader = ({ children, className = '' }) => (
  <div className={`flex justify-between items-start mb-3 gap-3 ${className}`}>
    {children}
  </div>
);

/**
 * Card Title subcomponent
 */
export const CardTitle = ({ children, className = '' }) => (
  <h3 className={`text-headline-sm font-headline-sm text-navy-ink font-semibold ${className}`}>
    {children}
  </h3>
);

/**
 * Card Subtitle / Description subcomponent
 */
export const CardSubtitle = ({ children, className = '' }) => (
  <p className={`text-label-md font-label-md text-on-surface-variant mt-0.5 ${className}`}>
    {children}
  </p>
);

/**
 * Card Body subcomponent
 */
export const CardBody = ({ children, className = '' }) => (
  <div className={`flex-grow flex flex-col ${className}`}>{children}</div>
);

/**
 * Card Footer subcomponent with standard divider
 */
export const CardFooter = ({ children, className = '' }) => (
  <div
    className={`border-t border-border-subtle mt-4 pt-3 flex items-center justify-between gap-3 ${className}`}
  >
    {children}
  </div>
);

/**
 * Circular Icon Stamp (10% opacity backdrop matching Indian administrative seals)
 */
export const CardIconStamp = ({
  children,
  color = 'navy',
  size = 'md',
  className = '',
}) => {
  const sizeClasses = {
    sm: 'w-8 h-8 text-[14px]',
    md: 'w-10 h-10 text-[18px]',
    lg: 'w-12 h-12 text-[22px]',
  }[size] || 'w-10 h-10';

  const colorClasses =
    ACCENT_COLOR_MAP[color]?.bg || ACCENT_COLOR_MAP.navy.bg;

  return (
    <div
      className={`rounded-full flex items-center justify-center shrink-0 ${sizeClasses} ${colorClasses} ${className}`}
    >
      {children}
    </div>
  );
};

/**
 * Status Badge / Pill
 */
export const CardBadge = ({
  children,
  variant = 'saffron',
  className = '',
}) => {
  const variantStyles = {
    saffron: 'bg-primary-fixed-dim/15 text-saffron-action border-saffron-action/20',
    green: 'bg-growth-green/10 text-growth-green border-growth-green/20',
    navy: 'bg-navy-ink/10 text-navy-ink border-navy-ink/20',
    error: 'bg-error/10 text-error border-error/20',
    gray: 'bg-surface-container text-on-surface-variant border-border-subtle',
  }[variant] || 'bg-surface-container text-navy-ink border-border-subtle';

  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-label-md font-label-md text-xs font-semibold border ${variantStyles} ${className}`}
    >
      {children}
    </span>
  );
};

// Compound component attachments
Card.Header = CardHeader;
Card.Title = CardTitle;
Card.Subtitle = CardSubtitle;
Card.Body = CardBody;
Card.Footer = CardFooter;
Card.IconStamp = CardIconStamp;
Card.Badge = CardBadge;

export default Card;
