import { useBrand } from '../../context/BrandContext';

export default function BrandLogo({ size = 'md', onDark = false, className = '' }) {
  const { name } = useBrand();
  const heightClass = size === 'sm' ? 'h-9' : size === 'lg' ? 'h-14' : 'h-11';

  return (
    <span
      className={`inline-flex items-center ${
        onDark ? 'bg-white rounded-xl px-2.5 py-1.5 shadow-2xs' : ''
      } ${className}`}
    >
      <img
        src="/myiq-logo.jpg"
        alt={name}
        className={`${heightClass} w-auto object-contain select-none ${
          onDark ? '' : 'mix-blend-multiply'
        }`}
      />
    </span>
  );
}
