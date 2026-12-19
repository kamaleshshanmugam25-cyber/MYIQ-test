import { useEffect, useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  BarChart3,
  CheckCircle2,
  CreditCard,
  Globe,
  HelpCircle,
  Plus,
  Search,
  Settings,
  Shield,
  Trash2,
  Upload,
  Users,
} from 'lucide-react';
import api from '../services/api';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import EmptyState from '../components/ui/EmptyState';
import { DashboardSkeleton } from '../components/ui/Skeleton';

const TABS = [
  { id: 'overview', label: 'Overview', icon: BarChart3 },
  { id: 'questions', label: 'Questions', icon: HelpCircle },
  { id: 'users', label: 'Users', icon: Users },
  { id: 'payments', label: 'Tests & Payments', icon: CreditCard },
  { id: 'website', label: 'Website & FAQs', icon: Globe },
];

export default function AdminDashboardPage() {
  const [tab, setTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [overview, setOverview] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [questionQuery, setQuestionQuery] = useState('');
  const [categories, setCategories] = useState([]);
  const [users, setUsers] = useState([]);
  const [userSearch, setUserSearch] = useState('');
  const [testConfig, setTestConfig] = useState({
    total_questions: 31,
    duration_minutes: 9,
    allow_guest_test: true,
  });
  const [payments, setPayments] = useState([]);
  const [settings, setSettings] = useState({});
  const [faqs, setFaqs] = useState([]);

  const [newQ, setNewQ] = useState({
    category: '',
    difficulty: 'medium',
    question_text: '',
    explanation: '',
    options: [
      { option_text: '', is_correct: true, display_order: 1 },
      { option_text: '', is_correct: false, display_order: 2 },
      { option_text: '', is_correct: false, display_order: 3 },
      { option_text: '', is_correct: false, display_order: 4 },
    ],
  });
  const [newFaq, setNewFaq] = useState({ question: '', answer: '', display_order: 1 });
  const [msg, setMsg] = useState('');

  const loadAll = async () => {
    setLoading(true);
    try {
      const [ov, qs, cats, us, tc, pays, st, fq] = await Promise.all([
        api.get('/admin/dashboard/'),
        api.get('/admin/questions/'),
        api.get('/questions/categories/'),
        api.get('/admin/users/'),
        api.get('/admin/test-config/'),
        api.get('/admin/payments/'),
        api.get('/admin/settings/'),
        api.get('/admin/faqs/'),
      ]);
      setOverview(ov.data);
      setQuestions(qs.data.results || qs.data || []);
      setCategories(cats.data || []);
      if (cats.data?.length && !newQ.category) {
        setNewQ((prev) => ({ ...prev, category: cats.data[0].id }));
      }
      setUsers(us.data || []);
      setTestConfig(tc.data);
      setPayments(pays.data || []);
      setSettings(st.data);
      setFaqs(fq.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const flash = (text) => {
    setMsg(text);
    setTimeout(() => setMsg(''), 3500);
  };

  const handleCreateQuestion = async (e) => {
    e.preventDefault();
    await api.post('/admin/questions/', newQ);
    flash('Question added to bank.');
    setNewQ((prev) => ({
      ...prev,
      question_text: '',
      explanation: '',
      options: prev.options.map((o, i) => ({ ...o, option_text: '', is_correct: i === 0 })),
    }));
    loadAll();
  };

  const handleDeleteQuestion = async (id) => {
    await api.delete(`/admin/questions/${id}/`);
    flash('Question deleted.');
    loadAll();
  };

  const handleCSVUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('file', file);
    const { data } = await api.post('/admin/questions/import-csv/', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    flash(`Imported ${data.imported} questions from CSV.`);
    loadAll();
  };

  const handleSearchUsers = async (e) => {
    e.preventDefault();
    const { data } = await api.get(`/admin/users/?search=${encodeURIComponent(userSearch)}`);
    setUsers(data);
  };

  const handleToggleUserActive = async (u) => {
    await api.patch(`/admin/users/${u.id}/`, { is_active: !u.is_active });
    flash(`Updated user ${u.email}.`);
    loadAll();
  };

  const handleSaveTestConfig = async (e) => {
    e.preventDefault();
    await api.patch('/admin/test-config/', testConfig);
    flash('Assessment configuration saved.');
  };

  const handleRefund = async (paymentId) => {
    await api.post(`/admin/payments/${paymentId}/refund/`);
    flash('Payment marked as refunded.');
    loadAll();
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    await api.patch('/admin/settings/', {
      brand_name: settings.brand_name,
      tagline: settings.tagline,
      hero_headline: settings.hero_headline,
      hero_description: settings.hero_description,
      certificate_is_paid: settings.certificate_is_paid,
      certificate_price_usd: settings.certificate_price_usd,
      certificate_price_inr: settings.certificate_price_inr,
    });
    flash('Website settings updated.');
  };

  const handleAddFaq = async (e) => {
    e.preventDefault();
    await api.post('/admin/faqs/', newFaq);
    setNewFaq({ question: '', answer: '', display_order: faqs.length + 1 });
    flash('FAQ added.');
    loadAll();
  };

  const handleDeleteFaq = async (id) => {
    await api.delete(`/admin/faqs/${id}/`);
    flash('FAQ deleted.');
    loadAll();
  };

  const filteredQuestions = useMemo(() => {
    if (!questionQuery.trim()) return questions;
    const q = questionQuery.toLowerCase();
    return questions.filter(
      (item) =>
        item.question_text?.toLowerCase().includes(q) ||
        item.category_name?.toLowerCase().includes(q)
    );
  }, [questions, questionQuery]);

  const overviewChartData = useMemo(() => {
    if (!overview) return [];
    return [
      { name: 'Users', count: Number(overview.total_users || 0) },
      { name: 'Assessments', count: Number(overview.total_assessments || 0) },
      { name: 'Completed', count: Number(overview.completed_tests || 0) },
      { name: 'Incomplete', count: Number(overview.incomplete_tests || 0) },
    ];
  }, [overview]);

  if (loading) return <DashboardSkeleton />;

  return (
    <section className="py-8 sm:py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#FF5A1F]">
            <Shield className="w-3.5 h-3.5" />
            Administration
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#111111]">
            Admin Control Center
          </h1>
          <p className="text-sm text-slate-600">
            Manage question banks, user accounts, assessment rules, payments, and site content.
          </p>
        </div>

        {msg && (
          <div className="inline-flex items-center gap-2 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs font-semibold text-emerald-800">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            {msg}
          </div>
        )}
      </div>

      {/* Layout: Sidebar + Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <aside className="lg:col-span-3">
          <Card padding="p-2">
            <nav className="flex lg:flex-col gap-1 overflow-x-auto" aria-label="Admin sections">
              {TABS.map((t) => {
                const Icon = t.icon;
                const active = tab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTab(t.id)}
                    className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#111111] text-white'
                        : 'text-slate-600 hover:text-[#111111] hover:bg-[#F6F4F0]'
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${active ? 'text-[#FF5A1F]' : 'text-slate-400'}`} />
                    {t.label}
                  </button>
                );
              })}
            </nav>
          </Card>
        </aside>

        <div className="lg:col-span-9 space-y-6">
          {/* OVERVIEW */}
          {tab === 'overview' && overview && (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-4">
                <Card padding="p-4 sm:p-5">
                  <p className="text-xs text-slate-500">Total Users</p>
                  <p className="font-display text-2xl font-bold text-[#111111] mt-1 tabular-nums">
                    {overview.total_users}
                  </p>
                </Card>
                <Card padding="p-4 sm:p-5">
                  <p className="text-xs text-slate-500">Assessments</p>
                  <p className="font-display text-2xl font-bold text-[#111111] mt-1 tabular-nums">
                    {overview.total_assessments}
                  </p>
                </Card>
                <Card padding="p-4 sm:p-5">
                  <p className="text-xs text-slate-500">Completed</p>
                  <p className="font-display text-2xl font-bold text-emerald-600 mt-1 tabular-nums">
                    {overview.completed_tests}
                  </p>
                </Card>
                <Card padding="p-4 sm:p-5">
                  <p className="text-xs text-slate-500">Incomplete</p>
                  <p className="font-display text-2xl font-bold text-amber-600 mt-1 tabular-nums">
                    {overview.incomplete_tests}
                  </p>
                </Card>
                <Card padding="p-4 sm:p-5" className="col-span-2 sm:col-span-1">
                  <p className="text-xs text-slate-500">Revenue</p>
                  <p className="font-display text-2xl font-bold text-[#FF5A1F] mt-1 tabular-nums">
                    ${overview.revenue}
                  </p>
                </Card>
              </div>

              <Card>
                <h2 className="font-display text-base font-bold text-[#111111] mb-4">
                  Platform Volume Summary
                </h2>
                <div className="h-60 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={overviewChartData} margin={{ top: 5, right: 10, left: -18, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                      <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                      <Tooltip />
                      <Bar dataKey="count" fill="#FF5A1F" radius={[6, 6, 0, 0]} maxBarSize={48} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </Card>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                  <h2 className="font-display text-base font-bold text-[#111111] mb-3">
                    Recent Registrations
                  </h2>
                  {overview.recent_registrations?.length ? (
                    <div className="divide-y divide-slate-100 text-sm">
                      {overview.recent_registrations.map((u) => (
                        <div key={u.id} className="flex items-center justify-between py-2.5 gap-3">
                          <span className="font-medium text-[#111111] truncate">{u.full_name}</span>
                          <span className="text-xs text-slate-500 truncate">{u.email}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-slate-500">No recent registrations.</p>
                  )}
                </Card>

                <Card>
                  <h2 className="font-display text-base font-bold text-[#111111] mb-3">
                    Recent Assessments
                  </h2>
                  {overview.recent_assessments?.length ? (
                    <div className="divide-y divide-slate-100 text-sm">
                      {overview.recent_assessments.map((a) => (
                        <div key={a.id} className="flex items-center justify-between py-2.5 gap-3">
                          <span className="text-slate-600 truncate">{a.user_email}</span>
                          <Badge tone="primary" className="tabular-nums shrink-0">
                            {a.raw_score} ({a.percentage_score}%)
                          </Badge>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-slate-500">No recent assessments.</p>
                  )}
                </Card>
              </div>
            </>
          )}

          {/* QUESTIONS */}
          {tab === 'questions' && (
            <div className="space-y-6">
              <Card className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display text-lg font-bold text-[#111111]">
                      Add New Question
                    </h2>
                    <p className="text-xs text-slate-500">Create a single item or bulk-import via CSV</p>
                  </div>
                  <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#F6F4F0] border border-slate-200 hover:bg-slate-100 text-[#111111] cursor-pointer transition-colors">
                    <Upload className="w-4 h-4 text-[#FF5A1F]" />
                    Bulk Import CSV
                    <input type="file" accept=".csv" onChange={handleCSVUpload} className="hidden" />
                  </label>
                </div>

                <form onSubmit={handleCreateQuestion} className="space-y-3.5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <select
                      value={newQ.category}
                      onChange={(e) => setNewQ({ ...newQ, category: Number(e.target.value) })}
                      className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#FF5A1F]/20 focus:border-[#FF5A1F]"
                    >
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                    <select
                      value={newQ.difficulty}
                      onChange={(e) => setNewQ({ ...newQ, difficulty: e.target.value })}
                      className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#FF5A1F]/20 focus:border-[#FF5A1F]"
                    >
                      <option value="easy">Easy</option>
                      <option value="medium">Medium</option>
                      <option value="hard">Hard</option>
                    </select>
                  </div>

                  <textarea
                    required
                    rows={2}
                    value={newQ.question_text}
                    onChange={(e) => setNewQ({ ...newQ, question_text: e.target.value })}
                    placeholder="Question prompt..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF5A1F]/20 focus:border-[#FF5A1F]"
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {newQ.options.map((opt, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <input
                          type="radio"
                          name="correctOpt"
                          checked={opt.is_correct}
                          onChange={() =>
                            setNewQ({
                              ...newQ,
                              options: newQ.options.map((o, i) => ({
                                ...o,
                                is_correct: i === idx,
                              })),
                            })
                          }
                          aria-label={`Mark option ${idx + 1} correct`}
                        />
                        <input
                          type="text"
                          required
                          value={opt.option_text}
                          onChange={(e) =>
                            setNewQ({
                              ...newQ,
                              options: newQ.options.map((o, i) =>
                                i === idx ? { ...o, option_text: e.target.value } : o
                              ),
                            })
                          }
                          placeholder={`Option ${String.fromCharCode(65 + idx)}`}
                          className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF5A1F]/20 focus:border-[#FF5A1F]"
                        />
                      </div>
                    ))}
                  </div>

                  <Button type="submit" variant="primary">
                    <Plus className="w-4 h-4" />
                    Add Question
                  </Button>
                </form>
              </Card>

              <Card className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <h2 className="font-display text-lg font-bold text-[#111111]">
                    Question Bank ({filteredQuestions.length})
                  </h2>
                  <div className="relative w-full sm:w-64">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={questionQuery}
                      onChange={(e) => setQuestionQuery(e.target.value)}
                      placeholder="Filter questions..."
                      className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#FF5A1F]/20 focus:border-[#FF5A1F]"
                    />
                  </div>
                </div>

                {filteredQuestions.length ? (
                  <div className="space-y-2.5">
                    {filteredQuestions.map((q) => (
                      <div
                        key={q.id}
                        className="flex items-start justify-between gap-4 p-4 rounded-2xl border border-slate-200/80 bg-[#F6F4F0]/60"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <Badge tone="primary">{q.category_name}</Badge>
                            <Badge tone="neutral">{q.difficulty}</Badge>
                          </div>
                          <p className="text-sm font-medium text-[#111111]">{q.question_text}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteQuestion(q.id)}
                          className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                          aria-label="Delete question"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <EmptyState
                    icon={HelpCircle}
                    title="No matching questions"
                    description="Try clearing your search filter or add a new question above."
                  />
                )}
              </Card>
            </div>
          )}

          {/* USERS */}
          {tab === 'users' && (
            <Card className="space-y-4">
              <form onSubmit={handleSearchUsers} className="flex gap-2">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    placeholder="Search by email, name, or phone..."
                    className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF5A1F]/20 focus:border-[#FF5A1F]"
                  />
                </div>
                <Button type="submit" variant="navy">
                  Search
                </Button>
              </form>

              {users.length ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead>
                      <tr className="border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
                        <th className="py-2.5 pr-4 font-semibold">Name</th>
                        <th className="py-2.5 pr-4 font-semibold">Email</th>
                        <th className="py-2.5 pr-4 font-semibold">Tests</th>
                        <th className="py-2.5 pr-4 font-semibold">Status</th>
                        <th className="py-2.5 text-right font-semibold">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {users.map((u) => (
                        <tr key={u.id} className="hover:bg-[#F6F4F0]/70">
                          <td className="py-3 pr-4 font-medium text-[#111111]">{u.full_name}</td>
                          <td className="py-3 pr-4 text-slate-600">{u.email}</td>
                          <td className="py-3 pr-4 tabular-nums">{u.assessments_count}</td>
                          <td className="py-3 pr-4">
                            <Badge tone={u.is_active ? 'success' : 'danger'}>
                              {u.is_active ? 'Active' : 'Disabled'}
                            </Badge>
                          </td>
                          <td className="py-3 text-right">
                            <button
                              type="button"
                              onClick={() => handleToggleUserActive(u)}
                              className="text-xs font-semibold text-[#FF5A1F] hover:underline cursor-pointer"
                            >
                              {u.is_active ? 'Deactivate' : 'Activate'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <EmptyState
                  icon={Users}
                  title="No users found"
                  description="No user accounts matched your search query."
                />
              )}
            </Card>
          )}

          {/* TESTS & PAYMENTS */}
          {tab === 'payments' && (
            <div className="space-y-6">
              <Card>
                <h2 className="font-display text-lg font-bold text-[#111111] mb-4 flex items-center gap-2">
                  <Settings className="w-5 h-5 text-[#FF5A1F]" />
                  Assessment Configuration
                </h2>
                <form
                  onSubmit={handleSaveTestConfig}
                  className="grid grid-cols-1 sm:grid-cols-4 gap-4 items-end"
                >
                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">
                      Questions per Test
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={testConfig.total_questions}
                      onChange={(e) =>
                        setTestConfig({ ...testConfig, total_questions: Number(e.target.value) })
                      }
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">
                      Duration (minutes)
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={testConfig.duration_minutes}
                      onChange={(e) =>
                        setTestConfig({ ...testConfig, duration_minutes: Number(e.target.value) })
                      }
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                  <label className="flex items-center gap-2 text-sm text-slate-700 py-2">
                    <input
                      type="checkbox"
                      checked={testConfig.allow_guest_test}
                      onChange={(e) =>
                        setTestConfig({ ...testConfig, allow_guest_test: e.target.checked })
                      }
                    />
                    Allow Guest Tests
                  </label>
                  <Button type="submit" variant="primary">
                    Save Config
                  </Button>
                </form>
              </Card>

              <Card>
                <h2 className="font-display text-lg font-bold text-[#111111] mb-4">
                  Transactions
                </h2>
                {payments.length ? (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead>
                        <tr className="border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
                          <th className="py-2.5 pr-4 font-semibold">User</th>
                          <th className="py-2.5 pr-4 font-semibold">Gateway</th>
                          <th className="py-2.5 pr-4 font-semibold">Amount</th>
                          <th className="py-2.5 pr-4 font-semibold">Status</th>
                          <th className="py-2.5 text-right font-semibold">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {payments.map((p) => (
                          <tr key={p.id}>
                            <td className="py-2.5 pr-4">{p.user_email}</td>
                            <td className="py-2.5 pr-4 uppercase text-xs font-semibold">
                              {p.gateway}
                            </td>
                            <td className="py-2.5 pr-4 tabular-nums">
                              {p.amount} {p.currency}
                            </td>
                            <td className="py-2.5 pr-4">
                              <Badge tone={p.status === 'paid' ? 'success' : 'neutral'}>
                                {p.status}
                              </Badge>
                            </td>
                            <td className="py-2.5 text-right">
                              {p.status === 'paid' && (
                                <button
                                  type="button"
                                  onClick={() => handleRefund(p.id)}
                                  className="text-xs font-semibold text-red-600 hover:underline cursor-pointer"
                                >
                                  Refund
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <EmptyState
                    icon={CreditCard}
                    title="No payment transactions yet"
                    description="Transactions for paid PDF certificates will appear here."
                  />
                )}
              </Card>
            </div>
          )}

          {/* WEBSITE & FAQS */}
          {tab === 'website' && (
            <div className="space-y-6">
              <Card className="space-y-4">
                <h2 className="font-display text-lg font-bold text-[#111111]">
                  Branding &amp; Pricing Settings
                </h2>
                <form onSubmit={handleSaveSettings} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    type="text"
                    value={settings.brand_name || ''}
                    onChange={(e) => setSettings({ ...settings, brand_name: e.target.value })}
                    placeholder="Brand Name"
                    className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                  <input
                    type="text"
                    value={settings.tagline || ''}
                    onChange={(e) => setSettings({ ...settings, tagline: e.target.value })}
                    placeholder="Tagline"
                    className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                  <input
                    type="text"
                    value={settings.hero_headline || ''}
                    onChange={(e) => setSettings({ ...settings, hero_headline: e.target.value })}
                    placeholder="Hero Headline"
                    className="sm:col-span-2 px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                  <label className="flex items-center gap-2 text-sm text-slate-700">
                    <input
                      type="checkbox"
                      checked={Boolean(settings.certificate_is_paid)}
                      onChange={(e) =>
                        setSettings({ ...settings, certificate_is_paid: e.target.checked })
                      }
                    />
                    Require Payment for PDF Certificates
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="number"
                      step="0.01"
                      value={settings.certificate_price_usd || '9.99'}
                      onChange={(e) =>
                        setSettings({ ...settings, certificate_price_usd: e.target.value })
                      }
                      placeholder="USD Price"
                      className="px-3 py-2 rounded-xl border border-slate-200 text-sm"
                    />
                    <input
                      type="number"
                      step="0.01"
                      value={settings.certificate_price_inr || '499.00'}
                      onChange={(e) =>
                        setSettings({ ...settings, certificate_price_inr: e.target.value })
                      }
                      placeholder="INR Price"
                      className="px-3 py-2 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <Button type="submit" variant="primary">
                      Save Website Settings
                    </Button>
                  </div>
                </form>
              </Card>

              <Card className="space-y-4">
                <h2 className="font-display text-lg font-bold text-[#111111]">Manage FAQs</h2>
                <form onSubmit={handleAddFaq} className="space-y-3">
                  <input
                    type="text"
                    required
                    value={newFaq.question}
                    onChange={(e) => setNewFaq({ ...newFaq, question: e.target.value })}
                    placeholder="FAQ Question"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                  <textarea
                    required
                    rows={2}
                    value={newFaq.answer}
                    onChange={(e) => setNewFaq({ ...newFaq, answer: e.target.value })}
                    placeholder="FAQ Answer"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                  <Button type="submit" variant="navy">
                    Add FAQ
                  </Button>
                </form>
                <div className="space-y-2 pt-2">
                  {faqs.map((f) => (
                    <div
                      key={f.id}
                      className="flex items-start justify-between gap-3 p-3.5 rounded-xl border border-slate-200/80 bg-[#F6F4F0]/60"
                    >
                      <div>
                        <p className="text-sm font-semibold text-[#111111]">{f.question}</p>
                        <p className="text-xs text-slate-600 mt-0.5">{f.answer}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteFaq(f.id)}
                        className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                        aria-label="Delete FAQ"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
