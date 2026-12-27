import { Link } from 'react-router-dom';
import { BookOpen, FileText, GitCompare, Languages, MessageSquareText, ShieldAlert } from 'lucide-react';
import DisclaimerBanner from '../../components/DisclaimerBanner';

const FEATURE_SECTIONS = [
  {
    icon: FileText,
    title: 'Multi-Format Extraction & Scanned PDF OCR',
    points: [
      'Upload PDF, DOCX, and TXT documents up to 20 MB with strict MIME and extension validation.',
      'PyMuPDF & python-docx extract text while preserving page numbers and detecting clause headings.',
      'Automatic Tesseract OCR fallback handles scanned image-based PDFs when OCR is installed.'
    ]
  },
  {
    icon: Languages,
    title: 'Two-Column Simplification & Multilingual Output',
    points: [
      'Read the original document on the left alongside structured explanations on the right.',
      'Switch between Beginner, Intermediate, and Professional explanation depths.',
      'Generate summaries, takeaways, obligations, and clause breakdowns in English, Hindi, or Marathi.'
    ]
  },
  {
    icon: MessageSquareText,
    title: 'Retrieval-Augmented Generation (RAG) Document Chat',
    points: [
      'Each document is embedded and stored in an isolated FAISS vector index.',
      'Ask targeted questions about notice periods, penalties, deposits, or confidentiality.',
      'Every answer cites exact page numbers and sections—and clearly states when information is missing.'
    ]
  },
  {
    icon: ShieldAlert,
    title: 'Risk & Obligation Detection',
    points: [
      'Scans 10 clause categories including financial obligations, penalties, indemnity, and jurisdiction.',
      'Uses neutral flags (Informational, Review recommended, Important, Potentially concerning).',
      'Suggests specific review questions to ask the counterparty or an advocate.'
    ]
  },
  {
    icon: GitCompare,
    title: 'Text-Diff + AI Document Comparison',
    points: [
      'Combines deterministic SequenceMatcher text diffing with regex tracking of fees, dates, and notice periods.',
      'Highlights added, removed, and modified clauses side by side.',
      'Generates an AI summary explaining what the contractual edits mean in practice.'
    ]
  },
  {
    icon: BookOpen,
    title: 'Curated Indian Legal Glossary',
    points: [
      'Searchable definitions for Indemnity, Arbitration, Force Majeure, Consideration, Lock-in Period, and more.',
      'Includes Indian statutory references (e.g., Indian Contract Act, 1872) and Hindi/Marathi translations.'
    ]
  }
];

export default function FeaturesPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="max-w-3xl">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Platform Features</h1>
        <p className="mt-3 text-base text-slate-600">
          Every workflow in LegalEase AI separates what the document actually says from AI explanations and general
          statutory references.
        </p>
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        {FEATURE_SECTIONS.map((section) => {
          const Icon = section.icon;
          return (
            <div key={section.title} className="card p-6">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                  <Icon className="h-5 w-5" />
                </div>
                <h2 className="text-lg font-semibold text-slate-900">{section.title}</h2>
              </div>
              <ul className="mt-4 space-y-2.5 text-sm text-slate-600">
                {section.points.map((pt) => (
                  <li key={pt} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-600" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>

      <div className="mt-10 space-y-6">
        <DisclaimerBanner />
        <div className="flex justify-center">
          <Link to="/register" className="btn-primary px-6 py-3">
            Start Analyzing Documents
          </Link>
        </div>
      </div>
    </div>
  );
}
