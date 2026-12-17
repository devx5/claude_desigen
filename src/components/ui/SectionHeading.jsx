/**
 * Unified section heading: same size, weight, color and spacing everywhere.
 *
 * <SectionHeading title="الأكثر مبيعاً" subtitle="..." />
 * <SectionHeading eyebrow="دليلك الجمالي" title="..." align="start" action={<Link .../>} />
 */
export default function SectionHeading({
  title,
  subtitle,
  eyebrow,
  action,
  align = 'center',
  as: Tag = 'h2',
  className = '',
}) {
  const centered = align === 'center';

  return (
    <div
      className={`mb-8 md:mb-10 flex flex-col gap-4 ${
        centered ? 'items-center text-center' : 'md:flex-row md:items-end md:justify-between text-start'
      } ${className}`}
    >
      <div className={`flex flex-col gap-2 ${centered ? 'items-center max-w-2xl' : ''}`}>
        {eyebrow && (
          <span className="inline-block w-fit rounded-full bg-white/80 border border-brand-100 px-4 py-1 text-sm font-semibold text-brand-700">
            {eyebrow}
          </span>
        )}
        <Tag className="text-section-title">{title}</Tag>
        {subtitle && <p className="text-section-subtitle">{subtitle}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
