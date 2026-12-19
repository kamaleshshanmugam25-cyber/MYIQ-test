import { useEffect, useState } from 'react';
import BrandLogo from './BrandLogo';

export default function SplashScreen() {
  const [phase, setPhase] = useState('show'); // 'show' -> 'exit' -> 'done'

  useEffect(() => {
    const exitTimer = setTimeout(() => setPhase('exit'), 1400);
    const doneTimer = setTimeout(() => setPhase('done'), 2150);
    return () => {
      clearTimeout(exitTimer);
      clearTimeout(doneTimer);
    };
  }, []);

  if (phase === 'done') return null;

  return (
    <div
      onClick={() => setPhase('exit')}
      className={`fixed inset-0 z-[100] bg-[#111111] text-white flex flex-col items-center justify-center overflow-hidden transition-transform duration-700 ease-[cubic-bezier(0.76,0,0.24,1)] ${
        phase === 'exit' ? '-translate-y-full pointer-events-none' : 'translate-y-0'
      }`}
      aria-label="Loading MYIQ"
    >
      {/* Subtle Drifting Architectural Grid (No Circles) */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.35] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_50%,#000_35%,transparent_100%)] animate-grid-drift"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.06) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
        aria-hidden="true"
      />

      {/* Centered Clean Typographic Reveal */}
      <div className="relative z-10 flex flex-col items-center text-center px-6">
        <div className="animate-fade-slide-up mb-6">
          <BrandLogo size="lg" onDark className="rounded-2xl px-4 py-2.5 shadow-lg" />
        </div>

        <h2 className="font-display text-3xl sm:text-4xl tracking-tight animate-fade-slide-up animate-delay-1">
          <span className="font-light text-stone-300">Reveal your </span>
          <span className="font-extrabold bg-gradient-to-r from-[#FF5A1F] via-[#FF9A62] to-[#FF5A1F] bg-clip-text text-transparent animate-text-shimmer">
            brilliance.
          </span>
        </h2>

        <p className="mt-2.5 text-[11px] font-semibold uppercase tracking-[0.26em] text-stone-400 animate-fade-slide-up animate-delay-2">
          Cognitive &amp; Coding Assessment
        </p>

        {/* Minimal Horizontal Progress Line */}
        <div className="mt-8 w-48 h-[3px] rounded-full bg-white/10 overflow-hidden animate-fade-slide-up animate-delay-2">
          <div className="h-full w-full bg-[#FF5A1F] animate-splash-progress rounded-full" />
        </div>
      </div>
    </div>
  );
}
