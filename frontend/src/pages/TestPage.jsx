import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Flag,
  LayoutGrid,
  ListChecks,
  Loader2,
  Send,
  ShieldCheck,
  Shuffle,
  Sparkles,
  X,
} from 'lucide-react';
import api from '../services/api';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import BrandLogo from '../components/ui/BrandLogo';
import DiagramAptitude, { extractDiagram } from '../components/DiagramAptitude';

export default function TestPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(
    searchParams.get('category') || 'random'
  );

  const [session, setSession] = useState(null);
  const [guestToken, setGuestToken] = useState('');
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [exitOpen, setExitOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [error, setError] = useState('');

  const submitSession = useCallback(
    async (sid, gToken) => {
      if (submitting) return;
      setSubmitting(true);
      try {
        const headers = gToken ? { 'X-Guest-Token': gToken } : {};
        const { data } = await api.post(`/tests/session/${sid}/submit/`, {}, { headers });
        if (gToken) {
          sessionStorage.setItem(`guest_token_${data.result_id}`, gToken);
        }
        navigate(`/results/${data.result_id}`, { replace: true });
      } catch (err) {
        setError(err.response?.data?.detail || 'Failed to submit assessment.');
        setSubmitting(false);
      }
    },
    [navigate, submitting]
  );

  useEffect(() => {
    api
      .get('/questions/categories/')
      .then(({ data }) => setCategories(data || []))
      .catch(() => {});
  }, []);

  const startTest = async () => {
    setLoading(true);
    setError('');
    try {
      const payload =
        selectedCategory && selectedCategory !== 'random'
          ? { category_id: Number(selectedCategory) }
          : {};
      const { data } = await api.post('/tests/start/', payload);
      const topicName =
        selectedCategory && selectedCategory !== 'random'
          ? categories.find((c) => String(c.id) === String(selectedCategory))?.name || 'Focused Topic'
          : 'Random Mix';
      sessionStorage.setItem('myiq_last_topic', topicName);
      setSession(data);
      setGuestToken(data.guest_token || '');
      setAnswers(data.answers || {});
      setCurrentIdx(0);
    } catch (err) {
      setError(err.response?.data?.detail || 'Unable to start assessment. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const saveAnswer = useCallback(
    async (questionId, payload) => {
      if (!session) return;
      setAnswers((prev) => ({
        ...prev,
        [String(questionId)]: {
          ...(prev[String(questionId)] || {}),
          ...payload,
        },
      }));
      setSaving(true);
      try {
        const headers = guestToken ? { 'X-Guest-Token': guestToken } : {};
        await api.post(
          `/tests/session/${session.session_id}/answer/`,
          { question_id: questionId, ...payload },
          { headers }
        );
      } catch (err) {
        if (err.response?.data?.result_id) {
          navigate(`/results/${err.response.data.result_id}`, { replace: true });
        }
      } finally {
        setSaving(false);
      }
    },
    [session, guestToken, navigate]
  );

  const questions = session?.questions || [];
  const currentQuestion = questions[currentIdx];

  const stats = useMemo(() => {
    let answered = 0;
    let flagged = 0;
    for (const q of questions) {
      const ans = answers[String(q.id)];
      if (ans?.selected_option_id) answered += 1;
      if (ans?.marked_for_review) flagged += 1;
    }
    return {
      total: questions.length,
      answered,
      unanswered: questions.length - answered,
      flagged,
    };
  }, [questions, answers]);

  // Keyboard shortcuts during active test
  useEffect(() => {
    if (!session || !currentQuestion || confirmOpen || exitOpen) return;

    const handleKeyDown = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        setCurrentIdx((i) => Math.min(questions.length - 1, i + 1));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setCurrentIdx((i) => Math.max(0, i - 1));
      } else if (e.key.toLowerCase() === 'f') {
        e.preventDefault();
        const currentAns = answers[String(currentQuestion.id)] || {};
        saveAnswer(currentQuestion.id, {
          marked_for_review: !currentAns.marked_for_review,
        });
      } else {
        const keyMap = { 1: 0, 2: 1, 3: 2, 4: 3, a: 0, b: 1, c: 2, d: 3 };
        const idx = keyMap[e.key.toLowerCase()];
        if (idx !== undefined && currentQuestion.options[idx]) {
          e.preventDefault();
          saveAnswer(currentQuestion.id, {
            selected_option_id: currentQuestion.options[idx].id,
          });
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [session, currentQuestion, questions.length, answers, confirmOpen, exitOpen, saveAnswer]);

  // BRIEFING SCREEN (Calm Editorial Focus Launchpad)
  if (!session) {
    return (
      <div className="min-h-screen bg-[#F6F4F0] flex flex-col relative overflow-hidden">
        {/* Subtle Animated Grid & Warm Glow */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.6] [mask-image:radial-gradient(ellipse_75%_65%_at_50%_45%,#000_45%,transparent_100%)] animate-grid-drift"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(17,17,17,0.055) 1px, transparent 1px), linear-gradient(to bottom, rgba(17,17,17,0.055) 1px, transparent 1px)',
            backgroundSize: '44px 44px',
          }}
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute top-[18%] left-1/2 -translate-x-1/2 w-[520px] h-[320px] rounded-full bg-[#FF5A1F]/12 blur-3xl animate-ambient-float"
          aria-hidden="true"
        />

        <header className="relative z-10 h-16 px-4 sm:px-8 flex items-center justify-between max-w-6xl w-full mx-auto">
          <Link to="/" className="flex items-center">
            <BrandLogo size="sm" />
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium text-stone-600 hover:text-[#111111] bg-white/80 backdrop-blur-md border border-stone-200/80 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Home
          </Link>
        </header>

        <main className="relative z-10 flex-1 flex items-center justify-center px-4 py-12">
          <div className="max-w-2xl w-full text-center space-y-8 animate-fade-slide-up">
            <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white/85 backdrop-blur-md border border-stone-200/90 shadow-2xs text-xs font-semibold text-[#111111]">
              <span className="w-2 h-2 rounded-full bg-[#FF5A1F] animate-node-pulse" />
              <span>30 Questions</span>
              <span className="text-stone-300">·</span>
              <span>Untimed Focus</span>
              <span className="text-stone-300">·</span>
              <span>6 Domains</span>
            </div>

            <div className="space-y-4">
              <h1 className="font-display text-4xl sm:text-5xl text-[#111111] tracking-tight leading-[1.08]">
                <span className="font-light block">Find a quiet space.</span>
                <span className="font-extrabold block">
                  Begin your <span className="text-[#FF5A1F]">assessment.</span>
                </span>
              </h1>
              <p className="text-sm sm:text-base text-stone-600 max-w-lg mx-auto leading-relaxed">
                Solve at your own pace with zero countdown pressure. Answers save automatically, and you can flag any item for review.
              </p>
            </div>

            {/* Topic / Random Mode Selector */}
            <div className="space-y-2.5 text-left">
              <p className="text-xs font-semibold uppercase tracking-wider text-stone-500 text-center">
                Choose Assessment Mode
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedCategory('random')}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                    selectedCategory === 'random'
                      ? 'bg-[#111111] text-white border-[#111111] shadow-2xs'
                      : 'bg-white/85 text-stone-700 border-stone-200/90 hover:border-stone-300'
                  }`}
                >
                  <Shuffle className="w-3.5 h-3.5 text-[#FF5A1F]" />
                  Random (All Domains)
                </button>
                {categories.map((cat) => {
                  const active = String(selectedCategory) === String(cat.id);
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setSelectedCategory(String(cat.id))}
                      className={`px-3.5 py-2 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                        active
                          ? 'bg-[#FF5A1F] text-white border-[#FF5A1F] shadow-2xs'
                          : 'bg-white/85 text-stone-700 border-stone-200/90 hover:border-stone-300'
                      }`}
                    >
                      {cat.name}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Minimal 3-Pill Feature Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-left">
              {[
                {
                  icon: ListChecks,
                  title: 'Auto-Saved',
                  desc: 'Progress syncs live on every click',
                },
                {
                  icon: Sparkles,
                  title: 'Untimed Mode',
                  desc: 'Solve calmly at your own pace',
                },
                {
                  icon: ShieldCheck,
                  title: 'Instant Report',
                  desc: 'Domain breakdown & PDF export',
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="rounded-2xl bg-white/85 backdrop-blur-md border border-stone-200/90 p-4 flex items-start gap-3 shadow-2xs"
                  >
                    <div className="w-8 h-8 rounded-xl bg-[#FFF3EE] text-[#FF5A1F] flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="font-display text-xs font-bold text-[#111111]">{item.title}</p>
                      <p className="text-[11px] text-stone-500 mt-0.5 leading-snug">{item.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            {error && (
              <div className="rounded-xl bg-red-50 border border-red-200 p-3.5 text-xs text-red-700 max-w-md mx-auto">
                {error}
              </div>
            )}

            <div className="space-y-4 pt-1">
              <Button
                variant="navy"
                size="lg"
                loading={loading}
                onClick={startTest}
                className="px-10 group hover:!bg-[#FF5A1F] shadow-[0_12px_30px_rgba(17,17,17,0.14)]"
              >
                Begin Assessment Now
                <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-1" />
              </Button>

              <p className="font-mono text-[11px] text-stone-400">
                Shortcuts: [A–D / 1–4] Select · [← →] Navigate · [F] Flag
              </p>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // ACTIVE ASSESSMENT SCREEN (Distraction-Free Single-Column Focus Mode)
  const currentAnswer = currentQuestion ? answers[String(currentQuestion.id)] || {} : {};
  const { cleanText, diagramType } = extractDiagram(currentQuestion?.question_text || '');
  const progressPct = stats.total ? Math.round(((currentIdx + 1) / stats.total) * 100) : 0;

  return (
    <div className="min-h-screen bg-[#F6F4F0] flex flex-col relative overflow-hidden">
      {/* Subtle Ambient Warm Glow */}
      <div
        className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[560px] h-[260px] rounded-full bg-[#FF5A1F]/8 blur-3xl"
        aria-hidden="true"
      />

      {/* Minimal Floating Top Bar */}
      <header className="sticky top-0 z-40 pt-3 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto rounded-full bg-white/90 backdrop-blur-xl border border-stone-200/90 shadow-[0_8px_30px_rgba(17,17,17,0.05)] px-3.5 sm:px-5 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setExitOpen(true)}
              className="inline-flex items-center justify-center w-8 h-8 rounded-full border border-stone-200 text-stone-500 hover:text-[#111111] hover:bg-[#F6F4F0] transition-colors cursor-pointer shrink-0"
              title="Exit assessment"
              aria-label="Exit assessment"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="min-w-0 flex items-center gap-2.5">
              <span className="font-display text-xs sm:text-sm font-bold text-[#111111] tabular-nums whitespace-nowrap">
                {String(currentIdx + 1).padStart(2, '0')} / {stats.total}
              </span>
              <span className="hidden sm:inline text-stone-300">·</span>
              <span className="hidden sm:inline text-xs font-semibold uppercase tracking-wider text-[#FF5A1F] truncate">
                {currentQuestion?.category_name}
              </span>
              <span className="hidden md:inline-flex items-center gap-1.5 text-[11px] text-stone-400">
                <span className={`w-1.5 h-1.5 rounded-full ${saving ? 'bg-[#FF5A1F] animate-pulse' : 'bg-emerald-500'}`} />
                {saving ? 'Saving' : 'Saved'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border border-stone-200 bg-[#F6F4F0] hover:bg-stone-200/70 text-[#111111] transition-colors cursor-pointer tabular-nums"
            >
              <LayoutGrid className="w-3.5 h-3.5 text-[#FF5A1F]" />
              <span>{stats.answered}/{stats.total}</span>
            </button>
          </div>
        </div>

        {/* Sleek Centered Progress Track */}
        <div className="max-w-3xl mx-auto mt-2.5 h-1 rounded-full bg-stone-200/80 overflow-hidden">
          <div
            className="h-full bg-[#FF5A1F] transition-all duration-300 ease-out rounded-full"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </header>

      {/* Centered Single-Column Focus Card */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-4 sm:px-6 py-6 sm:py-10">
        <div className="w-full max-w-3xl">
          <div
            key={currentQuestion?.id}
            className="bg-white rounded-[2rem] border border-stone-200/90 shadow-[0_20px_50px_rgba(17,17,17,0.06)] p-6 sm:p-10 flex flex-col justify-between min-h-[440px] animate-fade-slide-up"
          >
            {currentQuestion && (
              <div>
                <div className="flex items-center justify-between gap-3 mb-5">
                  <span className="sm:hidden text-[11px] font-semibold uppercase tracking-wider text-[#FF5A1F]">
                    {currentQuestion.category_name}
                  </span>
                  <span className="hidden sm:inline text-xs font-medium text-stone-400">
                    Select the best answer
                  </span>

                  <button
                    type="button"
                    onClick={() =>
                      saveAnswer(currentQuestion.id, {
                        marked_for_review: !currentAnswer.marked_for_review,
                      })
                    }
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                      currentAnswer.marked_for_review
                        ? 'bg-amber-50 text-amber-700 border-amber-300'
                        : 'bg-[#F6F4F0] text-stone-600 border-stone-200 hover:bg-stone-200/60'
                    }`}
                  >
                    <Flag className="w-3.5 h-3.5" />
                    {currentAnswer.marked_for_review ? 'Flagged' : 'Flag'}
                  </button>
                </div>

                <h2 className="font-display text-xl sm:text-2xl font-bold text-[#111111] leading-snug mb-7">
                  {cleanText}
                </h2>

                <DiagramAptitude type={diagramType} />

                {currentQuestion.image && (
                  <div className="mb-7 rounded-2xl overflow-hidden border border-stone-200 bg-[#F6F4F0] p-3">
                    <img
                      src={currentQuestion.image}
                      alt="Question visual"
                      className="max-h-64 mx-auto object-contain"
                    />
                  </div>
                )}

                <div className="space-y-3">
                  {currentQuestion.options.map((opt, idx) => {
                    const selected = currentAnswer.selected_option_id === opt.id;
                    const letter = String.fromCharCode(65 + idx);
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          saveAnswer(currentQuestion.id, { selected_option_id: opt.id })
                        }
                        className={`group w-full flex items-center gap-4 p-4 rounded-2xl border text-left transition-all duration-150 cursor-pointer ${
                          selected
                            ? 'border-[#111111] bg-[#FFF3EE]/80 shadow-2xs'
                            : 'border-stone-200/90 hover:border-stone-300 hover:bg-[#F6F4F0]/70'
                        }`}
                      >
                        <span
                          className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold shrink-0 transition-colors ${
                            selected
                              ? 'bg-[#FF5A1F] text-white'
                              : 'bg-[#F6F4F0] text-stone-700 group-hover:bg-stone-200/70'
                          }`}
                        >
                          {letter}
                        </span>
                        <span className="text-sm sm:text-base text-[#111111] font-medium">
                          {opt.option_text}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Navigation Footer */}
            <div className="mt-8 pt-6 border-t border-stone-100 flex items-center justify-between gap-3">
              <Button
                variant="secondary"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
              >
                <ArrowLeft className="w-4 h-4" />
                Previous
              </Button>

              <span className="hidden sm:inline font-mono text-[11px] text-stone-400">
                [A–D] · [← →] · [F]
              </span>

              <div className="flex items-center gap-2">
                {currentIdx < stats.total - 1 ? (
                  <Button
                    variant="navy"
                    onClick={() => setCurrentIdx((i) => Math.min(stats.total - 1, i + 1))}
                    className="hover:!bg-[#FF5A1F]"
                  >
                    Next
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                ) : (
                  <Button variant="primary" onClick={() => setConfirmOpen(true)}>
                    Review &amp; Submit
                    <Send className="w-4 h-4" />
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* On-Demand Question Navigator Drawer Modal */}
      {paletteOpen && (
        <div className="fixed inset-0 z-50 bg-[#111111]/45 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 border border-stone-200 shadow-2xl space-y-5 animate-fade-slide-up">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-display text-lg font-bold text-[#111111]">
                  Question Navigator
                </h3>
                <p className="text-xs text-stone-500 tabular-nums">
                  {stats.answered} of {stats.total} answered
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPaletteOpen(false)}
                className="w-8 h-8 rounded-full border border-stone-200 flex items-center justify-center text-stone-500 hover:text-[#111111] cursor-pointer"
                aria-label="Close navigator"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-6 gap-2">
              {questions.map((q, idx) => {
                const ans = answers[String(q.id)];
                const isCurrent = idx === currentIdx;
                const isAnswered = Boolean(ans?.selected_option_id);
                const isFlagged = Boolean(ans?.marked_for_review);

                let cls = 'bg-[#F6F4F0] text-stone-600 border-stone-200 hover:border-stone-300';
                if (isFlagged) cls = 'bg-amber-50 text-amber-800 border-amber-300';
                else if (isAnswered) cls = 'bg-[#FFF3EE] text-[#FF5A1F] border-orange-200';
                if (isCurrent) cls += ' ring-2 ring-[#111111] border-[#111111]';

                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => {
                      setCurrentIdx(idx);
                      setPaletteOpen(false);
                    }}
                    className={`h-9 rounded-xl text-xs font-semibold border tabular-nums transition-all cursor-pointer ${cls}`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between text-xs text-stone-500 pt-3 border-t border-stone-100">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#FFF3EE] border border-orange-300 inline-block" />
                Answered ({stats.answered})
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-amber-50 border border-amber-300 inline-block" />
                Flagged ({stats.flagged})
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#F6F4F0] border border-stone-300 inline-block" />
                Open ({stats.unanswered})
              </span>
            </div>

            <Button
              variant="primary"
              onClick={() => {
                setPaletteOpen(false);
                setConfirmOpen(true);
              }}
              className="w-full"
            >
              <CheckCircle2 className="w-4 h-4" />
              Finish &amp; Submit
            </Button>
          </div>
        </div>
      )}

      {/* Submit Confirmation Modal */}
      {confirmOpen && (
        <div className="fixed inset-0 z-50 bg-[#111111]/45 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 border border-slate-200 shadow-2xl space-y-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#FFF3EE] text-[#FF5A1F] flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-display text-lg font-bold text-[#111111]">
                  Submit Assessment?
                </h3>
                <p className="text-xs text-slate-500">
                  Your answers will be scored immediately.
                </p>
              </div>
            </div>

            <div className="rounded-2xl bg-[#F6F4F0] border border-slate-200/80 p-4 text-sm text-slate-600 space-y-1">
              <p>
                Answered: <strong className="text-[#111111]">{stats.answered}</strong> of{' '}
                <strong className="text-[#111111]">{stats.total}</strong> questions
              </p>
              {stats.unanswered > 0 && (
                <p className="text-amber-700 text-xs">
                  {stats.unanswered} question(s) remain unanswered.
                </p>
              )}
              {stats.flagged > 0 && (
                <p className="text-amber-700 text-xs">
                  {stats.flagged} question(s) are flagged for review.
                </p>
              )}
            </div>

            <div className="flex items-center justify-end gap-2.5">
              <Button variant="secondary" onClick={() => setConfirmOpen(false)}>
                Keep Reviewing
              </Button>
              <Button
                variant="primary"
                loading={submitting}
                onClick={() => submitSession(session.session_id, guestToken)}
              >
                Confirm Submit
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Exit Confirmation Modal */}
      {exitOpen && (
        <div className="fixed inset-0 z-50 bg-[#111111]/45 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 border border-slate-200 shadow-2xl space-y-4">
            <h3 className="font-display text-lg font-bold text-[#111111]">
              Leave Active Assessment?
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Your timer continues running on the server while the session is active. Are you sure you want to return to the homepage?
            </p>
            <div className="flex items-center justify-end gap-2.5 pt-1">
              <Button variant="secondary" onClick={() => setExitOpen(false)}>
                Resume Test
              </Button>
              <Button variant="danger" onClick={() => navigate('/')}>
                Exit to Home
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
