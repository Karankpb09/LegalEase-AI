import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AlertCircle, RefreshCw, ShieldAlert } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { LANGUAGES } from '../../utils/constants';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';
import DisclaimerBanner from '../../components/DisclaimerBanner';

const SEVERITY_FILTERS = ['All', 'Potentially concerning', 'Important', 'Review recommended', 'Informational'];

export default function RiskAnalysisPage() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [documents, setDocuments] = useState([]);
  const [selectedDocId, setSelectedDocId] = useState(searchParams.get('doc') || '');
  const [language, setLanguage] = useState(user?.preferredLanguage || 'English');
  const [analysis, setAnalysis] = useState(null);
  const [severityFilter, setSeverityFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadDocs() {
      setLoading(true);
      try {
        const res = await api.get('/documents', { params: { status: 'processed', limit: 50 } });
        const docs = res.data.data.documents || [];
        setDocuments(docs);
        if (!selectedDocId && docs[0]) {
          setSelectedDocId(docs[0]._id);
        }
      } catch (err) {
        setError(err.message || 'Failed to load documents.');
      } finally {
        setLoading(false);
      }
    }
    loadDocs();
  }, []);

  useEffect(() => {
    if (!selectedDocId) return;
    setSearchParams({ doc: selectedDocId });
    api
      .get(`/analysis/${selectedDocId}`, { params: { language } })
      .then((res) => {
        const withRisks = (res.data.data.analyses || []).find((a) => a.riskFindings?.length > 0);
        setAnalysis(withRisks || null);
      })
      .catch(() => setAnalysis(null));
  }, [selectedDocId, language, setSearchParams]);

  const handleRunScan = async (forceRefresh = false) => {
    if (!selectedDocId) return;
    setRunning(true);
    setError('');
    try {
      const res = await api.post(`/analysis/${selectedDocId}/risks`, { language, forceRefresh });
      setAnalysis(res.data.data.analysis);
    } catch (err) {
      setError(err.message || 'Failed to run risk detection.');
    } finally {
      setRunning(false);
    }
  };

  if (loading) {
    return <div className="card animate-pulse p-8 text-sm text-slate-500">Loading risk scanner...</div>;
  }

  if (documents.length === 0) {
    return (
      <EmptyState
        icon={ShieldAlert}
        title="No processed documents to scan"
        description="Upload and process a document first to detect financial obligations, penalty clauses, lock-in conditions, and dispute resolution terms."
        actionLabel="Upload Document"
        actionTo="/app/upload"
      />
    );
  }

  const findings = (analysis?.riskFindings || []).filter(
    (f) => severityFilter === 'All' || f.severityLabel === severityFilter
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Risk & Obligation Analysis</h1>
          <p className="mt-1 text-sm text-slate-600">
            AI-assisted review of penalties, termination, indemnity, jurisdiction, and ambiguous terms.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={selectedDocId}
            onChange={(e) => setSelectedDocId(e.target.value)}
            className="input-field w-auto min-w-[220px] py-2 text-xs font-medium"
            aria-label="Select document"
          >
            {documents.map((d) => (
              <option key={d._id} value={d._id}>
                {d.title}
              </option>
            ))}
          </select>

          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="input-field w-auto py-2 text-xs font-medium"
            aria-label="Select language"
          >
            {LANGUAGES.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>

          <button
            type="button"
            disabled={running}
            onClick={() => handleRunScan(Boolean(analysis))}
            className="btn-primary py-2 text-xs"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${running ? 'animate-spin' : ''}`} />
            {running ? 'Scanning...' : analysis ? 'Re-scan Risks' : 'Run Risk Scan'}
          </button>
        </div>
      </div>

      <DisclaimerBanner
        compact
        text="Informational Flags Only: Severity labels highlight clauses worth reviewing carefully. They are not legal determinations that any clause is illegal or unenforceable."
      />

      {error && (
        <div role="alert" className="flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {!analysis ? (
        <div className="card p-8 text-center">
          <ShieldAlert className="mx-auto h-8 w-8 text-indigo-600" />
          <h2 className="mt-3 text-base font-semibold text-slate-900">Ready to scan this document</h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-600">
            Click &ldquo;Run Risk Scan&rdquo; to inspect 10 legal categories and extract party obligations with page
            citations.
          </p>
          <button type="button" disabled={running} onClick={() => handleRunScan(false)} className="btn-primary mt-5">
            {running ? 'Scanning...' : 'Run Risk & Obligation Scan'}
          </button>
        </div>
      ) : (
        <>
          {/* Filter Pills */}
          <div className="flex flex-wrap gap-2">
            {SEVERITY_FILTERS.map((sev) => (
              <button
                key={sev}
                type="button"
                onClick={() => setSeverityFilter(sev)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                  severityFilter === sev
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                {sev}
              </button>
            ))}
          </div>

          <div className="space-y-4">
            {findings.length === 0 ? (
              <div className="card p-6 text-sm text-slate-600">No findings match the selected severity filter.</div>
            ) : (
              findings.map((finding, idx) => (
                <div key={idx} className="card p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="text-sm font-semibold text-slate-900">{finding.category}</span>
                      <StatusBadge value={finding.severityLabel} />
                    </div>
                    <span className="text-xs font-medium text-slate-500">
                      Page {finding.sourcePage} · Confidence: {finding.confidenceLevel}
                    </span>
                  </div>

                  <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">Original Excerpt</p>
                    <p className="mt-1 font-serif text-xs leading-relaxed text-slate-800">{finding.originalText}</p>
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-slate-800">{finding.simplifiedExplanation}</p>

                  <div className="mt-3 grid gap-3 text-xs sm:grid-cols-2">
                    <div className="rounded-lg border border-slate-200 p-3">
                      <p className="font-semibold text-slate-700">Reason Flagged</p>
                      <p className="mt-1 text-slate-600">{finding.reasonForFlagging}</p>
                    </div>
                    <div className="rounded-lg border border-slate-200 p-3">
                      <p className="font-semibold text-slate-700">Potential Implications</p>
                      <p className="mt-1 text-slate-600">{finding.potentialImplications}</p>
                    </div>
                  </div>

                  {finding.suggestedReviewQuestion && (
                    <div className="mt-3 rounded-lg border border-indigo-200 bg-indigo-50/60 px-3.5 py-2.5 text-xs text-indigo-950">
                      <span className="font-semibold">Suggested question to ask: </span>
                      {finding.suggestedReviewQuestion}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>

          {analysis.detectedObligations?.length > 0 && (
            <div className="card p-5">
              <h2 className="text-base font-semibold text-slate-900">Detected Party Obligations</h2>
              <div className="mt-3 divide-y divide-slate-100">
                {analysis.detectedObligations.map((ob, idx) => (
                  <div key={idx} className="flex flex-col justify-between gap-2 py-3 text-sm sm:flex-row">
                    <div>
                      <span className="font-semibold text-slate-900">{ob.party}: </span>
                      <span className="text-slate-700">{ob.obligation}</span>
                      {ob.condition && <p className="mt-0.5 text-xs text-slate-500">Condition: {ob.condition}</p>}
                    </div>
                    <span className="shrink-0 text-xs font-medium text-slate-500">Page {ob.sourcePage}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
