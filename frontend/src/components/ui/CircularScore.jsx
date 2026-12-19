export default function CircularScore({
  value = 0,
  max = 100,
  size = 152,
  strokeWidth = 10,
  label,
  sublabel,
  accentColor = '#FF5A1F',
  trackColor = '#E7E5E4',
  dark = false,
}) {
  const clamped = Math.max(0, Math.min(max, Number(value) || 0));
  const pct = max > 0 ? clamped / max : 0;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - pct);

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={trackColor}
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={accentColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-700 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-3">
        <span
          className={`font-display font-bold tabular-nums leading-none ${
            size >= 140 ? 'text-3xl' : 'text-xl'
          } ${dark ? 'text-white' : 'text-[#111111]'}`}
        >
          {label ?? `${Math.round(pct * 100)}%`}
        </span>
        {sublabel && (
          <span
            className={`mt-1 text-[11px] font-medium ${
              dark ? 'text-slate-300' : 'text-slate-500'
            }`}
          >
            {sublabel}
          </span>
        )}
      </div>
    </div>
  );
}
