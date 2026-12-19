import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Box,
  Calculator,
  CheckCircle2,
  Clock,
  FileCheck2,
  GitBranch,
  Grid3X3,
  Lock,
  Shapes,
  ShieldCheck,
  Target,
  Zap,
} from 'lucide-react';
import HeroIllustration from '../components/HeroIllustration';
import FaqAccordion from '../components/FaqAccordion';
import Reveal from '../components/ui/Reveal';

const DOMAINS = [
  {
    code: '01',
    tag: 'Deductive · Rules',
    title: 'Logical Reasoning',
    description:
      'Evaluate deductive and inductive thinking through structured rules, syllogisms, and conditional sequences.',
    sampleLabel: 'Sample Logic Prompt',
    samplePrompt: 'All A are B. Some B are C. Which conclusion must hold?',
    sampleOptions: ['All A are C', 'No A are C', 'Cannot be determined'],
    icon: GitBranch,
  },
  {
    code: '02',
    tag: 'Quantitative · Ratios',
    title: 'Numerical Reasoning',
    description:
      'Measure quantitative fluency with number progressions, proportional relationships, and rapid calculation.',
    sampleLabel: 'Sample Sequence',
    samplePrompt: 'Identify the next value in the progression: 4, 12, 36, 108, ?',
    sampleOptions: ['216', '324', '432'],
    icon: Calculator,
  },
  {
    code: '03',
    tag: 'Matrices · Sequences',
    title: 'Pattern Recognition',
    description:
      'Identify underlying visual and symbolic rules across progressive matrices and multi-step sequences.',
    sampleLabel: 'Sample Matrix Rule',
    samplePrompt: 'Each row shifts clockwise by 90° while inverting fill parity.',
    sampleOptions: ['Top-Right Filled', 'Bottom-Left Hollow', 'Center Ring'],
    icon: Grid3X3,
  },
  {
    code: '04',
    tag: 'Rotation · 3D Form',
    title: 'Spatial Reasoning',
    description:
      'Assess mental rotation, geometric transformations, and 2D/3D structural visualization under time pressure.',
    sampleLabel: 'Sample Spatial Task',
    samplePrompt: 'Which unfolded net folds into the target isometric cube?',
    sampleOptions: ['Net A', 'Net B', 'Net C'],
    icon: Box,
  },
  {
    code: '05',
    tag: 'Non-Verbal · Analogies',
    title: 'Abstract Reasoning',
    description:
      'Solve non-verbal conceptual analogies and rule-inference puzzles independent of prior vocabulary.',
    sampleLabel: 'Sample Analogy',
    samplePrompt: 'Triangle : 3 Sides :: Hexagon : ? Sides (with 2× interior rotation)',
    sampleOptions: ['5 Sides', '6 Sides', '8 Sides'],
    icon: Shapes,
  },
  {
    code: '06',
    tag: 'Semantics · Inference',
    title: 'Verbal Reasoning',
    description:
      'Analyze semantic relationships, precise comprehension, and logical inference in written statements.',
    sampleLabel: 'Sample Verbal Inference',
    samplePrompt: 'Ephemeral is to Permanent as Candid is to ___?',
    sampleOptions: ['Evasive', 'Transparent', 'Direct'],
    icon: BookOpen,
  },
];

const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Calibrate & Begin',
    description:
      'Enter a distraction-free workspace with 31 curated items and a server-synchronized 9-minute timer.',
    previewLabel: 'Session Briefing',
    previewTitle: '31 Questions · 9:00 Limit',
    previewMeta: 'Auto-save enabled across 6 cognitive domains',
  },
  {
    step: '02',
    title: 'Solve at Your Pace',
    description:
      'Move freely with keyboard shortcuts, flag tricky items for review, and focus on one question at a time.',
    previewLabel: 'Active Question 14 / 31',
    previewTitle: 'Which number completes the sequence: 3, 9, 27, 81, ?',
    previewMeta: '07:42 remaining · Saved automatically',
  },
  {
    step: '03',
    title: 'Unlock Your Profile',
    description:
      'See exact raw scores, domain-by-domain accuracy bars, strengths, and download your verified PDF report.',
    previewLabel: 'Instant Breakdown',
    previewTitle: '27 / 31 Correct (87%)',
    previewMeta: 'Verified PDF certificate ready for download',
  },
];

const INTEGRITY_PILLARS = [
  {
    title: 'Server-Controlled Timing',
    description:
      'Session timers and answer evaluation execute on our backend so every attempt is consistent and tamper-resistant.',
    icon: Lock,
  },
  {
    title: 'Transparent Metrics',
    description:
      'We report exact raw scores, accuracy percentages, and domain breakdowns without fabricated claims.',
    icon: ShieldCheck,
  },
  {
    title: 'Distraction-Free Interface',
    description:
      'Engineered to keep your full attention on the problem in front of you across desktop, tablet, and mobile.',
    icon: Zap,
  },
  {
    title: 'Actionable Domain Insights',
    description:
      'Pinpoint which cognitive areas are strongest and where focused practice can improve speed and accuracy.',
    icon: Target,
  },
];

const FAQ_ITEMS = [
  {
    question: 'How long does the assessment take?',
    answer:
      'The standard assessment consists of 31 multiple-choice questions with a 9-minute countdown timer. Your answers are saved automatically as you progress, and the session submits automatically when time expires.',
  },
  {
    question: 'What cognitive areas are covered?',
    answer:
      'Questions span six core reasoning categories: Logical Reasoning, Numerical Reasoning, Pattern Recognition, Spatial Reasoning, Abstract Reasoning, and Verbal Reasoning.',
  },
  {
    question: 'Is this an official clinical IQ test?',
    answer:
      'No. Results provided by this platform are non-clinical cognitive performance estimates for personal insight and educational use. Official clinical IQ testing requires standardized administration by a licensed psychologist.',
  },
  {
    question: 'Can I review or change my answers before submitting?',
    answer:
      'Yes. You can move forward and backward between questions, mark questions for review, inspect unanswered items in the navigator, and confirm before submitting.',
  },
  {
    question: 'Can I download a PDF report of my results?',
    answer:
      'Yes. After completing an assessment, you can view your detailed performance breakdown and download a formatted PDF assessment report with a unique verification code.',
  },
];

export default function HomePage() {
  const [activeDomain, setActiveDomain] = useState(0);
  const [activeStep, setActiveStep] = useState(0);
  const currentDomain = DOMAINS[activeDomain];
  const currentStep = HOW_IT_WORKS_STEPS[activeStep];
  const ActiveDomainIcon = currentDomain.icon;

  return (
    <div id="home" className="bg-[#F6F4F0]">
      {/* 1. HERO SECTION (Editorial Orange & Black on Warm Stone with Layered Background) */}
      <section className="relative overflow-hidden bg-[#F6F4F0] pt-12 pb-16 sm:pt-16 sm:pb-24 lg:pt-20 lg:pb-28 border-b border-stone-200/80">
        {/* Animated Architectural Grid Pattern (radially masked) */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.72] [mask-image:radial-gradient(ellipse_80%_70%_at_50%_45%,#000_50%,transparent_100%)] animate-grid-drift"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(17,17,17,0.065) 1px, transparent 1px), linear-gradient(to bottom, rgba(17,17,17,0.065) 1px, transparent 1px)',
            backgroundSize: '44px 44px',
          }}
          aria-hidden="true"
        />

        {/* Warm Orange & Soft Cream Ambient Glows */}
        <div
          className="pointer-events-none absolute -top-24 right-[6%] w-[460px] h-[460px] rounded-full bg-[#FF5A1F]/18 blur-3xl animate-ambient-float"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute bottom-[-12%] left-[-4%] w-[400px] h-[400px] rounded-full bg-[#FF5A1F]/12 blur-3xl animate-ambient-float"
          style={{ animationDelay: '3s' }}
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute top-14 left-[18%] w-72 h-72 rounded-full bg-white/70 blur-2xl animate-ambient-float"
          style={{ animationDelay: '1.5s' }}
          aria-hidden="true"
        />

        {/* Floating Geometric Particles */}
        <span className="pointer-events-none absolute top-[20%] left-[12%] w-2 h-2 rounded-full bg-[#FF5A1F]/60 animate-drift-up" aria-hidden="true" />
        <span className="pointer-events-none absolute top-[28%] left-[44%] w-1.5 h-1.5 rounded-full bg-[#111111]/30 animate-drift-up" style={{ animationDelay: '1.2s' }} aria-hidden="true" />
        <span className="pointer-events-none absolute bottom-[24%] left-[26%] w-2 h-2 rounded-full bg-[#FF5A1F]/50 animate-drift-up" style={{ animationDelay: '2.4s' }} aria-hidden="true" />
        <span className="pointer-events-none absolute top-[18%] right-[14%] w-1.5 h-1.5 rounded-full bg-[#FF5A1F]/70 animate-drift-up" style={{ animationDelay: '3.2s' }} aria-hidden="true" />

        {/* Sweeping Animated Neural Signal Arcs */}
        <svg
          className="pointer-events-none absolute inset-0 w-full h-full"
          viewBox="0 0 1440 720"
          fill="none"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <path
            d="M-60 540 C260 440, 520 620, 860 360 S1320 120, 1520 220"
            stroke="rgba(17,17,17,0.12)"
            strokeWidth="1.4"
            className="animate-dash-flow"
            style={{ animationDuration: '9s' }}
          />
          <path
            d="M120 760 C420 560, 740 660, 1080 420 S1380 260, 1520 320"
            stroke="rgba(255,90,31,0.38)"
            strokeWidth="1.6"
            className="animate-dash-flow"
            style={{ animationDuration: '5.5s' }}
          />
          <path
            d="M-40 160 C280 260, 520 90, 880 210 S1260 110, 1480 180"
            stroke="rgba(255,90,31,0.2)"
            strokeWidth="1.2"
            className="animate-dash-flow"
            style={{ animationDuration: '7.5s' }}
          />
          <circle cx="480" cy="515" r="4" fill="#FF5A1F" className="animate-node-pulse" />
          <circle cx="860" cy="360" r="3.5" fill="#111111" opacity="0.35" className="animate-node-pulse" style={{ animationDelay: '1s' }} />
          <circle cx="1080" cy="420" r="4" fill="#FF5A1F" className="animate-node-pulse" style={{ animationDelay: '1.8s' }} />
        </svg>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
            {/* Left Editorial Typography */}
            <div className="lg:col-span-5 space-y-6 animate-fade-slide-up">
              <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.4rem] text-[#111111] tracking-tight leading-[1.08]">
                <span className="font-light block">Reveal your</span>
                <span className="font-extrabold block">brilliance with</span>
                <span className="font-extrabold block">
                  IQ <span className="text-[#FF5A1F]">test</span>
                </span>
              </h1>

              <p className="text-sm sm:text-base text-stone-600 leading-relaxed max-w-md">
                Check your cognitive reasoning in 9 minutes and get a detailed performance report across 6 domains.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <Link
                  to="/test"
                  className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full text-sm font-semibold text-white bg-[#111111] hover:bg-[#FF5A1F] shadow-sm transition-colors duration-200"
                >
                  Get Started
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/coding"
                  className="inline-flex items-center justify-center px-6 py-3.5 rounded-full text-sm font-semibold text-[#111111] border border-stone-300 bg-white/80 hover:border-[#FF5A1F] hover:text-[#FF5A1F] transition-colors"
                >
                  Coding Logic
                </Link>
              </div>
            </div>

            {/* Right Sculptural Brain Visual */}
            <div className="lg:col-span-7">
              <HeroIllustration />
            </div>
          </div>
        </div>
      </section>

      {/* 2. COGNITIVE DOMAINS (Interactive Asymmetric Spotlight) */}
      <section id="domains" className="relative overflow-hidden py-20 sm:py-28 bg-[#111111] text-white">
        {/* Subtle Orange Ambient Glow */}
        <div
          className="pointer-events-none absolute -top-32 right-[10%] w-96 h-96 rounded-full bg-[#FF5A1F]/15 blur-3xl animate-ambient-float"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-32 left-[5%] w-80 h-80 rounded-full bg-[#FF5A1F]/10 blur-3xl animate-ambient-float"
          style={{ animationDelay: '2.5s' }}
          aria-hidden="true"
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#FF5A1F] mb-2">
                Assessment Scope
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight">
                Six Core Cognitive Domains
              </h2>
              <p className="mt-3 text-stone-400 text-base leading-relaxed">
                Select any reasoning faculty to inspect how MYIQ evaluates analytical depth and speed.
              </p>
            </div>
            <Link
              to="/test"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold bg-[#FF5A1F] hover:bg-[#E54810] text-white transition-colors w-fit shrink-0"
            >
              Test All 6 Domains
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </Reveal>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            {/* Left Domain Selector List */}
            <Reveal delay={100} direction="left" className="lg:col-span-5 divide-y divide-white/10 border-y border-white/10 flex flex-col justify-between">
              {DOMAINS.map((domain, idx) => {
                const Icon = domain.icon;
                const isActive = activeDomain === idx;
                return (
                  <button
                    key={domain.title}
                    type="button"
                    onClick={() => setActiveDomain(idx)}
                    className={`w-full text-left py-4 px-3 flex items-center justify-between gap-4 transition-all cursor-pointer rounded-xl ${
                      isActive
                        ? 'bg-white/[0.06]'
                        : 'hover:bg-white/[0.03]'
                    }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span
                        className={`font-display text-xs font-bold tabular-nums transition-colors ${
                          isActive ? 'text-[#FF5A1F]' : 'text-stone-500'
                        }`}
                      >
                        {domain.code}
                      </span>
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                          isActive
                            ? 'bg-[#FF5A1F] text-white'
                            : 'bg-white/5 text-stone-400'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p
                          className={`font-display text-sm sm:text-base font-bold truncate transition-colors ${
                            isActive ? 'text-white' : 'text-stone-300'
                          }`}
                        >
                          {domain.title}
                        </p>
                        <p className="text-[11px] text-stone-500 truncate">{domain.tag}</p>
                      </div>
                    </div>

                    <span
                      className={`h-1.5 rounded-full transition-all duration-300 shrink-0 ${
                        isActive ? 'w-6 bg-[#FF5A1F]' : 'w-1.5 bg-white/15'
                      }`}
                    />
                  </button>
                );
              })}
            </Reveal>

            {/* Right Active Domain Spotlight Card */}
            <Reveal delay={180} direction="right" className="lg:col-span-7">
              <div
                key={currentDomain.code}
                className="h-full rounded-3xl bg-[#191919] border border-white/10 p-7 sm:p-9 flex flex-col justify-between space-y-6 animate-fade-slide-up"
              >
                <div className="space-y-5">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FF5A1F]/15 text-[#FF7A47] border border-[#FF5A1F]/25 text-xs font-semibold">
                      <ActiveDomainIcon className="w-3.5 h-3.5" />
                      Domain {currentDomain.code} / 06
                    </span>
                    <span className="text-xs font-medium text-stone-400">{currentDomain.tag}</span>
                  </div>

                  <div>
                    <h3 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
                      {currentDomain.title}
                    </h3>
                    <p className="mt-2.5 text-sm sm:text-base text-stone-300 leading-relaxed">
                      {currentDomain.description}
                    </p>
                  </div>

                  {/* Interactive Sample Item Preview */}
                  <div className="rounded-2xl bg-[#111111] border border-white/10 p-5 space-y-3.5">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#FF5A1F]">
                      {currentDomain.sampleLabel}
                    </p>
                    <p className="text-sm font-medium text-white leading-relaxed">
                      {currentDomain.samplePrompt}
                    </p>
                    <div className="flex flex-wrap gap-2 pt-1">
                      {currentDomain.sampleOptions.map((opt, i) => (
                        <span
                          key={opt}
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${
                            i === 1
                              ? 'bg-[#FF5A1F]/15 border-[#FF5A1F]/50 text-white'
                              : 'bg-white/5 border-white/10 text-stone-400'
                          }`}
                        >
                          {opt}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-white/10 flex items-center justify-between gap-4">
                  <span className="text-xs text-stone-400">
                    Included in every 31-question session
                  </span>
                  <Link
                    to="/test"
                    className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#FF5A1F] hover:text-white transition-colors"
                  >
                    Start Assessment
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 3. HOW IT WORKS (Editorial Interactive Stepper + Live Preview) */}
      <section id="how-it-works" className="py-20 sm:py-28 bg-[#F6F4F0] border-y border-stone-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            {/* Left Editorial Step List */}
            <Reveal direction="left" className="lg:col-span-6 space-y-8">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#FF5A1F] mb-2">
                  How It Works
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#111111] tracking-tight">
                  From briefing to verified report in nine minutes.
                </h2>
              </div>

              <div className="divide-y divide-stone-300/80 border-y border-stone-300/80">
                {HOW_IT_WORKS_STEPS.map((item, idx) => {
                  const isSelected = activeStep === idx;
                  return (
                    <button
                      key={item.step}
                      type="button"
                      onClick={() => setActiveStep(idx)}
                      className="w-full text-left py-5 sm:py-6 flex items-start gap-5 group cursor-pointer transition-colors"
                    >
                      <span
                        className={`font-display text-sm font-bold tabular-nums pt-0.5 transition-colors ${
                          isSelected ? 'text-[#FF5A1F]' : 'text-stone-400 group-hover:text-[#111111]'
                        }`}
                      >
                        {item.step}
                      </span>
                      <div className="flex-1 space-y-1.5">
                        <div className="flex items-center justify-between gap-3">
                          <h3
                            className={`font-display text-lg sm:text-xl font-bold transition-colors ${
                              isSelected ? 'text-[#111111]' : 'text-stone-600 group-hover:text-[#111111]'
                            }`}
                          >
                            {item.title}
                          </h3>
                          <span
                            className={`h-1.5 rounded-full transition-all duration-300 ${
                              isSelected ? 'w-8 bg-[#FF5A1F]' : 'w-2 bg-stone-300'
                            }`}
                          />
                        </div>
                        {isSelected && (
                          <p className="text-sm text-stone-600 leading-relaxed pr-4 animate-fade-slide-up">
                            {item.description}
                          </p>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </Reveal>

            {/* Right Interactive Product Preview */}
            <Reveal delay={150} direction="right" className="lg:col-span-6">
              <div
                key={currentStep.step}
                className="rounded-3xl bg-[#111111] text-white p-7 sm:p-9 shadow-[0_24px_60px_rgba(17,17,17,0.14)] space-y-6 animate-fade-slide-up"
              >
                <div className="flex items-center justify-between pb-4 border-b border-white/10">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#FF5A1F]">
                    {currentStep.previewLabel}
                  </span>
                  <span className="font-mono text-xs text-stone-400 tabular-nums">
                    STEP {currentStep.step} / 03
                  </span>
                </div>

                <h3 className="font-display text-xl sm:text-2xl font-bold leading-snug">
                  {currentStep.previewTitle}
                </h3>

                {activeStep === 0 && (
                  <div className="grid grid-cols-3 gap-3 pt-1">
                    {[
                      { k: 'Items', v: '31' },
                      { k: 'Timer', v: '09:00' },
                      { k: 'Domains', v: '6' },
                    ].map((m) => (
                      <div key={m.k} className="rounded-2xl bg-white/5 border border-white/10 p-4">
                        <p className="font-display text-xl font-bold tabular-nums">{m.v}</p>
                        <p className="text-[11px] text-stone-400 mt-0.5">{m.k}</p>
                      </div>
                    ))}
                  </div>
                )}

                {activeStep === 1 && (
                  <div className="grid grid-cols-2 gap-2.5 pt-1">
                    {['A · 162', 'B · 243', 'C · 324', 'D · 189'].map((opt, i) => (
                      <div
                        key={opt}
                        className={`rounded-xl px-4 py-3 text-sm font-medium border ${
                          i === 1
                            ? 'bg-[#FF5A1F]/15 border-[#FF5A1F] text-white'
                            : 'bg-white/5 border-white/10 text-stone-300'
                        }`}
                      >
                        {opt}
                      </div>
                    ))}
                  </div>
                )}

                {activeStep === 2 && (
                  <div className="space-y-3 pt-1">
                    {[
                      { name: 'Logical Reasoning', pct: 92 },
                      { name: 'Pattern Recognition', pct: 88 },
                      { name: 'Numerical Fluency', pct: 84 },
                    ].map((bar) => (
                      <div key={bar.name} className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="text-stone-300">{bar.name}</span>
                          <span className="text-[#FF5A1F] font-semibold tabular-nums">
                            {bar.pct}%
                          </span>
                        </div>
                        <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-[#FF5A1F]"
                            style={{ width: `${bar.pct}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="pt-4 border-t border-white/10 flex items-center justify-between text-xs text-stone-400">
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#FF5A1F]" />
                    {currentStep.previewMeta}
                  </span>
                  <Link
                    to="/test"
                    className="font-semibold text-white hover:text-[#FF5A1F] transition-colors"
                  >
                    Try now &rarr;
                  </Link>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 4. METHODOLOGY & INTEGRITY (Editorial Architectural Grid) */}
      <section id="about-iq" className="py-24 sm:py-32 bg-[#FAF9F6]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            {/* Left Editorial Header + Minimal Pillars */}
            <div className="lg:col-span-7 space-y-10">
              <Reveal className="space-y-3">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#FF5A1F]">
                  Methodology &amp; Integrity
                </p>
                <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.65rem] text-[#111111] tracking-tight leading-[1.1]">
                  <span className="font-light">Built on honest,</span>{' '}
                  <span className="font-extrabold">transparent psychometric design.</span>
                </h2>
                <p className="text-stone-600 text-base leading-relaxed max-w-xl">
                  No inflated scores or hidden formulas. Every metric is calculated from your exact responses and server-verified timing.
                </p>
              </Reveal>

              {/* Clean 2x2 Architectural Grid (Hairline-separated, zero boxy cards) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-8 pt-6 border-t border-stone-200/90">
                {INTEGRITY_PILLARS.map((pillar, idx) => {
                  const Icon = pillar.icon;
                  return (
                    <Reveal key={pillar.title} delay={idx * 90} className="group space-y-2.5">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-[#FFF3EE] border border-orange-200/80 text-[#FF5A1F] group-hover:bg-[#FF5A1F] group-hover:text-white flex items-center justify-center transition-colors duration-200">
                          <Icon className="w-3.5 h-3.5" />
                        </div>
                        <span className="font-mono text-[11px] font-semibold text-stone-400">
                          0{idx + 1}
                        </span>
                      </div>
                      <h3 className="font-display text-base font-bold text-[#111111]">
                        {pillar.title}
                      </h3>
                      <p className="text-sm text-stone-600 leading-relaxed">
                        {pillar.description}
                      </p>
                    </Reveal>
                  );
                })}
              </div>
            </div>

            {/* Right Sculpted Obsidian Spec Card */}
            <Reveal delay={180} direction="scale" className="lg:col-span-5">
              <div className="relative overflow-hidden rounded-[2rem] bg-[#111111] text-white p-8 sm:p-10 space-y-8 shadow-[0_28px_70px_rgba(17,17,17,0.16)]">
                <div
                  className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[#FF5A1F]/25 blur-3xl animate-ambient-float"
                  aria-hidden="true"
                />
                <div
                  className="pointer-events-none absolute -bottom-20 -left-20 w-56 h-56 rounded-full bg-[#FF5A1F]/10 blur-3xl"
                  aria-hidden="true"
                />

                <div className="flex items-center justify-between relative z-10">
                  <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-[#FF8A5C] border border-white/10 text-xs font-semibold">
                    <FileCheck2 className="w-3.5 h-3.5" />
                    Verified Engine
                  </span>
                  <span className="w-2 h-2 rounded-full bg-[#FF5A1F] animate-node-pulse" />
                </div>

                <div className="grid grid-cols-2 gap-4 relative z-10">
                  <div className="rounded-2xl bg-white/[0.05] border border-white/10 p-5">
                    <p className="font-display text-3xl font-extrabold text-white tabular-nums">
                      9:00
                    </p>
                    <p className="text-xs text-stone-400 mt-1">Server-synced timer</p>
                  </div>
                  <div className="rounded-2xl bg-white/[0.05] border border-white/10 p-5">
                    <p className="font-display text-3xl font-extrabold text-[#FF5A1F] tabular-nums">
                      100%
                    </p>
                    <p className="text-xs text-stone-400 mt-1">Raw metric clarity</p>
                  </div>
                </div>

                <p className="text-sm text-stone-300 leading-relaxed relative z-10">
                  Every answer is auto-saved in real time to our backend, protecting your progress against accidental refreshes or network drops.
                </p>

                <div className="pt-5 border-t border-white/10 flex items-center justify-between gap-4 relative z-10">
                  <span className="inline-flex items-center gap-2 text-xs text-stone-400">
                    <Clock className="w-4 h-4 text-[#FF5A1F]" />
                    Tamper-resistant scoring
                  </span>
                  <Link
                    to="/test"
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-xs font-semibold bg-[#FF5A1F] hover:bg-[#E54810] text-white transition-colors"
                  >
                    Start Session
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 5. FAQ SECTION */}
      <section id="faq" className="py-20 sm:py-24 bg-[#F6F4F0] border-t border-stone-200/80">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal className="text-center mb-10">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#FF5A1F] mb-2">
              Questions
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#111111] tracking-tight">
              Frequently Asked Questions
            </h2>
          </Reveal>

          <Reveal delay={120}>
            <FaqAccordion items={FAQ_ITEMS} />
          </Reveal>
        </div>
      </section>

      {/* 6. FINAL CTA */}
      <section className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8 bg-[#FAF9F6]">
        <Reveal direction="scale" className="relative overflow-hidden max-w-5xl mx-auto rounded-[2rem] bg-[#111111] px-6 py-14 sm:px-14 sm:py-16 text-center text-white shadow-[0_28px_70px_rgba(17,17,17,0.16)]">
          <div
            className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-96 h-48 rounded-full bg-[#FF5A1F]/20 blur-3xl"
            aria-hidden="true"
          />
          <div className="relative z-10">
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
              Ready to Benchmark Your Reasoning?
            </h2>
            <p className="mt-3 text-sm sm:text-base text-stone-300 max-w-xl mx-auto leading-relaxed">
              No clutter, no sign-up required to begin. Complete the 31-question session and review your cognitive breakdown immediately.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
              <Link
                to="/test"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full text-sm sm:text-base font-semibold text-white bg-[#FF5A1F] hover:bg-[#E54810] transition-colors"
              >
                Begin Assessment Now
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full text-sm sm:text-base font-semibold text-white bg-white/10 hover:bg-white/15 border border-white/10 transition-colors"
              >
                Create Free Account
              </Link>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
