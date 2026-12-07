/**
 * The category colours from the pitch video: a soft tint with its own ink for chips, and a solid for dots and icons.
 * Class names are written out in full so Tailwind finds them.
 */
const STYLES = {
  newsletter: { chip: 'bg-cat-newsletter-soft text-cat-newsletter-ink', dot: 'bg-cat-newsletter', icon: 'text-cat-newsletter' },
  job: { chip: 'bg-cat-job-soft text-cat-job-ink', dot: 'bg-cat-job', icon: 'text-cat-job' },
  finance: { chip: 'bg-cat-finance-soft text-cat-finance-ink', dot: 'bg-cat-finance', icon: 'text-cat-finance' },
  notification: { chip: 'bg-cat-notification-soft text-cat-notification-ink', dot: 'bg-cat-notification', icon: 'text-cat-notification' },
  personal: { chip: 'bg-cat-personal-soft text-cat-personal-ink', dot: 'bg-cat-personal', icon: 'text-cat-personal' },
  professional: { chip: 'bg-cat-professional-soft text-cat-professional-ink', dot: 'bg-cat-professional', icon: 'text-cat-professional' },
};

export type CategoryStyle = (typeof STYLES)[keyof typeof STYLES];

/** Every class set for a category; unknown ones look like Professional, as before */
export function getCategoryStyle(category: string): CategoryStyle {
  const key = category?.toLowerCase() as keyof typeof STYLES;
  return STYLES[key] ?? STYLES.professional;
}

/**
 * Returns consistent Tailwind/CSS classes for smart email categories.
 */
export function getCategoryColor(category: string): string {
  return `${getCategoryStyle(category).chip} border-transparent`;
}
