import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowUpRight, LayoutDashboard, LogOut, Menu, Shield, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import BrandLogo from './ui/BrandLogo';

const NAV_LINKS = [
  { label: 'Home', to: '/#home', hash: 'home' },
  { label: 'Domains', to: '/#domains', hash: 'domains' },
  { label: 'How It Works', to: '/#how-it-works', hash: 'how-it-works' },
  { label: 'FAQ', to: '/#faq', hash: 'faq' },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeHash, setActiveHash] = useState('home');
  const location = useLocation();
  const navigate = useNavigate();

  const handleSectionClick = (e, hash) => {
    e.preventDefault();
    setActiveHash(hash);
    setMobileOpen(false);

    if (location.pathname !== '/') {
      navigate('/');
      setTimeout(() => {
        if (hash === 'home') {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
          document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth' });
        }
      }, 100);
      return;
    }

    if (hash === 'home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleLogout = async () => {
    setMobileOpen(false);
    await logout();
    navigate('/');
  };

  return (
    <div className="sticky top-0 z-50 pt-3 px-4 sm:px-6 lg:px-8 pointer-events-none">
      <header className="pointer-events-auto max-w-6xl mx-auto rounded-full bg-white/85 backdrop-blur-xl border border-stone-200/90 shadow-[0_8px_30px_rgba(17,17,17,0.06)]">
        <div className="px-3.5 sm:px-5 h-14 flex items-center justify-between gap-4">
          <Link
            to="/"
            onClick={(e) => handleSectionClick(e, 'home')}
            className="flex items-center gap-2 shrink-0 pl-1"
          >
            <BrandLogo size="sm" />
            <span className="md:hidden font-display text-base font-extrabold tracking-tight text-[#111111]">
              MYIQ
            </span>
          </Link>

          {/* Segmented Pill Nav */}
          <nav
            className="hidden md:flex items-center gap-1 bg-[#F6F4F0] p-1 rounded-full border border-stone-200/60"
            aria-label="Main navigation"
          >
            {NAV_LINKS.map((item) => {
              const isActive = location.pathname === '/' && activeHash === item.hash;
              return (
                <a
                  key={item.hash}
                  href={item.to}
                  onClick={(e) => handleSectionClick(e, item.hash)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all duration-150 ${
                    isActive
                      ? 'bg-white text-[#111111] shadow-2xs'
                      : 'text-stone-600 hover:text-[#111111]'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          {/* Right Actions */}
          <div className="hidden md:flex items-center gap-2 shrink-0">
            {user ? (
              <>
                <Link
                  to="/dashboard"
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-[#111111] hover:bg-[#F6F4F0] rounded-full transition-colors"
                >
                  <LayoutDashboard className="w-3.5 h-3.5 text-stone-500" />
                  Dashboard
                </Link>
                {user.is_staff && (
                  <Link
                    to="/admin"
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-[#FF5A1F] bg-[#FFF3EE] hover:bg-orange-100/80 rounded-full transition-colors"
                  >
                    <Shield className="w-3.5 h-3.5" />
                    Admin
                  </Link>
                )}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center justify-center w-8 h-8 text-stone-500 hover:text-red-600 rounded-full hover:bg-[#F6F4F0] transition-colors cursor-pointer"
                  title="Sign out"
                  aria-label="Sign out"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </>
            ) : (
              <Link
                to="/login"
                className="px-3.5 py-1.5 text-xs font-semibold text-stone-700 hover:text-[#111111] rounded-full hover:bg-[#F6F4F0] transition-colors"
              >
                Sign In
              </Link>
            )}
            <Link
              to="/test"
              className="group inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#FF5A1F] hover:bg-[#111111] rounded-full shadow-2xs transition-colors duration-200"
            >
              Start Test
              <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>

          {/* Mobile Quick Actions + Toggle */}
          <div className="md:hidden flex items-center gap-2">
            <Link
              to="/test"
              onClick={() => setMobileOpen(false)}
              className="inline-flex items-center gap-1 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#FF5A1F] hover:bg-[#111111] rounded-full shadow-2xs transition-colors"
            >
              Start Test
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="p-2 rounded-full text-stone-700 hover:text-[#111111] hover:bg-[#F6F4F0] transition-colors cursor-pointer"
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Floating Drawer */}
      {mobileOpen && (
        <div className="pointer-events-auto md:hidden mt-2 max-w-6xl mx-auto rounded-3xl border border-stone-200/90 bg-white/95 backdrop-blur-xl p-4 space-y-1.5 shadow-xl animate-fade-slide-up">
          {NAV_LINKS.map((item) => (
            <a
              key={item.hash}
              href={item.to}
              onClick={(e) => handleSectionClick(e, item.hash)}
              className="block px-4 py-2.5 rounded-2xl text-sm font-medium text-stone-700 hover:bg-[#F6F4F0] hover:text-[#FF5A1F]"
            >
              {item.label}
            </a>
          ))}
          <div className="pt-3 mt-2 border-t border-stone-200/80 flex flex-col gap-2">
            {user ? (
              <>
                <Link
                  to="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="w-full text-center px-4 py-2.5 rounded-full text-sm font-semibold text-[#111111] border border-stone-300 bg-white"
                >
                  Dashboard
                </Link>
                {user.is_staff && (
                  <Link
                    to="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="w-full text-center px-4 py-2.5 rounded-full text-sm font-semibold text-[#FF5A1F] border border-orange-200 bg-[#FFF3EE]"
                  >
                    Admin Console
                  </Link>
                )}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full text-center px-4 py-2.5 rounded-full text-sm font-semibold text-red-600 border border-red-200 bg-white cursor-pointer"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="w-full text-center px-4 py-2.5 rounded-full text-sm font-semibold text-[#111111] border border-stone-300 bg-white"
              >
                Sign In
              </Link>
            )}
            <Link
              to="/test"
              onClick={() => setMobileOpen(false)}
              className="w-full text-center px-4 py-2.5 rounded-full text-sm font-semibold text-white bg-[#FF5A1F] hover:bg-[#111111]"
            >
              Start Test
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
