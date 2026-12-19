import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useBrand } from '../context/BrandContext';

const PAGE_CONTENT = {
  about: {
    title: 'About MYIQ',
    subtitle: 'Structured cognitive reasoning assessments built for transparency and clarity.',
    sections: [
      {
        heading: 'Our Mission',
        body: 'MYIQ provides accessible, well-structured online cognitive assessments covering numerical, logical, pattern, abstract, spatial, and verbal reasoning.',
      },
      {
        heading: 'Assessment Integrity',
        body: 'Every test session uses server-controlled timers and backend answer evaluation to ensure consistent, fair scoring.',
      },
    ],
  },
  contact: {
    title: 'Contact Us',
    subtitle: 'Questions about your assessment, account, or platform feedback.',
    sections: [
      {
        heading: 'Support',
        body: 'For technical assistance, billing inquiries, or data requests, reach out to our support team via email.',
      },
      {
        heading: 'Response Time',
        body: 'We aim to respond to all inquiries within 1–2 business days.',
      },
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    subtitle: 'How we handle your account details and assessment data.',
    sections: [
      {
        heading: 'Data Collection',
        body: 'We collect only the information required to run your cognitive assessments, store your result history, and process optional report purchases.',
      },
      {
        heading: 'Security',
        body: 'Passwords are securely hashed, sessions are authenticated via JWT, and assessment answers are evaluated strictly on the server.',
      },
    ],
  },
  terms: {
    title: 'Terms and Conditions',
    subtitle: 'Guidelines for using the MYIQ assessment platform.',
    sections: [
      {
        heading: 'Platform Use',
        body: 'Assessments are intended for personal educational insight. Users agree not to attempt automated scraping, answer-key extraction, or session tampering.',
      },
      {
        heading: 'Accounts',
        body: 'You are responsible for maintaining the confidentiality of your login credentials.',
      },
    ],
  },
  'refund-policy': {
    title: 'Refund Policy',
    subtitle: 'Policy for optional detailed PDF reports and certificates.',
    sections: [
      {
        heading: 'Digital Reports',
        body: 'Because downloadable PDF reports and certificates are delivered immediately upon payment verification, refunds are evaluated case-by-case for duplicate charges or technical delivery failures.',
      },
    ],
  },
  disclaimer: {
    title: 'Assessment Disclaimer',
    subtitle: 'Important information about score interpretation.',
    sections: [
      {
        heading: 'Non-Clinical Assessment',
        body: 'MYIQ assessments are non-clinical and intended for personal insight and educational purposes only. Raw scores and percentages are not clinical IQ scores and do not constitute psychological or medical evaluation.',
      },
      {
        heading: 'Official Testing',
        body: 'For clinical, academic, or diagnostic IQ evaluation, please consult a licensed psychologist.',
      },
    ],
  },
};

export default function InfoPage({ pageKey }) {
  const { supportEmail } = useBrand();
  const content = PAGE_CONTENT[pageKey] || PAGE_CONTENT.about;

  return (
    <section className="py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#2563eb] hover:text-[#1d4ed8] mb-6"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Home
        </Link>

        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-8 sm:p-10 space-y-6">
          <div className="border-b border-slate-100 pb-6">
            <h1 className="text-3xl font-bold text-[#0a192f] tracking-tight">{content.title}</h1>
            <p className="mt-2 text-slate-600">{content.subtitle}</p>
          </div>

          <div className="space-y-6">
            {content.sections.map((sec) => (
              <div key={sec.heading}>
                <h2 className="text-lg font-semibold text-[#0a192f] mb-1.5">{sec.heading}</h2>
                <p className="text-sm text-slate-600 leading-relaxed">{sec.body}</p>
              </div>
            ))}

            {pageKey === 'contact' && (
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 text-sm text-slate-700">
                Support Email: <span className="font-semibold text-[#0a192f]">{supportEmail}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
