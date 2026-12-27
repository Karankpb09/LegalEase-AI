import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Building2,
  CheckCircle2,
  FileSearch,
  FileText,
  GitCompare,
  GraduationCap,
  Languages,
  MessageSquareText,
  Scale,
  ShieldAlert,
  ShieldCheck
} from 'lucide-react';
import DisclaimerBanner from '../../components/DisclaimerBanner';

const CAPABILITIES = [
  {
    icon: FileSearch,
    title: 'Clause-by-Clause Simplification',
    desc: 'Break dense Indian contracts, rental agreements, and regulatory circulars into plain language at Beginner, Intermediate, or Professional depth.'
  },
  {
    icon: MessageSquareText,
    title: 'Citation-Grounded AI Chat (RAG)',
    desc: 'Ask questions about notice periods, penalties, or obligations and receive answers grounded exclusively in your document with page references.'
  },
  {
    icon: ShieldCheck,
    title: 'Neutral Risk & Obligation Highlights',
    desc: 'Surface lock-in clauses, unilateral termination, indemnities, and jurisdiction terms with practical questions to review before signing.'
  },
  {
    icon: GitCompare,
    title: 'Deterministic Document Comparison',
    desc: 'Compare two contract versions side by side to spot added, removed, and modified clauses, fee changes, and notice period shifts.'
  },
  {
    icon: Languages,
    title: 'English, Hindi & Marathi',
    desc: 'Read simplified explanations, summaries, and glossary entries in English, Hindi, or Marathi while keeping original clause text intact.'
  },
  {
    icon: BookOpen,
    title: 'Curated Indian Legal Glossary',
    desc: 'Look up terms like Indemnity, Force Majeure, Arbitration, and Lock-in Period with Indian statutory context.'
  }
];

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Upload & Extract Safely',
    desc: 'Upload PDF (including scanned OCR), DOCX, or TXT agreements. Pages, headings, and clauses are structured inside an isolated FAISS index.'
  },
  {
    step: '02',
    title: 'Read Plain Explanations & Ask',
    desc: 'Inspect original clauses beside English, Hindi, or Marathi summaries, or chat directly with exact page-level citations.'
  },
  {
    step: '03',
    title: 'Check Risks & Compare Versions',
    desc: 'Review flagged obligations, financial caps, and side-by-side diffs between drafts before consulting an advocate or signing.'
  }
];

const AUDIENCE = [
  {
    icon: GraduationCap,
    title: 'Students & Employees',
    desc: 'Review offer letters, probation terms, training bonds, and 90-day notice clauses clearly.'
  },
  {
    icon: Building2,
    title: 'Tenants & Property Owners',
    desc: 'Check Leave & License lock-in periods, security deposit refund timelines, and maintenance duties.'
  },
  {
    icon: Briefcase,
    title: 'Freelancers & Small Businesses',
    desc: 'Spot uncapped indemnities, IP assignment terms, payment milestones, and arbitration seats.'
  }
];

const PREVIEW_MODES = {
  simplify: {
    label: 'Simplification',
    badge: 'Page 1 · Clause 3',
    original:
      '“The first 6 (six) months shall constitute a strict lock-in period. Vacating prior to expiry forfeits security deposit equivalent to remaining lock-in months.”',
    title: 'Plain-Language Explanation (Beginner)',
    body: 'You cannot leave the rented flat during the first 6 months without losing part or all of your security deposit for the remaining lock-in months.',
    tags: ['Lock-in Period', 'Security Deposit', '6 Months']
  },
  risk: {
    label: 'Risk Flag',
    badge: 'Review recommended',
    original:
      '“Post confirmation, the Employee must serve a 90 (ninety) days notice period, whereas the Company may terminate with 30 days notice.”',
    title: 'Asymmetric Notice Clause Highlighted',
    body: 'Notice periods differ between employer (30 days) and employee (90 days). Clarify whether notice buyout (salary in lieu) is mutually available.',
    tags: ['Termination Condition', 'Employment Agreement']
  },
  rag: {
    label: 'RAG Citation',
    badge: 'FAISS Verified · Page 2',
    original:
      'Question: “What happens if monthly license fee is delayed past the due date?”',
    title: 'Document-Grounded Answer',
    body: 'Per Clause 2 (Page 1), rent is due by the 5th of each month. Delay beyond the 10th attracts a late payment fee of INR 500 per day.',
    tags: ['Source: Page 1 · Clause 2', 'No Extrapolation']
  }
};

export default function LandingPage() {
  const [previewTab, setPreviewTab] = useState('simplify');
  const activePreview = PREVIEW_MODES[previewTab];

  return (
    <div className="bg-white">
      {/* Editorial Hero — Two-Color Legal Palette (Midnight Judicial Navy + Antique Brass) */}
      <section className="relative border-b border-slate-200 bg-[#f8f9fb]">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            {/* Left Editorial Column */}
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-brass-200 bg-brass-50 px-3.5 py-1 text-xs font-semibold text-brass-700">
                <Scale className="h-3.5 w-3.5 text-brass-600" />
                Indian Legal & Regulatory Document Intelligence
              </div>

              <h1 className="mt-5 text-3xl font-bold tracking-tight text-navy-900 sm:text-5xl sm:leading-[1.12]">
                Read complex legal agreements{' '}
                <span className="font-serif italic text-brass-700 underline decoration-brass-400/70 decoration-2 underline-offset-4">
                  with clarity
                </span>{' '}
                before you sign.
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
                LegalEase AI converts dense Indian contracts, rental deeds, offer letters, and government notifications
                into structured, citation-backed explanations in English, Hindi, and Marathi.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link to="/register" className="btn-primary px-6 py-3 text-sm">
                  Start Free Workspace
                  <ArrowRight className="h-4 w-4 text-brass-400" />
                </Link>
                <Link to="/features" className="btn-secondary px-6 py-3 text-sm">
                  Explore Capabilities
                </Link>
              </div>

              <div className="mt-8 grid grid-cols-1 gap-2.5 border-t border-slate-200 pt-6 text-xs font-medium text-slate-700 sm:grid-cols-3">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-brass-600" />
                  PDF, DOCX & TXT + OCR
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-brass-600" />
                  Isolated FAISS Vectors
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-brass-600" />
                  Page-Cited Answers
                </span>
              </div>
            </div>

            {/* Right Judicial Navy Interactive Preview Card */}
            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-2xl border border-navy-700 bg-navy-900 shadow-lg">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-navy-700 bg-navy-800 px-5 py-3.5">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-brass-400" />
                    <span className="text-xs font-semibold tracking-wide text-slate-200">
                      Sample Leave & License Preview
                    </span>
                  </div>
                  <div className="flex gap-1 rounded-lg bg-navy-900 p-1">
                    {Object.entries(PREVIEW_MODES).map(([key, item]) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setPreviewTab(key)}
                        className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${
                          previewTab === key
                            ? 'bg-brass-500 text-navy-900 font-semibold'
                            : 'text-slate-300 hover:text-white'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-4 p-5 sm:p-6">
                  <div className="rounded-xl border border-navy-700 bg-navy-800/80 p-4">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        Source Excerpt
                      </span>
                      <span className="rounded border border-brass-500/40 bg-brass-500/15 px-2 py-0.5 text-[11px] font-medium text-brass-400">
                        {activePreview.badge}
                      </span>
                    </div>
                    <p className="mt-2 font-serif text-sm leading-relaxed text-slate-200">
                      {activePreview.original}
                    </p>
                  </div>

                  <div className="rounded-xl border border-brass-200 bg-white p-4">
                    <div className="flex items-center gap-2">
                      <ShieldAlert className="h-4 w-4 text-brass-600" />
                      <p className="text-xs font-semibold uppercase tracking-wide text-navy-800">
                        {activePreview.title}
                      </p>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-slate-700">{activePreview.body}</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {activePreview.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-md border border-brass-200 bg-brass-50 px-2.5 py-0.5 text-[11px] font-medium text-brass-700"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3-Step Workflow Strip */}
      <section className="border-b border-slate-200 bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 md:grid-cols-3">
            {WORKFLOW_STEPS.map((item) => (
              <div key={item.step} className="flex gap-4">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-brass-200 bg-brass-50 font-serif text-sm font-bold text-brass-700">
                  {item.step}
                </span>
                <div>
                  <h2 className="text-base font-semibold text-navy-900">{item.title}</h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Capabilities Grid */}
      <section className="bg-[#f8f9fb] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-brass-700">Core Platform Modules</p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
              Practical intelligence for Indian contracts & circulars
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
              Built with strict user isolation, deterministic text comparison, and grounded retrieval—never fabricated
              citations.
            </p>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {CAPABILITIES.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="card p-6 transition-colors hover:border-brass-400"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-navy-800 text-brass-400">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-navy-900">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Who It Serves — Judicial Navy Showcase Band */}
      <section className="bg-navy-800 py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-brass-400">Built for Everyday Users</p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
                Clarity before every signature
              </h2>
            </div>
            <Link
              to="/register"
              className="inline-flex items-center gap-2 rounded-lg bg-brass-500 px-5 py-2.5 text-sm font-semibold text-navy-900 transition-colors hover:bg-brass-400"
            >
              Create Free Account
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {AUDIENCE.map((aud) => {
              const Icon = aud.icon;
              return (
                <div key={aud.title} className="rounded-xl border border-navy-700 bg-navy-900/70 p-6">
                  <Icon className="h-5 w-5 text-brass-400" />
                  <h3 className="mt-3 text-base font-semibold text-white">{aud.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">{aud.desc}</p>
                </div>
              );
            })}
          </div>

          <div className="mt-10">
            <DisclaimerBanner compact />
          </div>
        </div>
      </section>
    </div>
  );
}
