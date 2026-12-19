import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useBrand } from '../context/BrandContext';
import Button from '../components/ui/Button';
import BrandLogo from '../components/ui/BrandLogo';

export default function LoginPage() {
  const { login } = useAuth();
  const { name } = useBrand();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email, password);
      navigate(from, { replace: true });
    } catch (err) {
      const detail =
        err.response?.data?.non_field_errors?.[0] ||
        err.response?.data?.detail ||
        'Invalid email or password.';
      setError(detail);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen w-full grid grid-cols-1 lg:grid-cols-[44%_56%] bg-white">
      {/* Left Full-Bleed Animated Black & Orange Panel */}
      <aside className="hidden lg:flex bg-[#111111] text-white p-10 xl:p-12 flex-col justify-between relative overflow-hidden">
        {/* Ambient Orange Glows */}
        <div
          className="pointer-events-none absolute -bottom-24 -right-24 w-96 h-96 rounded-full bg-[#FF5A1F]/30 blur-3xl animate-ambient-float"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute top-12 -left-24 w-72 h-72 rounded-full bg-[#FF5A1F]/15 blur-3xl animate-ambient-float"
          style={{ animationDelay: '2.5s' }}
          aria-hidden="true"
        />

        {/* Animated Neural Connection Lines SVG */}
        <svg
          className="pointer-events-none absolute inset-0 w-full h-full opacity-35"
          viewBox="0 0 500 800"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M-20 180 C120 220, 200 120, 340 200 S480 340, 540 280"
            stroke="#FF5A1F"
            strokeWidth="1.2"
            className="animate-dash-flow"
          />
          <path
            d="M40 640 C160 540, 260 620, 420 500"
            stroke="#FF7A47"
            strokeWidth="1"
            className="animate-dash-flow"
            style={{ animationDuration: '8s' }}
          />
          <path
            d="M90 120 L210 260 L370 190 L430 390"
            stroke="rgba(255,255,255,0.22)"
            strokeWidth="1"
            className="animate-dash-flow"
            style={{ animationDuration: '10s' }}
          />
          <circle cx="210" cy="260" r="3.5" fill="#FF5A1F" className="animate-node-pulse" />
          <circle cx="370" cy="190" r="3" fill="#FF9A62" className="animate-node-pulse" style={{ animationDelay: '1.1s' }} />
          <circle cx="430" cy="390" r="3.5" fill="#FF5A1F" className="animate-node-pulse" style={{ animationDelay: '2s' }} />
        </svg>

        {/* Floating Particles */}
        <span className="pointer-events-none absolute top-[22%] right-[20%] w-1.5 h-1.5 rounded-full bg-[#FF5A1F] animate-drift-up" aria-hidden="true" />
        <span className="pointer-events-none absolute top-[38%] left-[18%] w-1 h-1 rounded-full bg-white/70 animate-drift-up" style={{ animationDelay: '1.4s' }} aria-hidden="true" />
        <span className="pointer-events-none absolute bottom-[34%] left-[32%] w-1.5 h-1.5 rounded-full bg-[#FF7A47] animate-drift-up" style={{ animationDelay: '2.8s' }} aria-hidden="true" />
        <span className="pointer-events-none absolute top-[15%] left-[55%] w-1 h-1 rounded-full bg-[#FF5A1F]/80 animate-drift-up" style={{ animationDelay: '3.6s' }} aria-hidden="true" />

        {/* Triple Orbital Rings + Radar Ping */}
        <div
          className="pointer-events-none absolute -bottom-36 -right-36 w-[520px] h-[520px] rounded-full border border-white/10 animate-slow-spin"
          style={{ animationDuration: '22s' }}
          aria-hidden="true"
        >
          <span className="absolute top-6 left-1/2 w-3 h-3 rounded-full bg-[#FF5A1F] shadow-[0_0_20px_#FF5A1F] animate-node-pulse" />
          <span className="absolute bottom-14 right-14 w-2 h-2 rounded-full bg-orange-300" />
        </div>
        <div
          className="pointer-events-none absolute -bottom-24 -right-24 w-[380px] h-[380px] rounded-full border border-[#FF5A1F]/20 animate-reverse-spin"
          style={{ animationDuration: '15s' }}
          aria-hidden="true"
        >
          <span className="absolute top-12 right-8 w-2.5 h-2.5 rounded-full bg-[#FF7A47] shadow-[0_0_16px_#FF7A47]" />
        </div>
        <div
          className="pointer-events-none absolute -bottom-10 -right-10 w-[230px] h-[230px] rounded-full border border-[#FF5A1F]/30 animate-ping-slow"
          aria-hidden="true"
        />

        <Link
          to="/"
          className="inline-flex items-center group w-fit relative z-10 animate-fade-slide-up"
        >
          <BrandLogo
            size="md"
            onDark
            className="transition-transform duration-200 group-hover:scale-[1.04]"
          />
        </Link>

        <div className="space-y-4 relative z-10">
          <h2 className="font-display text-3xl xl:text-4xl font-bold tracking-tight leading-[1.14] animate-fade-slide-up animate-delay-1">
            Reveal your brilliance with{' '}
            <span className="bg-gradient-to-r from-[#FF5A1F] via-[#FF9A62] to-[#FF5A1F] bg-clip-text text-transparent animate-text-shimmer">
              MYIQ.
            </span>
          </h2>
          <p className="text-sm text-stone-300 max-w-xs leading-relaxed animate-fade-slide-up animate-delay-2">
            Access your assessment history, domain analytics, and verified reports.
          </p>
        </div>

        <div className="text-xs text-stone-500 relative z-10 animate-fade-slide-up animate-delay-3">
          &copy; {new Date().getFullYear()} {name}
        </div>
      </aside>

      {/* Right Balanced Sign-In Workspace */}
      <main className="bg-[#F6F4F0] flex flex-col min-h-screen p-6 sm:p-10 lg:p-12">
        <div className="flex items-center justify-between animate-fade-slide-up">
          <Link to="/" className="lg:hidden inline-flex items-center">
            <BrandLogo size="sm" onDark />
          </Link>

          <Link
            to="/"
            className="group inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-stone-500 hover:text-[#111111] transition-colors ml-auto lg:ml-0"
          >
            <ArrowLeft className="w-4 h-4 transition-transform duration-150 group-hover:-translate-x-0.5" />
            Back to {name}
          </Link>
        </div>

        <div className="w-full max-w-[460px] mx-auto my-auto py-6">
          <div className="bg-white rounded-3xl border border-stone-200/90 shadow-[0_14px_40px_rgba(17,17,17,0.06)] p-7 sm:p-10 space-y-6 animate-fade-slide-up animate-delay-1 transition-shadow duration-300 hover:shadow-[0_20px_50px_rgba(17,17,17,0.09)]">
            <div className="animate-fade-slide-up animate-delay-1">
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#111111] tracking-tight">
                Welcome back
              </h1>
              <p className="text-sm text-stone-500 mt-1">
                Sign in to continue to your account.
              </p>
            </div>

            {error && (
              <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs font-medium text-red-700 animate-fade-slide-up">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="animate-fade-slide-up animate-delay-2">
                <label
                  htmlFor="login-email"
                  className="block text-xs font-semibold text-[#111111] mb-1.5"
                >
                  Email
                </label>
                <div className="relative group">
                  <Mail className="w-4 h-4 text-stone-400 group-focus-within:text-[#FF5A1F] transition-colors absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full h-11 pl-10 pr-4 rounded-xl bg-white border border-stone-200 text-sm text-[#111111] placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-[#FF5A1F]/20 focus:border-[#FF5A1F] transition-all duration-150"
                  />
                </div>
              </div>

              <div className="animate-fade-slide-up animate-delay-2">
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="login-password"
                    className="block text-xs font-semibold text-[#111111]"
                  >
                    Password
                  </label>
                  <Link
                    to="/forgot-password"
                    className="text-xs font-semibold text-[#FF5A1F] hover:text-[#E54810] transition-colors"
                  >
                    Forgot password?
                  </Link>
                </div>
                <div className="relative group">
                  <Lock className="w-4 h-4 text-stone-400 group-focus-within:text-[#FF5A1F] transition-colors absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full h-11 pl-10 pr-11 rounded-xl bg-white border border-stone-200 text-sm text-[#111111] placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-[#FF5A1F]/20 focus:border-[#FF5A1F] transition-all duration-150"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-lg text-stone-400 hover:text-[#111111] active:scale-95 transition-all cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="pt-1 animate-fade-slide-up animate-delay-3">
                <Button
                  type="submit"
                  variant="navy"
                  size="lg"
                  loading={submitting}
                  className="w-full group active:scale-[0.99] hover:!bg-[#FF5A1F]"
                >
                  Sign In
                  <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-1" />
                </Button>
              </div>
            </form>

            <p className="text-center text-xs text-stone-500 pt-1 animate-fade-slide-up animate-delay-3">
              Don&apos;t have an account?{' '}
              <Link
                to="/register"
                className="font-semibold text-[#FF5A1F] hover:text-[#E54810] transition-colors"
              >
                Create one
              </Link>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
