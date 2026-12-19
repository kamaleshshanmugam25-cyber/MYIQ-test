import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Lock } from 'lucide-react';
import api from '../services/api';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const [form, setForm] = useState({
    token: searchParams.get('token') || '',
    new_password: '',
    confirm_password: '',
  });
  const [status, setStatus] = useState({ loading: false, message: '', error: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ loading: true, message: '', error: '' });
    try {
      const { data } = await api.post('/auth/reset-password/', form);
      setStatus({ loading: false, message: data.message, error: '' });
    } catch (err) {
      setStatus({
        loading: false,
        message: '',
        error: err.response?.data?.detail || 'Reset failed. Check your token and password.',
      });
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
        <h1 className="font-display text-2xl font-bold text-[#111111]">Reset Password</h1>
        <p className="text-sm text-stone-600 mt-1 mb-6">
          Enter your reset token and choose a new password.
        </p>

        {status.message && (
          <div className="mb-4 rounded-xl bg-emerald-50 border border-emerald-200 p-3.5 text-xs text-emerald-800">
            {status.message}{' '}
            <Link to="/login" className="underline font-semibold">
              Sign in now
            </Link>
          </div>
        )}

        {status.error && (
          <div className="mb-4 rounded-xl bg-red-50 border border-red-200 p-3.5 text-xs text-red-700">
            {status.error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            required
            value={form.token}
            onChange={(e) => setForm({ ...form, token: e.target.value })}
            placeholder="Reset token"
            className="w-full px-4 py-2.5 rounded-xl border border-stone-200 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#FF5A1F]/20 focus:border-[#FF5A1F]"
          />
          <div className="relative">
            <Lock className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="password"
              required
              minLength={8}
              value={form.new_password}
              onChange={(e) => setForm({ ...form, new_password: e.target.value })}
              placeholder="New password (min 8 chars)"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF5A1F]/20 focus:border-[#FF5A1F]"
            />
          </div>
          <div className="relative">
            <Lock className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="password"
              required
              minLength={8}
              value={form.confirm_password}
              onChange={(e) => setForm({ ...form, confirm_password: e.target.value })}
              placeholder="Confirm new password"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF5A1F]/20 focus:border-[#FF5A1F]"
            />
          </div>
          <Button type="submit" variant="navy" size="lg" loading={status.loading} className="w-full hover:!bg-[#FF5A1F]">
            Update Password
          </Button>
        </form>
      </Card>
    </section>
  );
}
