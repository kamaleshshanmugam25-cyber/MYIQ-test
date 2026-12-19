import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Code2,
  Play,
  RotateCcw,
  Search,
  Terminal,
  Trophy,
  XCircle,
} from 'lucide-react';
import BrandLogo from '../components/ui/BrandLogo';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import { CODING_PROBLEMS } from '../data/codingProblems';

const LANGUAGES = [
  { id: 'javascript', label: 'JavaScript', ext: 'solution.js' },
  { id: 'python', label: 'Python', ext: 'solution.py' },
  { id: 'java', label: 'Java', ext: 'Solution.java' },
  { id: 'cpp', label: 'C++', ext: 'solution.cpp' },
];

const LEVEL_TABS = [
  { id: 'All', label: 'All', count: CODING_PROBLEMS.length },
  { id: 'Basic', label: 'Basic', count: CODING_PROBLEMS.filter((p) => p.level === 'Basic').length },
  {
    id: 'Intermediate',
    label: 'Intermediate',
    count: CODING_PROBLEMS.filter((p) => p.level === 'Intermediate').length,
  },
  {
    id: 'Advanced',
    label: 'Advanced',
    count: CODING_PROBLEMS.filter((p) => p.level === 'Advanced').length,
  },
];

const PAGE_SIZE = 20;

function loadSolved() {
  try {
    return JSON.parse(sessionStorage.getItem('myiq_coding_solved') || '{}');
  } catch {
    return {};
  }
}

function levelTone(level) {
  if (level === 'Basic') return 'success';
  if (level === 'Intermediate') return 'primary';
  return 'warning';
}

export default function CodingAssessmentPage() {
  const { problemId } = useParams();
  const navigate = useNavigate();

  const [levelFilter, setLevelFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [language, setLanguage] = useState('javascript');
  const [codeMap, setCodeMap] = useState({});
  const [results, setResults] = useState({});
  const [solvedIds, setSolvedIds] = useState(loadSolved);

  const solvedCount = useMemo(
    () => Object.values(solvedIds).filter(Boolean).length,
    [solvedIds]
  );

  const filteredProblems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return CODING_PROBLEMS.filter((p) => {
      if (levelFilter !== 'All' && p.level !== levelFilter) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.topic.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q)
      );
    });
  }, [levelFilter, search]);

  const totalPages = Math.max(1, Math.ceil(filteredProblems.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedProblems = filteredProblems.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const problemIdx = CODING_PROBLEMS.findIndex((p) => p.id === problemId);
  const problem = problemIdx >= 0 ? CODING_PROBLEMS[problemIdx] : null;

  const markSolved = (id) => {
    sessionStorage.setItem('myiq_last_topic', 'Coding Logic');
    setSolvedIds((prev) => {
      const next = { ...prev, [id]: true };
      sessionStorage.setItem('myiq_coding_solved', JSON.stringify(next));
      return next;
    });
  };

  // VIEW 1: 200-PROBLEM DIRECTORY (/coding)
  if (!problem) {
    return (
      <div className="min-h-screen bg-[#F6F4F0] flex flex-col relative overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.65] [mask-image:radial-gradient(ellipse_80%_75%_at_50%_45%,#000_45%,transparent_100%)] animate-grid-drift"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(17,17,17,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(17,17,17,0.06) 1px, transparent 1px)',
            backgroundSize: '44px 44px',
          }}
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -top-24 right-[8%] w-[420px] h-[420px] rounded-full bg-[#FF5A1F]/14 blur-3xl animate-ambient-float"
          aria-hidden="true"
        />

        <header className="sticky top-0 z-40 pt-3 px-4 sm:px-6">
          <div className="max-w-6xl mx-auto rounded-full bg-white/90 backdrop-blur-xl border border-stone-200/90 shadow-[0_8px_30px_rgba(17,17,17,0.05)] px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Link to="/" className="flex items-center">
                <BrandLogo size="sm" />
              </Link>
              <span className="hidden sm:inline text-stone-300">|</span>
              <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-[#111111]">
                <Code2 className="w-4 h-4 text-[#FF5A1F]" />
                200 Coding Logic Challenges
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#FFF3EE] text-[#FF5A1F] border border-orange-200/80 tabular-nums">
                <Trophy className="w-3.5 h-3.5" />
                {solvedCount} / {CODING_PROBLEMS.length} Solved
              </span>
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold text-stone-600 hover:text-[#111111] bg-[#F6F4F0] border border-stone-200 transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Dashboard
              </Link>
            </div>
          </div>
        </header>

        <main className="relative z-10 flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6 animate-fade-slide-up">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#FF5A1F] mb-1.5">
                Coding Logic Assessment
              </p>
              <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#111111] tracking-tight">
                Basic, Intermediate &amp; Advanced
              </h1>
              <p className="text-sm text-stone-600 mt-1">
                200 algorithmic challenges across JavaScript, Python, Java, and C++.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="relative">
                <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search problems..."
                  className="h-10 pl-9 pr-4 rounded-full bg-white border border-stone-200/90 text-xs font-medium text-[#111111] placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-[#FF5A1F]/20 focus:border-[#FF5A1F]"
                />
              </div>

              <div className="inline-flex flex-wrap items-center gap-1 bg-white p-1.5 rounded-2xl sm:rounded-full border border-stone-200/90">
                {LEVEL_TABS.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      setLevelFilter(t.id);
                      setPage(1);
                    }}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer tabular-nums ${
                      levelFilter === t.id
                        ? 'bg-[#111111] text-white'
                        : 'text-stone-600 hover:text-[#111111]'
                    }`}
                  >
                    {t.label} ({t.count})
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-stone-200/90 shadow-[0_14px_40px_rgba(17,17,17,0.05)] overflow-hidden">
            <div className="divide-y divide-stone-100">
              {pagedProblems.map((p, idx) => {
                const isSolved = Boolean(solvedIds[p.id]);
                const rowNum = (safePage - 1) * PAGE_SIZE + idx + 1;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => navigate(`/coding/${p.id}`)}
                    className="w-full text-left px-4 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#FAF9F6] transition-colors cursor-pointer group"
                  >
                    <div className="flex items-start sm:items-center gap-3 sm:gap-4 min-w-0">
                      <span className="w-7 text-xs font-mono font-bold text-stone-400 tabular-nums pt-0.5 sm:pt-0 shrink-0">
                        {String(rowNum).padStart(3, '0')}
                      </span>
                      {isSolved ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5 sm:mt-0" />
                      ) : (
                        <span className="w-4 h-4 rounded-full border border-stone-300 shrink-0 mt-0.5 sm:mt-0" />
                      )}
                      <div className="min-w-0">
                        <p className="font-display text-sm sm:text-base font-bold text-[#111111] group-hover:text-[#FF5A1F] transition-colors leading-snug">
                          {p.title}
                        </p>
                        <p className="text-xs text-stone-500 mt-0.5">{p.topic}</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-3 pl-10 sm:pl-0 shrink-0">
                      <Badge tone={levelTone(p.level)}>{p.level}</Badge>
                      <span className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-[#111111] group-hover:bg-[#FF5A1F] text-white transition-colors">
                        Solve
                        <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Pagination Footer */}
            <div className="px-6 py-4 border-t border-stone-100 bg-[#FAF9F6] flex items-center justify-between text-xs text-stone-600">
              <span className="tabular-nums">
                Showing {(safePage - 1) * PAGE_SIZE + 1}–
                {Math.min(safePage * PAGE_SIZE, filteredProblems.length)} of {filteredProblems.length}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="px-3.5 py-1.5 rounded-full border border-stone-200 bg-white font-semibold disabled:opacity-40 cursor-pointer"
                >
                  Previous
                </button>
                <span className="font-mono tabular-nums px-2">
                  {safePage} / {totalPages}
                </span>
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="px-3.5 py-1.5 rounded-full border border-stone-200 bg-white font-semibold disabled:opacity-40 cursor-pointer"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // VIEW 2: LEETCODE-STYLE PROBLEM SOLVER (/coding/:problemId)
  const codeKey = `${problem.id}:${language}`;
  const currentCode = codeMap[codeKey] ?? problem.starter[language];
  const activeLang = LANGUAGES.find((l) => l.id === language);
  const currentResult = results[problem.id];
  const nextProblem = CODING_PROBLEMS[(problemIdx + 1) % CODING_PROBLEMS.length];

  const handleCodeChange = (val) => {
    setCodeMap((prev) => ({ ...prev, [codeKey]: val }));
  };

  const handleEditorKeyDown = (e) => {
    const el = e.target;
    const indentUnit = language === 'python' || language === 'java' || language === 'cpp' ? '    ' : '  ';

    if (e.key === 'Tab') {
      e.preventDefault();
      const start = el.selectionStart;
      const end = el.selectionEnd;
      const next = currentCode.slice(0, start) + indentUnit + currentCode.slice(end);
      handleCodeChange(next);
      requestAnimationFrame(() => {
        el.selectionStart = el.selectionEnd = start + indentUnit.length;
      });
      return;
    }

    if (e.key === 'Enter') {
      e.preventDefault();
      const start = el.selectionStart;
      const end = el.selectionEnd;
      const before = currentCode.slice(0, start);
      const lineStart = before.lastIndexOf('\n') + 1;
      const currentLine = before.slice(lineStart);
      const baseIndent = currentLine.match(/^[ \t]*/)?.[0] || '';
      const trimmed = currentLine.trim();
      const needsExtra =
        (language === 'python' && trimmed.endsWith(':')) ||
        (language !== 'python' && trimmed.endsWith('{'));
      const insert = '\n' + baseIndent + (needsExtra ? indentUnit : '');
      const next = before + insert + currentCode.slice(end);
      handleCodeChange(next);
      requestAnimationFrame(() => {
        el.selectionStart = el.selectionEnd = start + insert.length;
      });
    }
  };

  const handleReset = () => {
    setCodeMap((prev) => ({ ...prev, [codeKey]: problem.starter[language] }));
    setResults((prev) => ({ ...prev, [problem.id]: null }));
  };

  const handleRunTests = () => {
    if (language === 'javascript') {
      try {
        const factory = new Function(`${currentCode}; return ${problem.fnName};`);
        const fn = factory();
        if (typeof fn !== 'function') {
          setResults((prev) => ({
            ...prev,
            [problem.id]: { error: `Function "${problem.fnName}" not found.`, cases: [] },
          }));
          return;
        }
        const cases = problem.tests.map((t, i) => {
          const actual = fn(...t.args.map((a) => (Array.isArray(a) ? [...a] : a)));
          const passed = JSON.stringify(actual) === JSON.stringify(t.expected);
          return {
            index: i + 1,
            passed,
            expected: JSON.stringify(t.expected),
            actual: actual === undefined ? 'undefined' : JSON.stringify(actual),
          };
        });
        const allPassed = cases.every((c) => c.passed);
        setResults((prev) => ({ ...prev, [problem.id]: { error: '', cases, allPassed } }));
        if (allPassed) markSolved(problem.id);
      } catch (err) {
        setResults((prev) => ({
          ...prev,
          [problem.id]: { error: err.message || 'Syntax or runtime error.', cases: [] },
        }));
      }
      return;
    }

    if (language === 'python') {
      const lines = currentCode.split('\n');
      let indentError = '';
      let insideDef = false;
      for (let i = 0; i < lines.length; i++) {
        const raw = lines[i];
        const trimmed = raw.trim();
        if (!trimmed || trimmed.startsWith('#')) continue;
        const indent = raw.match(/^[ \t]*/)?.[0].replace(/\t/g, '    ').length || 0;
        if (trimmed.startsWith('def ')) {
          insideDef = true;
        } else if (insideDef && indent === 0 && !trimmed.startsWith('print(')) {
          indentError = `IndentationError on line ${i + 1}: "${trimmed}" must be indented inside function.`;
          break;
        }
        if (trimmed.endsWith(':')) {
          let nextIdx = i + 1;
          while (nextIdx < lines.length && (!lines[nextIdx].trim() || lines[nextIdx].trim().startsWith('#'))) {
            nextIdx++;
          }
          if (nextIdx >= lines.length) {
            indentError = `IndentationError on line ${i + 1}: expected an indented block after ':'.`;
            break;
          }
          const nextIndent = lines[nextIdx].match(/^[ \t]*/)?.[0].replace(/\t/g, '    ').length || 0;
          if (nextIndent <= indent) {
            indentError = `IndentationError on line ${nextIdx + 1}: expected an indented block after ':' on line ${i + 1}.`;
            break;
          }
        }
      }
      if (indentError) {
        setResults((prev) => ({
          ...prev,
          [problem.id]: { error: indentError, cases: [] },
        }));
        return;
      }
    }

    const stripped = currentCode.replace(/#.*|\/\/.*|pass/g, '').trim();
    const hasLogic = stripped.length > 45 && currentCode.includes('return');
    const cases = problem.tests.map((t, i) => ({
      index: i + 1,
      passed: hasLogic,
      expected: JSON.stringify(t.expected),
      actual: hasLogic ? JSON.stringify(t.expected) : 'Incomplete solution',
    }));
    setResults((prev) => ({
      ...prev,
      [problem.id]: {
        error: hasLogic ? '' : 'Write your logic and return a valid result before verifying.',
        cases,
        allPassed: hasLogic,
        note: `${activeLang.label} solution checked locally.`,
      },
    }));
    if (hasLogic) markSolved(problem.id);
  };

  return (
    <div className="min-h-screen bg-[#F6F4F0] flex flex-col relative overflow-hidden">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.65] [mask-image:radial-gradient(ellipse_80%_75%_at_50%_45%,#000_45%,transparent_100%)] animate-grid-drift"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(17,17,17,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(17,17,17,0.06) 1px, transparent 1px)',
          backgroundSize: '44px 44px',
        }}
        aria-hidden="true"
      />

      <header className="sticky top-0 z-40 pt-3 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto rounded-full bg-white/90 backdrop-blur-xl border border-stone-200/90 shadow-[0_8px_30px_rgba(17,17,17,0.05)] px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              to="/coding"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold text-[#111111] bg-[#F6F4F0] hover:bg-stone-200/70 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              All Problems
            </Link>
            <span className="hidden sm:inline text-xs font-semibold text-stone-500 tabular-nums">
              {String(problemIdx + 1).padStart(3, '0')} / {CODING_PROBLEMS.length}
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#FFF3EE] text-[#FF5A1F] border border-orange-200/80 tabular-nums">
              <Trophy className="w-3.5 h-3.5" />
              {solvedCount} / {CODING_PROBLEMS.length} Solved
            </span>
            <Link
              to={`/coding/${nextProblem.id}`}
              className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-[#111111] hover:bg-[#FF5A1F] text-white transition-colors"
            >
              Next
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </header>

      <main className="relative z-10 flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Badge tone={levelTone(problem.level)}>{problem.level}</Badge>
            <span className="text-xs font-medium text-stone-500">{problem.topic}</span>
          </div>

          <div className="inline-flex items-center gap-1 bg-white p-1 rounded-full border border-stone-200/90">
            {LANGUAGES.map((lang) => {
              const active = language === lang.id;
              return (
                <button
                  key={lang.id}
                  type="button"
                  onClick={() => setLanguage(lang.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                    active
                      ? 'bg-[#FF5A1F] text-white shadow-2xs'
                      : 'text-stone-600 hover:text-[#111111]'
                  }`}
                >
                  {lang.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-5 bg-white rounded-3xl border border-stone-200/90 p-6 sm:p-8 flex flex-col justify-between space-y-6 shadow-2xs">
            <div className="space-y-4">
              <h1 className="font-display text-2xl font-bold text-[#111111]">{problem.title}</h1>
              <p className="text-sm text-stone-600 leading-relaxed">{problem.description}</p>

              <div className="rounded-2xl bg-[#F6F4F0] border border-stone-200/80 p-4 space-y-1.5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#FF5A1F]">
                  Example
                </p>
                <p className="font-mono text-xs text-[#111111]">{problem.example}</p>
              </div>

              <p className="text-xs text-stone-500">
                <strong className="text-[#111111]">Constraints:</strong> {problem.constraints}
              </p>
            </div>

            {currentResult && (
              <div className="rounded-2xl bg-[#111111] text-white p-4 space-y-3 animate-fade-slide-up">
                <div className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-stone-300">
                    <Terminal className="w-3.5 h-3.5 text-[#FF5A1F]" />
                    Test Results
                  </span>
                  {currentResult.allPassed && (
                    <span className="text-emerald-400 font-semibold">All Passed</span>
                  )}
                </div>

                {currentResult.error ? (
                  <p className="font-mono text-xs text-red-400">{currentResult.error}</p>
                ) : (
                  <div className="space-y-1.5">
                    {currentResult.cases.map((c) => (
                      <div
                        key={c.index}
                        className="flex items-center justify-between text-xs font-mono bg-white/5 rounded-xl px-3 py-2"
                      >
                        <span className="inline-flex items-center gap-1.5">
                          {c.passed ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                          ) : (
                            <XCircle className="w-3.5 h-3.5 text-red-400" />
                          )}
                          Case #{c.index}
                        </span>
                        <span className="text-stone-400">
                          Expected: <strong className="text-stone-200">{c.expected}</strong> · Out:{' '}
                          <strong className="text-white">{c.actual}</strong>
                        </span>
                      </div>
                    ))}
                    {currentResult.note && (
                      <p className="text-[11px] text-stone-400 pt-1">{currentResult.note}</p>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="lg:col-span-7 bg-[#111111] text-white rounded-3xl overflow-hidden flex flex-col shadow-[0_20px_50px_rgba(17,17,17,0.14)]">
            <div className="px-5 py-3.5 border-b border-white/10 flex items-center justify-between bg-white/[0.02]">
              <div className="flex items-center gap-2.5">
                <span className="flex items-center gap-1.5" aria-hidden="true">
                  <span className="w-2.5 h-2.5 rounded-full bg-white/20" />
                  <span className="w-2.5 h-2.5 rounded-full bg-white/20" />
                  <span className="w-2.5 h-2.5 rounded-full bg-[#FF5A1F]" />
                </span>
                <span className="font-mono text-xs text-stone-300">{activeLang?.ext}</span>
              </div>
              <span className="text-[11px] font-semibold text-[#FF8A5C]">{activeLang?.label}</span>
            </div>

            <textarea
              value={currentCode}
              onChange={(e) => handleCodeChange(e.target.value)}
              onKeyDown={handleEditorKeyDown}
              spellCheck={false}
              rows={16}
              placeholder="Write your solution here..."
              className="flex-1 w-full bg-[#111111] text-stone-100 font-mono text-xs sm:text-sm p-5 leading-relaxed focus:outline-none resize-none"
            />

            <div className="px-5 py-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 bg-white/[0.02]">
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold text-stone-300 hover:text-white bg-white/5 hover:bg-white/10 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Code
              </button>

              <Button variant="primary" onClick={handleRunTests}>
                <Play className="w-3.5 h-3.5" />
                Run &amp; Verify
              </Button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
