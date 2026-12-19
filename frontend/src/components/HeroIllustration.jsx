import { Box } from 'lucide-react';

export default function HeroIllustration() {
  return (
    <div className="relative flex items-center justify-center py-4 lg:py-0 select-none">
      {/* Outer Animated Orbital Ring with Orange Node */}
      <div
        className="pointer-events-none absolute w-[330px] h-[330px] sm:w-[420px] sm:h-[420px] rounded-full border border-stone-300/70 animate-slow-spin"
        style={{ animationDuration: '28s' }}
        aria-hidden="true"
      >
        <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-[#FF5A1F] shadow-[0_0_14px_#FF5A1F] animate-node-pulse" />
        <span className="absolute bottom-6 right-12 w-2 h-2 rounded-full bg-[#111111]/40" />
      </div>

      {/* Inner Soft Pulse Ring */}
      <div
        className="pointer-events-none absolute w-[250px] h-[250px] sm:w-[320px] sm:h-[320px] rounded-full border border-[#FF5A1F]/25 animate-ping-slow"
        aria-hidden="true"
      />

      {/* Sculptural 3D Brain with Levitation & Hover Scale */}
      <div className="relative w-full max-w-[460px] sm:max-w-[520px] mx-auto group">
        <div className="animate-brain-float">
          <img
            src="/hero-brain.jpg"
            alt="3D sculptural cognitive brain"
            className="w-full h-auto object-contain mix-blend-multiply [mask-image:radial-gradient(ellipse_at_center,black_55%,transparent_86%)] transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        </div>

        {/* Floating Stat Card + Orange Cube Badge */}
        <div className="absolute top-[14%] left-[4%] sm:left-[6%] animate-float-slow" style={{ animationDelay: '0.6s' }}>
          <div className="relative bg-[#DCD6CE]/85 backdrop-blur-md border border-white/50 rounded-2xl px-5 py-4 shadow-[0_12px_32px_rgba(17,17,17,0.08)] min-w-[140px] transition-transform duration-300 hover:scale-[1.03]">
            {/* Overlapping Orange Circle with Black Cube */}
            <div className="absolute -top-6 -right-6 w-12 h-12 rounded-full bg-[#FF5A1F] shadow-[0_8px_20px_rgba(255,90,31,0.35)] flex items-center justify-center text-[#111111]">
              <Box className="w-5 h-5 fill-[#111111] stroke-[#FF5A1F]" strokeWidth={1.6} />
            </div>

            <p className="font-display text-2xl sm:text-[1.65rem] font-extrabold text-[#111111] leading-none tabular-nums">
              300+
            </p>
            <p className="mt-1.5 text-[11px] sm:text-xs font-medium text-[#111111]/75 leading-snug max-w-[100px]">
              People taking test now
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
