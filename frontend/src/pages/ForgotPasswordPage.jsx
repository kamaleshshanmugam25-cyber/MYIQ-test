import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Mail } from 'lucide-react';
import api from '../services/api';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState({ loading: false, message: '', token: '', error: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ loading: true, message: '', token: '', error: '' });
    try {
      const { data } = await api.post('/auth/forgot-password/', { email });
      setStatus({
        loading: false,
        message: data.message,
        token: data.reset_token || '',
        error: '',
      });
    } catch {
      setStatus({ loading: false, message: '', token: '', error: 'Failed to process request.' });
    }
  };

  return (
    <section className="py-16 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
      <Card padding="p-8" className="max-w-md w-full rounded-3xl">
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FF5A1F] mb-5"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Sign In
        </Link>
        <h1 className="font-display text-2xl font-bold text-[#111111]">Forgot Password</h1>
        <p className="text-sm text-stone-600 mt-1 mb-6">
          Enter your registered email to request a password reset token.
        </p>

        {status.message && (
          <div className="mb-4 rounded-xl bg-emerald-50 border border-emerald-200 p-3.5 text-xs text-emerald-800 space-y-2">
            <p>{status.message}</p>
            {status.token && (
              <p className="font-mono break-all">
                Dev Reset Token: <strong>{status.token}</strong>{' '}
                <Link
                  to={`/reset-password?token=${status.token}`}
                  className="underline font-sans font-semibold"
                >
                  Reset Now
                </Link>
              </p>
            )}
          </div>
        )}

        {status.error && (
          <div className="mb-4 rounded-xl bg-red-50 border border-red-200 p-3.5 text-xs text-red-700">
            {status.error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <Mail className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF5A1F]/20 focus:border-[#FF5A1F]"
            />
          </div>
          <Button type="submit" variant="navy" size="lg" loading={status.loading} className="w-full hover:!bg-[#FF5A1F]">
            Request Reset
          </Button>
        </form>
      </Card>
    </section>
  );
}
