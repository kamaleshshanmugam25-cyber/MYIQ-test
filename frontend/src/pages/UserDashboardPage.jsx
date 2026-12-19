import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Activity,
  ArrowUpRight,
  Award,
  BarChart3,
  Calendar,
  Code2,
  Download,
  ExternalLink,
  History,
  Lock,
  Mail,
  Plus,
  Shuffle,
  Trash2,
  User,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import CircularScore from '../components/ui/CircularScore';
import EmptyState from '../components/ui/EmptyState';
import { DashboardSkeleton } from '../components/ui/Skeleton';
import { CODING_PROBLEMS } from '../data/codingProblems';

const WORKSPACE_TABS = [
  { id: 'overview', label: 'Overview', icon: BarChart3 },
  { id: 'history', label: 'History', icon: History },
  { id: 'account', label: 'Account', icon: User },
];

export default function UserDashboardPage() {
  const { user, loading: authLoading, setUser, login, logout } = useAuth();
  const navigate = useNavigate();

  const [tab, setTab] = useState('overview');
  const [dashboard, setDashboard] = useState(null);
  const [history, setHistory] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);
  const [profileForm, setProfileForm] = useState({
    full_name: user?.full_name || '',
    phone_number: user?.phone_number || '',
    country: user?.profile?.country || '',
  });
  const [saving, setSaving] = useState(false);
  const [profileMsg, setProfileMsg] = useState({ type: '', text: '' });
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      api
        .get('/questions/categories/')
        .then(({ data }) => setCategories(data || []))
        .catch(() => {})
        .finally(() => setLoading(false));
      return;
    }

    setLoading(true);
    setProfileForm({
      full_name: user.full_name || '',
      phone_number: user.phone_number || '',
      country: user.profile?.country || '',
    });
    Promise.all([
      api.get('/dashboard/'),
      api.get('/dashboard/history/'),
      api.get('/questions/categories/'),
    ])
      .then(([dashRes, histRes, catRes]) => {
        setDashboard(dashRes.data);
        setHistory(histRes.data.results || histRes.data || []);
        setCategories(catRes.data || []);
      })
      .finally(() => setLoading(false));
  }, [authLoading, user]);

  const handleInlineLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    setLoggingIn(true);
    try {
      await login(loginForm.email, loginForm.password);
    } catch (err) {
      setLoginError(
        err.response?.data?.non_field_errors?.[0] ||
          err.response?.data?.detail ||
          'Invalid email or password.'
      );
    } finally {
      setLoggingIn(false);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    setProfileMsg({ type: '', text: '' });
    try {
      const { data } = await api.patch('/auth/me/', profileForm);
      setUser(data);
      setProfileMsg({ type: 'success', text: 'Profile updated successfully.' });
    } catch {
      setProfileMsg({ type: 'error', text: 'Failed to update profile.' });
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    setDeleting(true);
    try {
      await api.delete('/auth/me/');
      await logout();
      navigate('/');
    } finally {
      setDeleting(false);
    }
  };

  const handleDownloadCert = async (resultId) => {
    const response = await api.get(`/results/${resultId}/report/`, { responseType: 'blob' });
    const url = window.URL.createObjectURL(
      new Blob([response.data], { type: 'application/pdf' })
    );
    const a = document.createElement('a');
    a.href = url;
    a.download = `MYIQ-Certificate-${resultId.slice(0, 8)}.pdf`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  if (authLoading || loading) return <DashboardSkeleton />;

  if (!user) {
    return (
      <section className="py-10 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto animate-fade-slide-up">
        <div className="bg-white rounded-[2rem] border border-stone-200/90 shadow-[0_20px_50px_rgba(17,17,17,0.06)] overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          {/* Left Sign-In Form inside Dashboard */}
          <div className="lg:col-span-6 p-8 sm:p-10 space-y-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#FF5A1F] mb-1">
                Dashboard Access
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#111111]">
                Sign in to your workspace
              </h1>
              <p className="text-sm text-stone-500 mt-1">
                Log in right here to view your points, accuracy, history, and certificates.
              </p>
            </div>

            {loginError && (
              <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs font-medium text-red-700">
                {loginError}
              </div>
            )}

            <form onSubmit={handleInlineLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#111111] mb-1.5">Email</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={loginForm.email}
                    onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                    placeholder="name@example.com"
                    className="w-full h-11 pl-10 pr-4 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF5A1F]/20 focus:border-[#FF5A1F]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#111111] mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    value={loginForm.password}
                    onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                    placeholder="••••••••"
                    className="w-full h-11 pl-10 pr-4 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF5A1F]/20 focus:border-[#FF5A1F]"
                  />
                </div>
              </div>
              <Button
                type="submit"
                variant="navy"
                size="lg"
                loading={loggingIn}
                className="w-full hover:!bg-[#FF5A1F]"
              >
                Sign In to Dashboard
                <ArrowUpRight className="w-4 h-4" />
              </Button>
            </form>

            <p className="text-xs text-stone-500">
              Don&apos;t have an account?{' '}
              <Link to="/register" className="font-semibold text-[#FF5A1F] hover:underline">
                Create one
              </Link>
            </p>
          </div>

          {/* Right Quick Guest Assessments */}
          <div className="lg:col-span-6 bg-[#111111] text-white p-8 sm:p-10 flex flex-col justify-between space-y-6">
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#FF5A1F]">
                Instant Guest Access
              </p>
              <h2 className="font-display text-2xl font-bold">
                Or start an assessment right away
              </h2>
              <p className="text-sm text-stone-400">
                Practice any cognitive topic, random mix, or coding logic challenge without signing in.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {categories.slice(0, 6).map((cat) => (
                <Link
                  key={cat.id}
                  to={`/test?category=${cat.id}`}
                  className="rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 p-3 text-xs font-semibold text-white transition-colors"
                >
                  {cat.name}
                </Link>
              ))}
            </div>

            <div className="flex flex-wrap gap-2.5 pt-2">
              <Link
                to="/test?category=random"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-xs font-semibold bg-[#FF5A1F] hover:bg-[#E54810] text-white transition-colors"
              >
                <Shuffle className="w-3.5 h-3.5" />
                Random Assessment
              </Link>
              <Link
                to="/coding"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-xs font-semibold bg-white/10 hover:bg-white/20 text-white transition-colors"
              >
                <Code2 className="w-3.5 h-3.5 text-[#FF5A1F]" />
                Coding Logic
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const chartData = [...history]
    .reverse()
    .map((item, idx) => ({
      attempt: `#${idx + 1}`,
      percentage: Number(item.percentage_score),
    }));

  const avgPct = Number(dashboard?.average_percentage || 0);
  const assessmentPoints = history.reduce(
    (sum, item) => sum + Number(item.correct_answers || 0) * 10,
    0
  );
  let codingSolvedCount = 0;
  try {
    const solvedMap = JSON.parse(sessionStorage.getItem('myiq_coding_solved') || '{}');
    codingSolvedCount = Object.values(solvedMap).filter(Boolean).length;
  } catch {
    codingSolvedCount = 0;
  }
  const lastTopic =
    sessionStorage.getItem('myiq_last_topic') ||
    (history.length > 0 ? 'Random Mix' : 'Not started');

  return (
    <section className="py-8 sm:py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-7">
      {/* Obsidian Telemetry Hero Card */}
      <div className="relative overflow-hidden rounded-[2rem] bg-[#111111] text-white p-7 sm:p-10 shadow-[0_24px_60px_rgba(17,17,17,0.14)] animate-fade-slide-up">
        <div
          className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full bg-[#FF5A1F]/20 blur-3xl animate-ambient-float"
          aria-hidden="true"
        />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          {/* Left Greeting + Action */}
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/10 text-xs font-semibold text-[#FF8A5C]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#FF5A1F] animate-node-pulse" />
              Personal Workspace
            </div>

            <div>
              <h1 className="font-display text-3xl sm:text-4xl tracking-tight leading-tight">
                <span className="font-light text-stone-300">Welcome back, </span>
                <span className="font-extrabold text-white">{user?.full_name}</span>
              </h1>
              <p className="text-sm text-stone-400 mt-1.5 max-w-md">
                Track longitudinal cognitive performance, review sessions, and export verified PDF reports.
              </p>
            </div>

            <div className="pt-1 flex flex-wrap items-center gap-2.5">
              <Link
                to="/test"
                className="group inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold text-white bg-[#FF5A1F] hover:bg-[#E54810] transition-colors shadow-[0_8px_24px_rgba(255,90,31,0.3)]"
              >
                <Plus className="w-4 h-4" />
                New Assessment
                <ArrowUpRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
              <Link
                to="/coding"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full text-sm font-semibold text-white bg-white/10 hover:bg-white/20 border border-white/15 transition-colors"
              >
                <Code2 className="w-4 h-4 text-[#FF5A1F]" />
                Coding Logic
              </Link>
            </div>
          </div>

          {/* Right Integrated 4-Metric Strip (Coding, Accuracy, Points, Last Topic) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 shrink-0">
            <div className="rounded-2xl bg-white/[0.06] border border-white/10 p-4 flex flex-col justify-between min-w-[125px]">
              <span className="text-[11px] font-medium text-stone-400">Coding</span>
              <p className="font-display text-xl sm:text-2xl font-extrabold text-white mt-2 tabular-nums">
                {codingSolvedCount}
                <span className="text-xs font-normal text-stone-400">
                  /{CODING_PROBLEMS.length}
                </span>
              </p>
            </div>

            <div className="rounded-2xl bg-white/[0.06] border border-white/10 p-4 flex flex-col items-center justify-between min-w-[125px]">
              <span className="text-[11px] font-medium text-stone-400 self-start">Accuracy</span>
              <div className="mt-1">
                <CircularScore
                  value={avgPct}
                  max={100}
                  size={56}
                  strokeWidth={6}
                  label={`${Math.round(avgPct)}%`}
                  accentColor="#FF5A1F"
                  trackColor="rgba(255,255,255,0.12)"
                  dark
                />
              </div>
            </div>

            <div className="rounded-2xl bg-white/[0.06] border border-white/10 p-4 flex flex-col justify-between min-w-[125px]">
              <span className="text-[11px] font-medium text-stone-400">Points</span>
              <p className="font-display text-xl sm:text-2xl font-extrabold text-[#FF5A1F] mt-2 tabular-nums">
                {assessmentPoints}
                <span className="text-xs font-normal text-stone-400 ml-1">pts</span>
              </p>
            </div>

            <div className="rounded-2xl bg-white/[0.06] border border-white/10 p-4 flex flex-col justify-between min-w-[125px]">
              <span className="text-[11px] font-medium text-stone-400">Last Topic</span>
              <p className="font-display text-sm sm:text-base font-bold text-white mt-2 leading-snug line-clamp-2">
                {lastTopic}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Segmented Workspace Navigation */}
      <div className="flex items-center justify-between flex-wrap gap-3 animate-fade-slide-up animate-delay-1">
        <div className="inline-flex items-center gap-1 bg-white p-1.5 rounded-full border border-stone-200/90 shadow-2xs">
          {WORKSPACE_TABS.map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  active
                    ? 'bg-[#111111] text-white shadow-2xs'
                    : 'text-stone-600 hover:text-[#111111]'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${active ? 'text-[#FF5A1F]' : 'text-stone-400'}`} />
                {t.label}
                {t.id === 'history' && history.length > 0 && (
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] tabular-nums ${
                      active ? 'bg-white/15 text-white' : 'bg-stone-100 text-stone-600'
                    }`}
                  >
                    {history.length}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* OVERVIEW TAB */}
      {tab === 'overview' && (
        <div className="space-y-6 animate-fade-slide-up">
          {/* Quick Topic & Random Assessment Launcher */}
          <div className="bg-white rounded-3xl border border-stone-200/90 p-6 sm:p-7 shadow-2xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-lg font-bold text-[#111111]">
                  Start by Topic or Random Mix
                </h2>
                <p className="text-xs text-stone-500">
                  Choose a focused cognitive domain or take a randomized full-spectrum session
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  to="/coding"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold bg-[#FF5A1F] hover:bg-[#E54810] text-white transition-colors"
                >
                  <Code2 className="w-3.5 h-3.5" />
                  Coding Logic Assessment
                </Link>
                <Link
                  to="/test?category=random"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold bg-[#111111] hover:bg-stone-800 text-white transition-colors"
                >
                  <Shuffle className="w-3.5 h-3.5" />
                  Random Assessment
                </Link>
              </div>
            </div>

            {categories.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                {categories.map((cat) => (
                  <Link
                    key={cat.id}
                    to={`/test?category=${cat.id}`}
                    className="group rounded-2xl bg-[#FAF9F6] hover:bg-[#111111] border border-stone-300/90 hover:border-[#111111] p-4 flex flex-col justify-between gap-2.5 shadow-2xs transition-all duration-150"
                  >
                    <span className="font-display text-xs font-bold text-[#111111] group-hover:text-white transition-colors">
                      {cat.name}
                    </span>
                    <span className="text-[11px] font-medium text-stone-600 group-hover:text-stone-300 inline-flex items-center justify-between">
                      <span>{cat.question_count || 0} items</span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-[#FF5A1F]" />
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white rounded-3xl border border-stone-200/90 p-6 sm:p-8 shadow-2xs">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="font-display text-lg font-bold text-[#111111]">
                  Performance Trend
                </h2>
                <p className="text-xs text-stone-500">Accuracy (%) across completed sessions</p>
              </div>
              <Activity className="w-4 h-4 text-[#FF5A1F]" />
            </div>

            {chartData.length > 0 ? (
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -18, bottom: 0 }}>
                    <defs>
                      <linearGradient id="myiqOrangeTrend" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#FF5A1F" stopOpacity={0.25} />
                        <stop offset="95%" stopColor="#FF5A1F" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" vertical={false} />
                    <XAxis
                      dataKey="attempt"
                      tick={{ fontSize: 12, fill: '#78716C' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      domain={[0, 100]}
                      tick={{ fontSize: 12, fill: '#78716C' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        borderRadius: '12px',
                        border: '1px solid #E7E5E4',
                        fontSize: '12px',
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="percentage"
                      stroke="#FF5A1F"
                      fill="url(#myiqOrangeTrend)"
                      strokeWidth={2.5}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <EmptyState
                icon={Activity}
                title="No performance data yet"
                description="Complete your first timed assessment to visualize your accuracy trend."
                actionLabel="Start Assessment"
                actionTo="/test"
              />
            )}
          </div>

          <div className="lg:col-span-5 bg-white rounded-3xl border border-stone-200/90 p-6 sm:p-8 shadow-2xs space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display text-lg font-bold text-[#111111]">
                  Verified Certificates
                </h2>
                <p className="text-xs text-stone-500">Downloadable PDF reports</p>
              </div>
              <Award className="w-4 h-4 text-[#FF5A1F]" />
            </div>

            {dashboard?.certificates?.length ? (
              <div className="space-y-3">
                {dashboard.certificates.map((cert) => (
                  <div
                    key={cert.id}
                    className="rounded-2xl bg-[#F6F4F0] border border-stone-200/80 p-4 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-mono font-semibold text-[#111111] truncate">
                        {cert.verification_code}
                      </p>
                      <p className="text-xs text-stone-500 mt-0.5">
                        Issued {new Date(cert.issued_at).toLocaleDateString()}
                      </p>
                    </div>
                    <Button
                      variant="navy"
                      size="sm"
                      onClick={() => handleDownloadCert(cert.result_id)}
                      className="hover:!bg-[#FF5A1F]"
                    >
                      <Download className="w-3.5 h-3.5" />
                      PDF
                    </Button>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState
                icon={Award}
                title="No certificates issued"
                description="Download a PDF report from any completed result to generate a verified certificate."
              />
            )}
          </div>
          </div>
        </div>
      )}

      {/* HISTORY TAB */}
      {tab === 'history' && (
        <div className="bg-white rounded-3xl border border-stone-200/90 p-6 sm:p-8 shadow-2xs animate-fade-slide-up">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="font-display text-lg font-bold text-[#111111]">Assessment History</h2>
              <p className="text-xs text-stone-500">All completed cognitive sessions</p>
            </div>
            {history.length > 0 && <Badge tone="primary">{history.length} completed</Badge>}
          </div>

          {history.length ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="border-b border-stone-200 text-xs uppercase tracking-wider text-stone-500">
                    <th className="py-3 pr-4 font-semibold">Date</th>
                    <th className="py-3 pr-4 font-semibold">Raw Score</th>
                    <th className="py-3 pr-4 font-semibold">Accuracy</th>
                    <th className="py-3 pr-4 font-semibold">Time Taken</th>
                    <th className="py-3 text-right font-semibold">Report</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {history.map((item) => (
                    <tr key={item.id} className="hover:bg-[#F6F4F0]/70 transition-colors">
                      <td className="py-3.5 pr-4 text-stone-700 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="w-4 h-4 text-stone-400" />
                          {new Date(item.created_at).toLocaleDateString()}
                        </span>
                      </td>
                      <td className="py-3.5 pr-4 font-semibold text-[#111111] tabular-nums">
                        {item.correct_answers} / {item.total_questions}
                      </td>
                      <td className="py-3.5 pr-4 tabular-nums">
                        <Badge tone="primary">{item.percentage_score}%</Badge>
                      </td>
                      <td className="py-3.5 pr-4 text-stone-600 tabular-nums">
                        {Math.floor(item.completion_time_seconds / 60)}m{' '}
                        {String(item.completion_time_seconds % 60).padStart(2, '0')}s
                      </td>
                      <td className="py-3.5 text-right">
                        <Link
                          to={`/results/${item.id}`}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#FF5A1F] hover:text-[#E54810]"
                        >
                          View Report
                          <ExternalLink className="w-3.5 h-3.5" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState
              icon={BarChart3}
              title="No assessments taken yet"
              description="Take your first 9-minute cognitive assessment to unlock your performance history."
              actionLabel="Start First Assessment"
              actionTo="/test"
            />
          )}
        </div>
      )}

      {/* ACCOUNT TAB */}
      {tab === 'account' && (
        <div className="bg-white rounded-3xl border border-stone-200/90 p-6 sm:p-8 shadow-2xs animate-fade-slide-up">
          <div className="flex items-center gap-2.5 mb-6">
            <div className="w-9 h-9 rounded-xl bg-[#FFF3EE] text-[#FF5A1F] flex items-center justify-center">
              <User className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-[#111111]">Account Details</h2>
              <p className="text-xs text-stone-500">Update your personal profile information</p>
            </div>
          </div>

          {profileMsg.text && (
            <div
              className={`mb-5 rounded-xl border px-4 py-2.5 text-xs font-medium ${
                profileMsg.type === 'error'
                  ? 'bg-red-50 border-red-200 text-red-700'
                  : 'bg-emerald-50 border-emerald-200 text-emerald-800'
              }`}
            >
              {profileMsg.text}
            </div>
          )}

          <form onSubmit={handleSaveProfile} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#111111] mb-1.5">Full Name</label>
              <input
                type="text"
                value={profileForm.full_name}
                onChange={(e) => setProfileForm({ ...profileForm, full_name: e.target.value })}
                placeholder="Full Name"
                className="w-full h-11 px-3.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF5A1F]/20 focus:border-[#FF5A1F]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#111111] mb-1.5">
                Phone Number
              </label>
              <input
                type="tel"
                value={profileForm.phone_number}
                onChange={(e) => setProfileForm({ ...profileForm, phone_number: e.target.value })}
                placeholder="Phone Number"
                className="w-full h-11 px-3.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF5A1F]/20 focus:border-[#FF5A1F]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#111111] mb-1.5">Country</label>
              <input
                type="text"
                value={profileForm.country}
                onChange={(e) => setProfileForm({ ...profileForm, country: e.target.value })}
                placeholder="Country"
                className="w-full h-11 px-3.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF5A1F]/20 focus:border-[#FF5A1F]"
              />
            </div>
            <div className="sm:col-span-3 flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-stone-100 mt-2">
              <Button
                type="submit"
                variant="navy"
                loading={saving}
                className="hover:!bg-[#FF5A1F]"
              >
                Save Changes
              </Button>
              <Button
                type="button"
                variant="danger"
                size="sm"
                onClick={() => setDeleteModalOpen(true)}
              >
                <Trash2 className="w-4 h-4" />
                Delete Account
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#111111]/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 border border-stone-200 shadow-2xl space-y-4 animate-fade-slide-up">
            <h3 className="font-display text-lg font-bold text-[#111111]">
              Delete Account Permanently?
            </h3>
            <p className="text-sm text-stone-600 leading-relaxed">
              This action permanently removes your profile, assessment history, and certificates. This cannot be undone.
            </p>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <Button variant="secondary" onClick={() => setDeleteModalOpen(false)}>
                Cancel
              </Button>
              <Button variant="danger" loading={deleting} onClick={handleDeleteAccount}>
                Delete Forever
              </Button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
