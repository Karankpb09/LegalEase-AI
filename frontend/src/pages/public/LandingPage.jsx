import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Building2,
  CheckCircle2,
  ChevronDown,
  FileCheck2,
  FileSearch,
  GitCompare,
  GraduationCap,
  Languages,
  Lock,
  MessageSquareText,
  Scale,
  ShieldAlert,
  Smartphone,
  Sparkles
} from 'lucide-react';
import DisclaimerBanner from '../../components/DisclaimerBanner';

const SCENARIOS = {
  rental: {
    label: 'Leave & License (Pune)',
    category: 'Rental Agreement',
    pages: '4 Pages · Registered Draft',
    clauseTitle: 'Clause 3 · Lock-in Period & Security Deposit',
    originalClause:
      '“The first 6 (six) months of this Agreement shall constitute a strict lock-in period for the Licensee. Vacating prior to expiry forfeits security deposit equivalent to remaining lock-in months.”',
    simplify: {
      English: {
        summary:
          'You are committed to staying for at least 6 months. Leaving early allows the landlord to deduct deposit money equal to the remaining lock-in months.',
        financial: 'Up to remaining months of rent deducted from INR 75,000 deposit.',
        tip: 'Check whether the lock-in applies equally to the landlord or only to the tenant.'
      },
      Hindi: {
        summary:
          'पहले 6 महीने तक आप मकान नहीं छोड़ सकते। यदि आप इस अवधि से पहले खाली करते हैं, तो बचे हुए महीनों के बराबर सुरक्षा जमा राशि कट सकती है।',
        financial: 'INR 75,000 की सुरक्षा जमा राशि से शेष लॉक-इन महीनों का किराया काटा जा सकता है।',
        tip: 'जांचें कि यह लॉक-इन नियम मकान मालिक और किरायेदार दोनों पर बराबर लागू है या नहीं।'
      },
      Marathi: {
        summary:
          'कराराचे पहिले ६ महिने लॉक-इन कालावधी आहेत. या मुदतीपूर्वी घर सोडल्यास उर्वरित महिन्यांच्या भाड्याइतकी अनामत रक्कम कापली जाऊ शकते.',
        financial: 'INR 75,000 अनामत रकमेतून उर्वरित लॉक-इन महिन्यांची रक्कम वजा होऊ शकते.',
        tip: 'हा लॉक-इन कालावधी मालक आणि भाडेकरू दोघांनाही समान लागू आहे का ते तपासा.'
      }
    },
    rag: {
      question: 'When will my security deposit be refunded after moving out?',
      answer:
        'Under Clause 2 (Page 1), the interest-free refundable security deposit of INR 75,000 is refundable within 30 days of handing over vacant possession, subject to deductions for unpaid utility bills or damages beyond normal wear and tear.',
      citation: 'Page 1 · Clause 2 · Monthly License Fee & Deposit'
    },
    risk: {
      severity: 'Review recommended',
      category: 'Lock-in & Forfeiture',
      reason: 'One-sided 6-month lock-in with deposit forfeiture and no mutual exit protection if landlord sells or repairs.',
      questionToAsk: 'Can we cap early exit deduction to actual vacant days or 1 month notice after month 3?'
    },
    diff: {
      heading: 'Clause 2 & 3 Revisions (Draft v1 → v2)',
      segments: [
        { type: 'equal', text: 'Monthly license fee of' },
        { type: 'removed', text: 'INR 24,000' },
        { type: 'added', text: 'INR 26,500' },
        { type: 'equal', text: 'with' },
        { type: 'removed', text: '30 days' },
        { type: 'added', text: '60 days' },
        { type: 'equal', text: 'prior written notice after' },
        { type: 'removed', text: '6-month' },
        { type: 'added', text: '8-month' },
        { type: 'equal', text: 'lock-in period.' }
      ]
    }
  },
  employment: {
    label: 'Employment Offer (Bengaluru)',
    category: 'Employment Agreement',
    pages: '6 Pages · Appointment Letter',
    clauseTitle: 'Clause 2 & 4 · Notice Period & Training Bond',
    originalClause:
      '“Post confirmation, the Employee must serve a 90 (ninety) days notice period, whereas the Company may terminate with 30 days notice. Resignation within 12 months requires reimbursing INR 1,00,000 training costs.”',
    simplify: {
      English: {
        summary:
          'After probation, you must give 90 days notice to resign while the company can end your job with 30 days notice. Leaving within 1 year triggers a INR 1,00,000 bond demand.',
        financial: 'INR 1,00,000 reimbursement claim if resigning within 12 months.',
        tip: 'Verify whether notice buyout is permitted and ask what documented training costs justify INR 1,00,000.'
      },
      Hindi: {
        summary:
          'कन्फर्मेशन के बाद आपको इस्तीफा देने के लिए 90 दिन का नोटिस देना होगा, जबकि कंपनी 30 दिन के नोटिस पर समाप्त कर सकती है। 12 महीने के भीतर छोड़ने पर INR 1,00,000 का बॉन्ड मांगा जा सकता है।',
        financial: '12 महीने से पहले नौकरी छोड़ने पर INR 1,00,000 की मांग।',
        tip: 'पूछें कि क्या नोटिस बायआउट उपलब्ध है और प्रशिक्षण लागत का विवरण क्या है।'
      },
      Marathi: {
        summary:
          'कायम झाल्यानंतर तुम्हाला राजीनाम्यासाठी ९० दिवसांची नोटीस द्यावी लागेल, तर कंपनी ३० दिवसांच्या नोटीसवर सेवा समाप्त करू शकते. १२ महिन्यांच्या आत सोडल्यास INR १,००,००० प्रशिक्षण खर्च मागितला जाऊ शकतो.',
        financial: '१२ महिन्यांपूर्वी नोकरी सोडल्यास INR १,००,००० भरावे लागू शकतात.',
        tip: 'नोटीस बायआउटचा पर्याय आहे का आणि प्रशिक्षण खर्चाचा तपशील काय आहे हे विचारा.'
      }
    },
    rag: {
      question: 'What is the notice period during my probation?',
      answer:
        'Per Clause 2 (Page 1), during the 6-month probation period either party may terminate employment by giving 15 days written notice. The 90-day employee notice applies only post confirmation.',
      citation: 'Page 1 · Clause 2 · Probation and Notice Period'
    },
    risk: {
      severity: 'Potentially concerning',
      category: 'Asymmetric Notice & Training Bond',
      reason: '90-day employee notice vs 30-day employer notice plus a flat INR 1,00,000 early-resignation reimbursement.',
      questionToAsk: 'Can notice period be made mutual (60 days) and training reimbursement pro-rated to actual external costs?'
    },
    diff: {
      heading: 'Clause 2 Revisions (Revised Offer)',
      segments: [
        { type: 'equal', text: 'Post confirmation notice period:' },
        { type: 'removed', text: '60 days mutual' },
        { type: 'added', text: '90 days Employee / 30 days Company' },
        { type: 'equal', text: 'and training reimbursement' },
        { type: 'removed', text: 'INR 50,000' },
        { type: 'added', text: 'INR 1,00,000' },
        { type: 'equal', text: 'within 12 months.' }
      ]
    }
  },
  loan: {
    label: 'NBFC Loan Agreement (KFS)',
    category: 'Loan Agreement',
    pages: '8 Pages · Sanction & KFS',
    clauseTitle: 'Clause 5 · Foreclosure & Penal Charges',
    originalClause:
      '“Pre-closure prior to 12 EMIs shall attract foreclosure charges at 4% + applicable GST on principal outstanding. Delayed EMI shall attract penal charges of 2% per month.”',
    simplify: {
      English: {
        summary:
          'If you close the loan before paying 12 EMIs, you pay a 4% + GST fee on the remaining loan balance. Late EMI payments incur an extra 2% monthly penal charge.',
        financial: '4% + GST foreclosure fee + 2%/month penal charge on overdue EMIs.',
        tip: 'Compare these figures with the RBI-mandated Key Fact Statement (KFS) and check if floating-rate individual loans are exempt.'
      },
      Hindi: {
        summary:
          '12 ईएमआई से पहले पूरा लोन बंद करने पर बकाया मूलधन पर 4% + जीएसटी शुल्क लगेगा। देरी से ईएमआई भरने पर प्रति माह 2% दंडात्मक शुल्क लगेगा।',
        financial: 'बकाया राशि पर 4% + GST प्री-क्लोजर शुल्क और 2% मासिक दंड।',
        tip: 'RBI के Key Fact Statement (KFS) से मिलान करें और पूछें कि क्या फ्लोटिंग रेट लोन पर छूट लागू है।'
      },
      Marathi: {
        summary:
          '१२ हप्त्यांपूर्वी कर्ज बंद केल्यास उर्वरित मुदलावर ४% + GST शुल्क लागेल. हप्ता उशिरा भरल्यास दरमहा २% दंडात्मक शुल्क आकारले जाईल.',
        financial: 'उर्वरित रकमेवर ४% + GST फोरक्लोजर शुल्क आणि २% मासिक दंड.',
        tip: 'RBI च्या Key Fact Statement (KFS) सोबत अटी तपासा.'
      }
    },
    rag: {
      question: 'Can I prepay the loan without penalty after 12 months?',
      answer:
        'According to Clause 5 (Page 3), the 4% + GST foreclosure charge applies specifically to pre-closure prior to 12 EMIs. The document does not specify a fee after 12 EMIs—confirm the post-12-EMI schedule in the KFS.',
      citation: 'Page 3 · Clause 5 · Foreclosure & Penal Charges'
    },
    risk: {
      severity: 'Important',
      category: 'Financial & Penalty Clauses',
      reason: '4% + GST early foreclosure fee and 2% monthly penal interest can significantly raise total borrowing cost.',
      questionToAsk: 'Is there a zero-foreclosure window after 12 EMIs, and is penal charge calculated only on overdue EMI?'
    },
    diff: {
      heading: 'Sanction Terms Update (v1 → v2)',
      segments: [
        { type: 'equal', text: 'Pre-closure fee:' },
        { type: 'removed', text: '2% on principal' },
        { type: 'added', text: '4% + GST on principal outstanding' },
        { type: 'equal', text: 'prior to' },
        { type: 'removed', text: '6 EMIs' },
        { type: 'added', text: '12 EMIs' },
        { type: 'equal', text: '.' }
      ]
    }
  }
};

const WORKBENCH_TABS = [
  { id: 'simplify', label: 'Two-Column Simplifier', icon: FileSearch },
  { id: 'rag', label: 'Citation RAG Chat', icon: MessageSquareText },
  { id: 'risk', label: 'Risk Radar', icon: ShieldAlert },
  { id: 'diff', label: 'Version Diff', icon: GitCompare }
];

const FAQS = [
  {
    q: 'Does LegalEase AI give binding legal advice?',
    a: 'No. LegalEase AI provides informational plain-language explanations, structured highlights, and grounded document Q&A. Severity flags highlight clauses worth reviewing and never declare a clause illegal or unenforceable. Always consult a qualified advocate before signing critical agreements.'
  },
  {
    q: 'How do you prevent AI hallucinations or fake page numbers?',
    a: 'Every uploaded document is split into page-tagged chunks and indexed inside its own isolated FAISS vector store. During RAG chat, the LLM receives only retrieved chunks wrapped inside strict untrusted-data delimiters and is instructed to cite exact page numbers or explicitly report when information is missing.'
  },
  {
    q: 'Which file formats and languages are supported?',
    a: 'You can upload PDF (including scanned image PDFs via Tesseract OCR), DOCX, and TXT files up to 10 MB each (100 MB per account). Explanations, summaries, and glossary entries are supported in English, Hindi, and Marathi.'
  }
];

export default function LandingPage() {
  const [scenarioKey, setScenarioKey] = useState('rental');
  const [activeTab, setActiveTab] = useState('simplify');
  const [lang, setLang] = useState('English');
  const [openFaq, setOpenFaq] = useState(0);

  const scenario = SCENARIOS[scenarioKey];
  const sim = scenario.simplify[lang];

  return (
    <div className="bg-white">
      {/* Architectural SaaS Hero + Interactive Product Workbench */}
      <section
        className="border-b border-slate-200 bg-[#f8f9fb]"
        style={{
          backgroundImage: 'radial-gradient(#cbd5e1 1px, transparent 1px)',
          backgroundSize: '24px 24px'
        }}
      >
        <div className="mx-auto max-w-7xl px-4 pb-16 pt-12 sm:px-6 lg:px-8 lg:pt-16">
          {/* Centered Command Headline */}
          <div className="mx-auto max-w-3xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-brass-200 bg-white px-3.5 py-1 text-xs font-semibold text-brass-700 shadow-sm">
              <Scale className="h-3.5 w-3.5 text-brass-600" />
              Indian Legal & Regulatory Document Intelligence · EN / हिन्दी / मराठी
            </div>

            <h1 className="mt-5 text-3xl font-bold tracking-tight text-navy-900 sm:text-5xl sm:leading-[1.12]">
              Don&apos;t just sign contracts.{' '}
              <span className="font-serif italic text-brass-700 underline decoration-brass-400/70 decoration-2 underline-offset-4">
                Interrogate every clause
              </span>{' '}
              first.
            </h1>

            <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
              Upload Indian rental deeds, employment offers, loan agreements, or regulatory notifications. Get
              citation-backed RAG answers, multilingual plain-language breakdowns, and side-by-side version diffs.
            </p>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <Link to="/register" className="btn-primary px-6 py-3 text-sm">
                Launch Free Workspace
                <ArrowRight className="h-4 w-4 text-brass-400" />
              </Link>
              <Link to="/login" className="btn-secondary px-6 py-3 text-sm">
                Sign In (Email / Google)
              </Link>
              <a
                href="/downloads/legalease-ai.apk"
                download="LegalEase-AI.apk"
                className="inline-flex items-center gap-2 rounded-lg border border-brass-300 bg-brass-50 px-5 py-3 text-sm font-medium text-navy-900 transition-colors hover:bg-brass-100"
              >
                <Smartphone className="h-4 w-4 text-brass-700" />
                Download Android App (.apk)
              </a>
            </div>
          </div>

          {/* Interactive Live Product Workbench Showcase */}
          <div className="mt-10 overflow-hidden rounded-2xl border border-navy-700 bg-navy-900 shadow-xl">
            {/* Window Top Bar with Scenario Selector */}
            <div className="flex flex-col justify-between gap-3 border-b border-navy-700 bg-navy-800 px-4 py-3 sm:flex-row sm:items-center sm:px-6">
              <div className="flex flex-wrap items-center gap-2">
                <span className="mr-1 text-[11px] font-semibold uppercase tracking-wider text-brass-400">
                  Interactive Demo · Sample Docs:
                </span>
                {Object.entries(SCENARIOS).map(([key, sc]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setScenarioKey(key)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                      scenarioKey === key
                        ? 'bg-brass-500 font-semibold text-navy-900'
                        : 'border border-navy-600 bg-navy-900/60 text-slate-300 hover:text-white'
                    }`}
                  >
                    {sc.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1 rounded-lg border border-navy-700 bg-navy-900 p-1 self-start sm:self-auto">
                {['English', 'Hindi', 'Marathi'].map((l) => (
                  <button
                    key={l}
                    type="button"
                    onClick={() => setLang(l)}
                    className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${
                      lang === l ? 'bg-navy-700 text-brass-400' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {l === 'Hindi' ? 'हिन्दी' : l === 'Marathi' ? 'मराठी' : 'English'}
                  </button>
                ))}
              </div>
            </div>

            {/* Workbench Body */}
            <div className="grid lg:grid-cols-12">
              {/* Left Tool Selector */}
              <div className="border-b border-navy-700/80 bg-navy-900 p-4 lg:col-span-3 lg:border-b-0 lg:border-r">
                <p className="px-2 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Intelligence Modules
                </p>
                <div className="mt-2 grid grid-cols-2 gap-1.5 lg:grid-cols-1">
                  {WORKBENCH_TABS.map((tab) => {
                    const Icon = tab.icon;
                    const active = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-xs font-medium transition-colors ${
                          active
                            ? 'border-l-2 border-brass-500 bg-navy-700 text-white'
                            : 'border-l-2 border-transparent text-slate-300 hover:bg-navy-800 hover:text-white'
                        }`}
                      >
                        <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-brass-400' : 'text-slate-400'}`} />
                        <span className="truncate">{tab.label}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-5 hidden rounded-xl border border-navy-700 bg-navy-800/70 p-3.5 text-[11px] text-slate-300 lg:block">
                  <p className="font-semibold text-brass-400">{scenario.category}</p>
                  <p className="mt-1 text-slate-400">{scenario.pages}</p>
                  <p className="mt-2 leading-relaxed text-slate-300">
                    Click tabs above or switch between English, हिन्दी, and मराठी to preview live output structure.
                  </p>
                </div>
              </div>

              {/* Right Two-Pane Output */}
              <div className="bg-white p-5 sm:p-6 lg:col-span-9">
                {activeTab === 'simplify' && (
                  <div className="grid gap-5 md:grid-cols-2">
                    <div className="rounded-xl border border-slate-200 bg-[#f8f9fb] p-4">
                      <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
                        <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                          Original Clause
                        </span>
                        <span className="rounded bg-navy-800 px-2 py-0.5 text-[10px] font-medium text-brass-400">
                          {scenario.clauseTitle}
                        </span>
                      </div>
                      <p className="mt-3 font-serif text-sm leading-relaxed text-navy-900">
                        {scenario.originalClause}
                      </p>
                    </div>

                    <div className="rounded-xl border border-brass-200 bg-brass-50/40 p-4">
                      <div className="flex items-center justify-between border-b border-brass-200 pb-2.5">
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-navy-800">
                          <Sparkles className="h-3.5 w-3.5 text-brass-600" />
                          Plain-Language Explanation ({lang})
                        </span>
                      </div>
                      <p className="mt-3 text-sm leading-relaxed text-slate-800">{sim.summary}</p>
                      <div className="mt-3 space-y-2 text-xs">
                        <div className="rounded-lg border border-brass-200 bg-white px-3 py-2">
                          <span className="font-semibold text-navy-800">Financial Impact: </span>
                          <span className="text-slate-700">{sim.financial}</span>
                        </div>
                        <div className="rounded-lg border border-slate-200 bg-white px-3 py-2">
                          <span className="font-semibold text-navy-800">Verify Before Signing: </span>
                          <span className="text-slate-700">{sim.tip}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'rag' && (
                  <div className="space-y-4">
                    <div className="flex justify-end">
                      <div className="max-w-lg rounded-xl bg-navy-800 px-4 py-3 text-sm text-white">
                        {scenario.rag.question}
                      </div>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-[#f8f9fb] p-4">
                      <p className="text-sm leading-relaxed text-slate-800">{scenario.rag.answer}</p>
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3">
                        <span className="rounded-md border border-brass-200 bg-brass-50 px-2.5 py-1 text-xs font-semibold text-brass-700">
                          Verified Citation · {scenario.rag.citation}
                        </span>
                        <span className="text-[11px] text-slate-500">
                          Retrieved from document-isolated FAISS index
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'risk' && (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-bold text-navy-900">{scenario.risk.category}</span>
                      <span className="rounded-md border border-brass-200 bg-brass-50 px-2.5 py-1 text-xs font-semibold text-brass-700">
                        {scenario.risk.severity}
                      </span>
                    </div>
                    <p className="rounded-lg border border-slate-200 bg-[#f8f9fb] p-3.5 font-serif text-xs leading-relaxed text-slate-700">
                      {scenario.originalClause}
                    </p>
                    <div className="grid gap-3 text-xs sm:grid-cols-2">
                      <div className="rounded-lg border border-slate-200 p-3.5">
                        <p className="font-semibold text-navy-800">Why It Is Flagged</p>
                        <p className="mt-1 leading-relaxed text-slate-600">{scenario.risk.reason}</p>
                      </div>
                      <div className="rounded-lg border border-brass-200 bg-brass-50/50 p-3.5">
                        <p className="font-semibold text-navy-800">Question to Ask Counterparty</p>
                        <p className="mt-1 leading-relaxed text-slate-700">{scenario.risk.questionToAsk}</p>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'diff' && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-navy-900">{scenario.diff.heading}</span>
                      <span className="rounded bg-navy-50 px-2.5 py-0.5 text-xs font-medium text-navy-800">
                        SequenceMatcher + Regex Diff
                      </span>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-[#f8f9fb] p-4 text-sm leading-relaxed text-slate-800">
                      {scenario.diff.segments.map((seg, idx) => {
                        if (seg.type === 'removed') {
                          return (
                            <del key={idx} className="mx-1 rounded bg-rose-100 px-1.5 py-0.5 text-rose-800">
                              {seg.text}
                            </del>
                          );
                        }
                        if (seg.type === 'added') {
                          return (
                            <mark key={idx} className="mx-1 rounded bg-emerald-100 px-1.5 py-0.5 font-medium text-emerald-900">
                              {seg.text}
                            </mark>
                          );
                        }
                        return <span key={idx}> {seg.text} </span>;
                      })}
                    </div>
                    <p className="text-xs text-slate-500">
                      Exact textual differences are computed deterministically before AI summarizes what the edits mean.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bento Intelligence Grid */}
      <section className="border-b border-slate-200 bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-brass-700">Built for Real Documents</p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
              Four engines working together inside one workspace
            </h2>
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-12">
            {/* Wide Bento 1: RAG Pipeline */}
            <div className="card p-6 lg:col-span-7">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-navy-800 text-brass-400">
                  <MessageSquareText className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-navy-900">Citation-Grounded RAG Pipeline</h3>
                  <p className="text-xs text-slate-500">Strict document-level FAISS isolation with zero invented pages</p>
                </div>
              </div>
              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  ['01 · Extract', 'PyMuPDF, DOCX & Tesseract OCR'],
                  ['02 · Segment', 'Page numbers & clause headings'],
                  ['03 · Vectorize', 'Per-document FAISS index'],
                  ['04 · Cite', 'Grounded answer + page badge']
                ].map(([title, sub]) => (
                  <div key={title} className="rounded-lg border border-slate-200 bg-[#f8f9fb] p-3">
                    <p className="text-xs font-bold text-navy-800">{title}</p>
                    <p className="mt-1 text-[11px] leading-snug text-slate-600">{sub}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Bento 2: Multilingual & Depth */}
            <div className="card p-6 lg:col-span-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-navy-800 text-brass-400">
                  <Languages className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-navy-900">Multilingual & 3-Depth Explanations</h3>
                  <p className="text-xs text-slate-500">Read in the language & detail level you prefer</p>
                </div>
              </div>
              <div className="mt-5 flex flex-wrap gap-2">
                {['English', 'हिन्दी (Hindi)', 'मराठी (Marathi)'].map((l) => (
                  <span key={l} className="rounded-md border border-brass-200 bg-brass-50 px-3 py-1 text-xs font-semibold text-brass-700">
                    {l}
                  </span>
                ))}
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {['Beginner', 'Intermediate', 'Professional'].map((lvl) => (
                  <span key={lvl} className="rounded-md border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-navy-800">
                    {lvl}
                  </span>
                ))}
              </div>
            </div>

            {/* Bento 3: Risk + Glossary */}
            <div className="card p-6 lg:col-span-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-navy-800 text-brass-400">
                  <BookOpen className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-navy-900">10-Category Risk Radar & Glossary</h3>
                  <p className="text-xs text-slate-500">Neutral review labels + 14 curated Indian legal terms</p>
                </div>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-slate-600">
                Flags financial obligations, penalties, lock-ins, indemnities, arbitration, and jurisdiction alongside
                verified statutory context from India Code, RBI, MCA, and Labour portals.
              </p>
            </div>

            {/* Wide Bento 4: Security & Access */}
            <div className="card p-6 lg:col-span-7">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-navy-800 text-brass-400">
                  <Lock className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-navy-900">Security, Isolation & Free-Tier Reliability</h3>
                  <p className="text-xs text-slate-500">Designed for safe document handling</p>
                </div>
              </div>
              <div className="mt-4 grid gap-2.5 text-xs text-slate-700 sm:grid-cols-2">
                <span className="inline-flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-brass-600" />
                  Google OAuth 2.0 + Email/Password JWT auth
                </span>
                <span className="inline-flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-brass-600" />
                  30-minute automatic inactivity logout
                </span>
                <span className="inline-flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-brass-600" />
                  Prompt-injection untrusted-data boundaries
                </span>
                <span className="inline-flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-brass-600" />
                  10 MB per-file & 100 MB per-account quota
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Audience & FAQ */}
      <section className="bg-[#f8f9fb] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-brass-700">Who Uses LegalEase AI</p>
              <h2 className="text-2xl font-bold text-navy-900">Built for everyday Indian agreements</h2>
              <div className="space-y-3 pt-2">
                {[
                  [GraduationCap, 'Students & Employees', 'Offer letters, probation, notice periods & bonds'],
                  [Building2, 'Tenants & Property Owners', 'Leave & License lock-in, deposits & maintenance'],
                  [Briefcase, 'Freelancers & Small Businesses', 'Client MSAs, NDAs, IP ownership & payments'],
                  [FileCheck2, 'Citizens & Consumers', 'Loan KFS sheets, privacy policies & circulars']
                ].map(([Icon, title, desc]) => (
                  <div key={title} className="card flex items-start gap-3.5 p-4">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-navy-800 text-brass-400">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-navy-900">{title}</h3>
                      <p className="text-xs text-slate-600">{desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7">
              <p className="text-xs font-semibold uppercase tracking-wider text-brass-700">Common Questions</p>
              <h2 className="mt-1 text-2xl font-bold text-navy-900">Transparency & Limitations</h2>
              <div className="mt-5 space-y-3">
                {FAQS.map((item, idx) => {
                  const open = openFaq === idx;
                  return (
                    <div key={item.q} className="card overflow-hidden">
                      <button
                        type="button"
                        onClick={() => setOpenFaq(open ? -1 : idx)}
                        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-navy-900"
                      >
                        <span>{item.q}</span>
                        <ChevronDown
                          className={`h-4 w-4 shrink-0 text-brass-600 transition-transform ${
                            open ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                      {open && (
                        <div className="border-t border-slate-100 px-5 py-3.5 text-sm leading-relaxed text-slate-600">
                          {item.a}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="mt-6">
                <DisclaimerBanner />
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
