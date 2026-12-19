import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Award,
  BarChart3,
  Check,
  CheckCircle2,
  Clock,
  Download,
  Eye,
  FileWarning,
  Info,
  RotateCcw,
  Share2,
  Sparkles,
  TrendingUp,
  XCircle,
} from 'lucide-react';
import api from '../services/api';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import CircularScore from '../components/ui/CircularScore';
import EmptyState from '../components/ui/EmptyState';
import { ResultsSkeleton } from '../components/ui/Skeleton';
import DiagramAptitude, { extractDiagram } from '../components/DiagramAptitude';

export default function ResultsPage() {
  const { resultId } = useParams();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('charts');
  const [reviewFilter, setReviewFilter] = useState('all');
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const guestToken = sessionStorage.getItem(`guest_token_${resultId}`) || '';

  useEffect(() => {
    const headers = guestToken ? { 'X-Guest-Token': guestToken } : {};
    api
      .get(`/results/${resultId}/`, { headers })
      .then(({ data }) => setResult(data))
      .catch((err) => setError(err.response?.data?.detail || 'Unable to load result.'))
      .finally(() => setLoading(false));
  }, [resultId, guestToken]);

  const handleDownloadPDF = async () => {
    setDownloading(true);
    try {
      const headers = guestToken ? { 'X-Guest-Token': guestToken } : {};
      const response = await api.get(`/results/${resultId}/report/`, {
        headers,
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(
        new Blob([response.data], { type: 'application/pdf' })
      );
      const a = document.createElement('a');
      a.href = url;
      a.download = `MYIQ-Report-${resultId.slice(0, 8)}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert(err.response?.data?.detail || 'PDF download unavailable.');
    } finally {
      setDownloading(false);
    }
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // ignore clipboard errors
    }
  };

  const filteredReview = useMemo(() => {
    const items = result?.detailed_review || [];
    if (reviewFilter === 'correct') return items.filter((i) => i.is_correct);
    if (reviewFilter === 'incorrect') return items.filter((i) => !i.is_correct);
    return items;
  }, [result, reviewFilter]);

  if (loading) return <ResultsSkeleton />;

  if (error || !result) {
    return (
      <div className="max-w-lg mx-auto py-16 px-4">
        <EmptyState
          icon={FileWarning}
          title="Assessment Report Unavailable"
          description={error || 'We could not locate this assessment result.'}
          actionLabel="Return Home"
          actionTo="/"
        />
      </div>
    );
  }

  const mins = Math.floor(result.completion_time_seconds / 60);
  const secs = result.completion_time_seconds % 60;
  const pct = Math.max(0, Math.min(100, Number(result.percentage_score || 0)));
  const iqOutOf200 =
    result.experimental_iq_estimate && Number(result.experimental_iq_estimate) > 0
      ? Math.min(200, Math.round(Number(result.experimental_iq_estimate)))
      : Math.round((pct / 100) * 200);

  const iqTier =
    iqOutOf200 >= 160
      ? 'Exceptional'
      : iqOutOf200 >= 135
      ? 'Superior'
      : iqOutOf200 >= 110
      ? 'High Average'
      : iqOutOf200 >= 85
      ? 'Average'
      : 'Developing';

  const chartData = (result.category_performances || []).map((c) => ({
    name: c.category_name.replace(' Reasoning', ''),
    accuracy: Number(c.percentage),
  }));

  return (
    <section className="py-8 sm:py-12 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto space-y-8 animate-fade-slide-up">
      {/* Editorial Report Header (Open Canvas, No Heavy Box) */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-stone-200/90">
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#FFF3EE] text-[#FF5A1F] border border-orange-200/80">
              <Award className="w-3.5 h-3.5" />
              Assessment Complete
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#111111] text-white">
              {iqTier} Level
            </span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl text-[#111111] tracking-tight leading-[1.1]">
            <span className="font-light">Your Cognitive </span>
            <span className="font-extrabold">Performance Report</span>
          </h1>
          <p className="text-stone-600 text-sm sm:text-base max-w-xl leading-relaxed">
            {result.summary}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Button
            variant="navy"
            loading={downloading}
            onClick={handleDownloadPDF}
            className="hover:!bg-[#FF5A1F]"
          >
            <Download className="w-4 h-4" />
            Download PDF
          </Button>
          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-2 h-10 px-4 rounded-full text-sm font-semibold bg-white hover:bg-stone-100 text-[#111111] border border-stone-200/90 transition-colors cursor-pointer"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Share2 className="w-4 h-4" />}
            {copied ? 'Copied' : 'Share'}
          </button>
          <Link
            to="/test"
            className="inline-flex items-center gap-2 h-10 px-4 rounded-full text-sm font-semibold bg-white hover:bg-stone-100 text-[#111111] border border-stone-200/90 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            Retake
          </Link>
        </div>
      </div>

      {/* Clean Architectural Score & Telemetry Surface */}
      <div className="bg-white rounded-[2rem] border border-stone-200/90 shadow-[0_14px_40px_rgba(17,17,17,0.05)] p-6 sm:p-9 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left: Circular IQ Ring + Spectrum */}
        <div className="lg:col-span-5 flex flex-col sm:flex-row items-center gap-6 lg:pr-8 lg:border-r lg:border-stone-200/80">
          <CircularScore
            value={iqOutOf200}
            max={200}
            size={148}
            strokeWidth={11}
            label={`${iqOutOf200}`}
            sublabel="out of 200 IQ"
            accentColor="#FF5A1F"
            trackColor="#F1EFEA"
          />

          <div className="flex-1 w-full space-y-3 text-center sm:text-left">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-stone-400">
                IQ Classification
              </p>
              <p className="font-display text-xl font-bold text-[#111111] mt-0.5">
                {iqTier}
              </p>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[11px] font-mono text-stone-500 tabular-nums">
                <span>Scale 0–200</span>
                <span className="font-semibold text-[#FF5A1F]">{iqOutOf200} / 200</span>
              </div>
              <div className="h-2 w-full rounded-full bg-[#F6F4F0] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#FF5A1F] transition-all duration-700"
                  style={{ width: `${Math.min(100, (iqOutOf200 / 200) * 100)}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right: Hairline-Separated Key Metrics (Zero Inner Boxes) */}
        <div className="lg:col-span-7 grid grid-cols-3 divide-x divide-stone-200/80">
          <div className="px-3 sm:px-6 first:pl-0">
            <p className="text-xs font-medium text-stone-500">Raw Score</p>
            <p className="font-display text-2xl sm:text-4xl font-extrabold text-[#111111] mt-1.5 tabular-nums">
              {result.raw_score}
              <span className="text-sm sm:text-base font-normal text-stone-400">
                /{result.total_questions}
              </span>
            </p>
          </div>

          <div className="px-3 sm:px-6">
            <p className="text-xs font-medium text-stone-500">Accuracy</p>
            <p className="font-display text-2xl sm:text-4xl font-extrabold text-[#FF5A1F] mt-1.5 tabular-nums">
              {result.percentage_score}%
            </p>
          </div>

          <div className="px-3 sm:px-6 last:pr-0">
            <p className="text-xs font-medium text-stone-500">Time Taken</p>
            <p className="font-display text-2xl sm:text-4xl font-extrabold text-[#111111] mt-1.5 tabular-nums">
              {mins}m {String(secs).padStart(2, '0')}s
            </p>
          </div>
        </div>
      </div>

      {/* Segmented Report Tabs */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="inline-flex items-center gap-1 bg-white p-1.5 rounded-full border border-stone-200/90 shadow-2xs">
          {[
            { id: 'charts', label: 'Charts & Profile', icon: BarChart3 },
            { id: 'insights', label: 'Strengths & Focus', icon: Sparkles },
            ...(result.detailed_review
              ? [
                  {
                    id: 'review',
                    label: `Question Review (${result.detailed_review.length})`,
                    icon: Eye,
                  },
                ]
              : []),
          ].map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  active
                    ? 'bg-[#111111] text-white shadow-2xs'
                    : 'text-stone-600 hover:text-[#111111]'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${active ? 'text-[#FF5A1F]' : 'text-stone-400'}`} />
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: CHARTS & PROFILE */}
      {activeTab === 'charts' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-slide-up">
          <Card className="lg:col-span-7">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="font-display text-base sm:text-lg font-bold text-[#111111]">
                  Domain Accuracy (%)
                </h2>
                <p className="text-xs text-stone-500">
                  Performance across evaluated cognitive categories
                </p>
              </div>
              <TrendingUp className="w-4 h-4 text-[#FF5A1F]" />
            </div>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 10, left: -18, bottom: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" vertical={false} />
                  <XAxis
                    dataKey="name"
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
                    cursor={{ fill: '#F6F4F0' }}
                    contentStyle={{
                      borderRadius: '12px',
                      border: '1px solid #E7E5E4',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="accuracy" fill="#FF5A1F" radius={[6, 6, 0, 0]} maxBarSize={44} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card className="lg:col-span-5">
            <h2 className="font-display text-base sm:text-lg font-bold text-[#111111] mb-1">
              Cognitive Profile Radar
            </h2>
            <p className="text-xs text-stone-500 mb-3">
              Relative balance across reasoning dimensions
            </p>
            {chartData.length >= 3 ? (
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={chartData} outerRadius="72%">
                    <PolarGrid stroke="#E7E5E4" />
                    <PolarAngleAxis dataKey="name" tick={{ fontSize: 11, fill: '#57534E' }} />
                    <Radar
                      name="Accuracy"
                      dataKey="accuracy"
                      stroke="#FF5A1F"
                      fill="#FF5A1F"
                      fillOpacity={0.2}
                      strokeWidth={2}
                    />
                    <Tooltip />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="space-y-3 pt-4">
                {chartData.map((d) => (
                  <div key={d.name} className="space-y-1">
                    <div className="flex justify-between text-xs font-medium">
                      <span className="text-[#111111]">{d.name}</span>
                      <span className="text-[#FF5A1F] tabular-nums">{d.accuracy}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-stone-100 overflow-hidden">
                      <div className="h-full bg-[#FF5A1F]" style={{ width: `${d.accuracy}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      )}

      {/* TAB 2: STRENGTHS & FOCUS */}
      {activeTab === 'insights' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-slide-up">
          <Card>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-base font-bold text-[#111111]">Key Strengths</h3>
              <Badge tone="success">Top Domains</Badge>
            </div>
            {result.strengths?.length ? (
              <ul className="space-y-2.5">
                {result.strengths.map((s) => (
                  <li
                    key={s}
                    className="flex items-center gap-2.5 text-sm text-emerald-800 bg-emerald-50/70 border border-emerald-200/70 rounded-xl px-3.5 py-2.5"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span className="font-medium">{s}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-stone-500">Consistent baseline across all categories.</p>
            )}
          </Card>

          <Card>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-base font-bold text-[#111111]">
                Areas for Practice
              </h3>
              <Badge tone="warning">Focus</Badge>
            </div>
            {result.improvement_areas?.length ? (
              <ul className="space-y-2.5">
                {result.improvement_areas.map((area) => (
                  <li
                    key={area}
                    className="flex items-center gap-2.5 text-sm text-amber-800 bg-amber-50/70 border border-amber-200/70 rounded-xl px-3.5 py-2.5"
                  >
                    <Info className="w-4 h-4 text-amber-600 shrink-0" />
                    <span className="font-medium">{area}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-stone-500">No major weak domains identified.</p>
            )}
          </Card>
        </div>
      )}

      {/* TAB 3: QUESTION REVIEW */}
      {activeTab === 'review' && result.detailed_review && (
        <Card className="space-y-5 animate-fade-slide-up">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold text-[#111111]">
                Detailed Question Analysis
              </h2>
              <p className="text-xs text-stone-500">
                Inspect each item, your selected response, and explanations
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {[
                { id: 'all', label: `All (${result.detailed_review.length})` },
                {
                  id: 'correct',
                  label: `Correct (${result.detailed_review.filter((i) => i.is_correct).length})`,
                },
                {
                  id: 'incorrect',
                  label: `Incorrect (${result.detailed_review.filter((i) => !i.is_correct).length})`,
                },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setReviewFilter(f.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                    reviewFilter === f.id
                      ? 'bg-[#111111] text-white'
                      : 'bg-[#F6F4F0] text-stone-600 border border-stone-200 hover:bg-stone-200/70'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            {filteredReview.map((item, idx) => {
              const { cleanText, diagramType } = extractDiagram(item.question_text);
              return (
              <div
                key={item.question_id}
                className="rounded-2xl border border-stone-200/90 p-4 space-y-2 bg-[#F6F4F0]/60"
              >
                <div className="flex items-start justify-between gap-3">
                  <p className="text-sm font-semibold text-[#111111]">
                    {idx + 1}. {cleanText}
                  </p>
                  {item.is_correct ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  ) : (
                    <XCircle className="w-5 h-5 text-red-500 shrink-0" />
                  )}
                </div>
                {diagramType && <DiagramAptitude type={diagramType} />}
                <div className="text-xs text-stone-600 space-y-1">
                  <p>
                    Your answer:{' '}
                    <strong className={item.is_correct ? 'text-emerald-700' : 'text-red-600'}>
                      {item.selected_option || 'Unanswered'}
                    </strong>
                  </p>
                  {!item.is_correct && (
                    <p>
                      Correct answer:{' '}
                      <strong className="text-emerald-700">{item.correct_option}</strong>
                    </p>
                  )}
                  {item.explanation && <p className="text-stone-500 pt-0.5">{item.explanation}</p>}
                </div>
              </div>
              );
            })}
          </div>
        </Card>
      )}

      {/* Subtle Non-Clinical Footer Notice */}
      <p className="text-center text-xs text-stone-500 pt-2">
        <Info className="w-3.5 h-3.5 inline-block mr-1 -mt-0.5 text-[#FF5A1F]" />
        {result.disclaimer}
      </p>
    </section>
  );
}
