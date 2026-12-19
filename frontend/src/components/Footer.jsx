import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { useBrand } from '../context/BrandContext';
import BrandLogo from './ui/BrandLogo';

const FOOTER_LINKS = [
  { label: 'About', to: '/about' },
  { label: 'Contact', to: '/contact' },
  { label: 'Privacy Policy', to: '/privacy' },
  { label: 'Terms & Conditions', to: '/terms' },
  { label: 'Refund Policy', to: '/refund-policy' },
  { label: 'Disclaimer', to: '/disclaimer' },
];

export default function Footer() {
  const { name, tagline } = useBrand();
  const year = new Date().getFullYear();

  return (
    <footer className="bg-[#111111] text-stone-300 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          <div className="md:col-span-5 space-y-3.5">
            <Link to="/" className="inline-flex items-center">
              <BrandLogo size="sm" onDark />
            </Link>
            <p className="text-sm text-stone-400 max-w-sm leading-relaxed">
              {tagline}. Structured cognitive reasoning assessments engineered for clarity, speed, and transparent performance analytics.
            </p>
            <div className="inline-flex items-center gap-2 text-xs text-stone-400 pt-1">
              <ShieldCheck className="w-4 h-4 text-[#FF5A1F]" />
              <span>Non-clinical cognitive assessment platform</span>
            </div>
          </div>

          <div className="md:col-span-7">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-400 mb-4">
              Platform &amp; Legal
            </h3>
            <ul className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm">
              {FOOTER_LINKS.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="text-stone-300 hover:text-[#FF5A1F] transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-400">
          <p>&copy; {year} {name}. All rights reserved.</p>
          <p className="text-center sm:text-right">
            Results provide personal cognitive insight for educational purposes only, not a clinical diagnosis.
          </p>
        </div>
      </div>
    </footer>
  );
}
