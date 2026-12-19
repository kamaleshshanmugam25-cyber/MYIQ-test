export default function Card({
  children,
  className = '',
  hover = false,
  padding = 'p-6',
  ...props
}) {
  return (
    <div
      className={`bg-white rounded-2xl border border-slate-200/90 shadow-[0_1px_2px_rgba(16,28,54,0.04)] ${
        hover
          ? 'transition-all duration-200 hover:border-slate-300/90 hover:shadow-[0_8px_24px_rgba(16,28,54,0.06)] hover:-translate-y-0.5'
          : ''
      } ${padding} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
