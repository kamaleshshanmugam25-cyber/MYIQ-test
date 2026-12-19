import { Loader2 } from 'lucide-react';

const VARIANTS = {
  primary:
    'bg-[#FF5A1F] text-white hover:bg-[#E54810] active:bg-[#CC3D0B] shadow-xs hover:shadow-sm border border-transparent',
  navy:
    'bg-[#111111] text-white hover:bg-[#262626] active:bg-[#0A0A0A] shadow-xs hover:shadow-sm border border-transparent',
  secondary:
    'bg-white text-[#111111] border border-stone-200/90 hover:bg-stone-50 hover:border-stone-300 shadow-2xs',
  ghost:
    'bg-transparent text-stone-600 hover:text-[#111111] hover:bg-stone-100/80 border border-transparent',
  danger:
    'bg-white text-red-600 border border-red-200 hover:bg-red-50 hover:border-red-300',
  soft:
    'bg-[#FFF3EE] text-[#FF5A1F] border border-orange-200/70 hover:bg-orange-100/70',
};

const SIZES = {
  sm: 'h-8 px-3.5 text-xs rounded-full gap-1.5',
  md: 'h-10 px-5 text-sm rounded-full gap-2',
  lg: 'h-12 px-7 text-sm sm:text-base rounded-full gap-2',
};

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  className = '',
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center font-semibold tracking-tight transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F]/40 focus-visible:ring-offset-2 disabled:opacity-55 disabled:pointer-events-none cursor-pointer ${
        VARIANTS[variant] || VARIANTS.primary
      } ${SIZES[size] || SIZES.md} ${className}`}
      {...props}
    >
      {loading && <Loader2 className="w-4 h-4 animate-spin shrink-0" />}
      {children}
    </button>
  );
}
