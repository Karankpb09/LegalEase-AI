import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  MessageSquareText,
  RefreshCw,
  ShieldAlert,
  Sparkles
} from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { EXPLANATION_LEVELS, LANGUAGES } from '../../utils/constants';
import StatusBadge from '../../components/StatusBadge';
import DisclaimerBanner from '../../components/DisclaimerBanner';

export default function DocumentAnalysisPage() {
  const { id } = useParams();
  const { user } = useAuth();

  const [doc, setDoc] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [language, setLanguage] = useState(user?.preferredLanguage || 'English');
  const [level, setLevel] = useState(user?.preferredExplanationLevel || 'Beginner');
  const [activePage, setActivePage] = useState(1);
  const [selectedClauseId, setSelectedClauseId] = useState('');
  const [loadingDoc, setLoadingDoc] = useState(true);
  const [simplifying, setSimplifying] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      setLoadingDoc(true);
      setError('');
      try {
        const [docRes, analysisRes] = await Promise.all([
          api.get(`/documents/${id}`),
          api.get(`/analysis/${id}`, { params: { language, explanationLevel: level } }).catch(() => null)
        ]);
        if (!active) return;
        const fetchedDoc = docRes.data.data.document;
        setDoc(fetchedDoc);
        setActivePage(fetchedDoc.pages?.[0]?.pageNumber || 1);
        setSelectedClauseId(fetchedDoc.clauses?.[0]?.clauseId || '');
        if (analysisRes?.data?.data?.latest) {
          setAnalysis(analysisRes.data.data.latest);
        } else {
          setAnalysis(null);
        }
      } catch (err) {
        if (active) setError(err.message || 'Failed to load document.');
      } finally {
        if (active) setLoadingDoc(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [id, language, level]);

  const handleSimplify = async (forceRefresh = false) => {
    setSimplifying(true);
    setError('');
    try {
      const res = await api.post(`/analysis/${id}/simplify`, {
        language,
        explanationLevel: level,
        forceRefresh
      });
      setAnalysis(res.data.data.analysis);
    } catch (err) {
      setError(err.message || 'Failed to simplify document.');
    } finally {
      setSimplifying(false);
    }
  };

  const currentPageObj = useMemo(
    () => doc?.pages?.find((p) => p.pageNumber === activePage) || doc?.pages?.[0],
    [doc, activePage]
  );

  const selectedClauseObj = useMemo(
    () => doc?.clauses?.find((c) => c.clauseId === selectedClauseId),
    [doc, selectedClauseId]
  );

  const handleSelectClause = (clause) => {
    setSelectedClauseId(clause.clauseId);
    if (clause.pageNumber) {
      setActivePage(clause.pageNumber);
    }
  };

  if (loadingDoc) {
    return <div className="card animate-pulse p-8 text-sm text-slate-500">Loading document and analysis...</div>;
  }

  if (!doc) {
    return (
      <div className="card p-6 text-sm text-rose-700">
        {error || 'Document not found.'}
        <div className="mt-4">
          <Link to="/app/documents" className="btn-secondary text-xs">
            Back to My Documents
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-4 lg:flex-row lg:items-center">
        <div>
          <Link to="/app/documents" className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-800">
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to My Documents
          </Link>
          <div className="mt-1.5 flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">{doc.title}</h1>
            <StatusBadge value={doc.processingStatus} />
          </div>
          <p className="mt-1 text-xs text-slate-500">
            {doc.category} · {doc.pageCount} page(s) · {doc.clauses?.length || 0} detected clause(s)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="input-field w-auto py-2 text-xs font-medium"
            aria-label="Output language"
          >
            {LANGUAGES.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>

          <select
            value={level}
            onChange={(e) => setLevel(e.target.value)}
            className="input-field w-auto py-2 text-xs font-medium"
            aria-label="Explanation level"
          >
            {EXPLANATION_LEVELS.map((lvl) => (
              <option key={lvl} value={lvl}>
                {lvl}
              </option>
            ))}
          </select>

          <button
            type="button"
            disabled={simplifying || doc.processingStatus !== 'processed'}
            onClick={() => handleSimplify(Boolean(analysis))}
            className="btn-primary py-2 text-xs"
          >
            {simplifying ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
            {simplifying ? 'Analyzing...' : analysis ? 'Regenerate Explanation' : 'Simplify with AI'}
          </button>

          <Link to={`/app/chat?doc=${doc._id}`} className="btn-secondary py-2 text-xs">
            <MessageSquareText className="h-3.5 w-3.5" />
            RAG Chat
          </Link>
          <Link to={`/app/risks?doc=${doc._id}`} className="btn-secondary py-2 text-xs">
            <ShieldAlert className="h-3.5 w-3.5" />
            Risks
          </Link>
        </div>
      </div>

      {error && (
        <div role="alert" className="flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Two-Column Analysis Layout */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* LEFT COLUMN: Original Document + Page & Clause Navigation */}
        <div className="space-y-4 lg:col-span-5">
          <div className="card p-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h2 className="text-sm font-semibold text-slate-900">Original Document</h2>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={activePage <= 1}
                  onClick={() => setActivePage((p) => Math.max(1, p - 1))}
                  className="rounded border border-slate-200 p-1 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
                  aria-label="Previous page"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="px-2 text-xs font-medium text-slate-600">
                  Page {activePage} / {doc.pageCount || 1}
                </span>
                <button
                  type="button"
                  disabled={activePage >= (doc.pageCount || 1)}
                  onClick={() => setActivePage((p) => Math.min(doc.pageCount || 1, p + 1))}
                  className="rounded border border-slate-200 p-1 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
                  aria-label="Next page"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Clause Navigation Chips */}
            {doc.clauses?.length > 0 && (
              <div className="mt-3">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">Clause Navigation</p>
                <div className="mt-1.5 flex max-h-28 flex-wrap gap-1.5 overflow-y-auto">
                  {doc.clauses.map((cl) => (
                    <button
                      key={cl.clauseId}
                      type="button"
                      onClick={() => handleSelectClause(cl)}
                      className={`rounded-md border px-2 py-1 text-left text-[11px] font-medium transition-colors ${
                        selectedClauseId === cl.clauseId
                          ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      P{cl.pageNumber}: {cl.heading?.slice(0, 32)}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Selected Original Clause Highlight */}
            {selectedClauseObj && (
              <div className="mt-3 rounded-lg border border-indigo-200 bg-indigo-50/50 p-3">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-indigo-700">
                  Highlighted Clause · Page {selectedClauseObj.pageNumber}
                </p>
                <p className="mt-1 font-serif text-xs leading-relaxed text-slate-800 whitespace-pre-wrap">
                  {selectedClauseObj.text}
                </p>
              </div>
            )}

            {/* Full Page Text */}
            <div className="mt-3 max-h-[420px] overflow-y-auto rounded-lg border border-slate-200 bg-slate-50 p-4">
              <p className="whitespace-pre-wrap font-serif text-xs leading-relaxed text-slate-700">
                {currentPageObj?.text || 'No extracted text on this page.'}
              </p>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: AI Explanation, Takeaways, Terms, Implications, Recommendations */}
        <div className="space-y-4 lg:col-span-7">
          {!analysis ? (
            <div className="card p-8 text-center">
              <Sparkles className="mx-auto h-8 w-8 text-indigo-600" />
              <h2 className="mt-3 text-base font-semibold text-slate-900">
                Generate {language} Simplification ({level})
              </h2>
              <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-600">
                Click &ldquo;Simplify with AI&rdquo; above to generate an overview, clause-by-clause plain-language
                explanations, obligations, financial implications, and review recommendations.
              </p>
              <button
                type="button"
                disabled={simplifying || doc.processingStatus !== 'processed'}
                onClick={() => handleSimplify(false)}
                className="btn-primary mt-5"
              >
                {simplifying ? 'Generating...' : 'Simplify Document Now'}
              </button>
            </div>
          ) : (
            <>
              {/* Document Summary */}
              <div className="card p-5">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-semibold text-slate-900">AI Document Summary</h2>
                  <span className="rounded bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700">
                    {analysis.language} · {analysis.explanationLevel}
                  </span>
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-700">{analysis.summary?.overview}</p>

                {analysis.summary?.keyTakeaways?.length > 0 && (
                  <div className="mt-4">
                    <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">Key Takeaways</h3>
                    <ul className="mt-2 space-y-1.5 text-sm text-slate-700">
                      {analysis.summary.keyTakeaways.map((tk, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-600" />
                          <span>{tk}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {analysis.summary?.uncertaintyNotes?.length > 0 && (
                  <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                    <p className="font-semibold">Document Ambiguities / Missing Context:</p>
                    <ul className="mt-1 list-disc pl-4">
                      {analysis.summary.uncertaintyNotes.map((n, i) => (
                        <li key={i}>{n}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Clause-by-Clause Explanations */}
              <div className="space-y-3">
                <h2 className="text-base font-semibold text-slate-900">
                  Clause-by-Clause Breakdown ({analysis.simplifiedClauses?.length || 0})
                </h2>
                {(analysis.simplifiedClauses || []).map((cl) => (
                  <div
                    key={cl.clauseId}
                    onClick={() => handleSelectClause({ clauseId: cl.clauseId, pageNumber: cl.sourcePage })}
                    className={`card cursor-pointer p-5 transition-colors ${
                      selectedClauseId === cl.clauseId ? 'border-indigo-400 ring-1 ring-indigo-200' : 'hover:border-slate-300'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold text-slate-900">{cl.heading || cl.sourceSection || cl.clauseId}</h3>
                      <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                        Page {cl.sourcePage}
                      </span>
                    </div>

                    <p className="mt-2.5 text-sm leading-relaxed text-slate-800">{cl.simplifiedExplanation}</p>

                    {cl.keyTakeaway && (
                      <p className="mt-2.5 rounded-md bg-indigo-50/70 px-3 py-2 text-xs font-medium text-indigo-900">
                        Key Takeaway: {cl.keyTakeaway}
                      </p>
                    )}

                    <div className="mt-3 grid gap-3 text-xs sm:grid-cols-2">
                      {cl.possibleObligations?.length > 0 && (
                        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                          <p className="font-semibold text-slate-700">Obligations</p>
                          <ul className="mt-1 list-disc space-y-1 pl-4 text-slate-600">
                            {cl.possibleObligations.map((ob, i) => (
                              <li key={i}>{ob}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {cl.financialImplications && (
                        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                          <p className="font-semibold text-slate-700">Financial Implications</p>
                          <p className="mt-1 text-slate-600">{cl.financialImplications}</p>
                        </div>
                      )}
                    </div>

                    {cl.importantTerms?.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {cl.importantTerms.map((term, i) => (
                          <span key={i} className="rounded border border-slate-200 bg-white px-2 py-0.5 text-[11px] text-slate-700">
                            {term}
                          </span>
                        ))}
                      </div>
                    )}

                    {cl.recommendations?.length > 0 && (
                      <div className="mt-3 border-t border-slate-100 pt-2.5 text-xs text-slate-600">
                        <span className="font-semibold text-slate-700">Recommended check: </span>
                        {cl.recommendations.join(' · ')}
                      </div>
                    )}

                    {cl.uncertaintyNote && (
                      <p className="mt-2 text-xs italic text-amber-700">Note: {cl.uncertaintyNote}</p>
                    )}
                  </div>
                ))}
              </div>

              {/* Official Indian Reference Sources */}
              {analysis.legalReferences?.length > 0 && (
                <div className="card p-5">
                  <h2 className="text-sm font-semibold text-slate-900">Official Indian Statutory Reference Sources</h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Separated from your uploaded document text for general statutory context:
                  </p>
                  <div className="mt-3 space-y-2.5">
                    {analysis.legalReferences.map((ref, idx) => (
                      <div key={idx} className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-slate-900">{ref.sourceName}</span>
                          <a
                            href={ref.sourceUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-indigo-600 hover:underline"
                          >
                            Source <ExternalLink className="h-3 w-3" />
                          </a>
                        </div>
                        <p className="mt-1 text-slate-600">{ref.relevantSection}</p>
                        <p className="mt-1 text-slate-500">{ref.note}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}

          <DisclaimerBanner compact />
        </div>
      </div>
    </div>
  );
}
