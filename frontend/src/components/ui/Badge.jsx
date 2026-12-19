const TONES = {
  neutral: 'bg-stone-100 text-stone-700 border-stone-200/80',
  primary: 'bg-[#FFF3EE] text-[#FF5A1F] border-orange-200/80',
  navy: 'bg-[#111111] text-white border-[#111111]',
  success: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
  warning: 'bg-amber-50 text-amber-700 border-amber-200/80',
  danger: 'bg-red-50 text-red-700 border-red-200/80',
};

export default function Badge({ children, tone = 'neutral', className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
        TONES[tone] || TONES.neutral
      } ${className}`}
    >
      {children}
    </span>
  );
}
