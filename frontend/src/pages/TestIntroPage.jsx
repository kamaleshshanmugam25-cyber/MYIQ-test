import { Link } from 'react-router-dom';
import { Clock, ListChecks, ShieldAlert, ArrowLeft } from 'lucide-react';

export default function TestIntroPage() {
  return (
    <section className="py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#2563eb] hover:text-[#1d4ed8] mb-6"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Home
        </Link>

        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-8 sm:p-10 space-y-6">
          <div>
            <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-[#2563eb] border border-blue-100 mb-3">
              Assessment Briefing
            </span>
            <h1 className="text-3xl font-bold text-[#0a192f] tracking-tight">
              Ready to Start Your IQ Assessment?
            </h1>
            <p className="mt-2 text-slate-600 text-sm leading-relaxed">
              Review the session rules below. The interactive testing engine will be connected to the Django backend in Phase 6 once the database models and question bank are in place.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 flex items-start gap-3">
              <ListChecks className="w-5 h-5 text-[#2563eb] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-[#0a192f]">31 Questions</p>
                <p className="text-xs text-slate-600 mt-0.5">
                  Multiple-choice across 6 cognitive categories
                </p>
              </div>
            </div>
            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 flex items-start gap-3">
              <Clock className="w-5 h-5 text-[#2563eb] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-[#0a192f]">9 Minutes</p>
                <p className="text-xs text-slate-600 mt-0.5">
                  Server-enforced countdown timer with auto-submit
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 flex items-start gap-3 text-xs text-amber-900">
            <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <p>
              The live assessment session engine is scheduled for <strong>Phase 6</strong> (after Phase 3 database models, Phase 4 auth, and Phase 5 question bank seeding).
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
