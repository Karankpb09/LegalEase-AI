import { useEffect, useState } from 'react';
import { AlertCircle, GitCompare } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { LANGUAGES } from '../../utils/constants';
import EmptyState from '../../components/EmptyState';
import DisclaimerBanner from '../../components/DisclaimerBanner';

export default function DocumentComparisonPage() {
  const { user } = useAuth();
  const [documents, setDocuments] = useState([]);
  const [history, setHistory] = useState([]);
  const [docAId, setDocAId] = useState('');
  const [docBId, setDocBId] = useState('');
  const [language, setLanguage] = useState(user?.preferredLanguage || 'English');
  const [activeComparison, setActiveComparison] = useState(null);
  const [loading, setLoading] = useState(true);
  const [comparing, setComparing] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const [docsRes, compRes] = await Promise.all([
          api.get('/documents', { params: { status: 'processed', limit: 50 } }),
          api.get('/comparison')
        ]);
        const docs = docsRes.data.data.documents || [];
        setDocuments(docs);
        if (docs.length >= 2) {
          setDocAId(docs[0]._id);
          setDocBId(docs[1]._id);
        }
        const comps = compRes.data.data.comparisons || [];
        setHistory(comps);
        if (comps[0]) setActiveComparison(comps[0]);
      } catch (err) {
        setError(err.message || 'Failed to load documents for comparison.');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const handleCompare = async (e) => {
    e.preventDefault();
    setError('');
    if (!docAId || !docBId || docAId === docBId) {
      setError('Please select two different processed documents to compare.');
      return;
    }

    setComparing(true);
    try {
      const res = await api.post('/comparison', {
        documentAId: docAId,
        documentBId: docBId,
        language
      });
      const created = res.data.data.comparison;
      setActiveComparison(created);
      setHistory((prev) => [created, ...prev]);
    } catch (err) {
      setError(err.message || 'Comparison failed.');
    } finally {
      setComparing(false);
    }
  };

  if (loading) {
    return <div className="card animate-pulse p-8 text-sm text-slate-500">Loading comparison workspace...</div>;
  }

  if (documents.length < 2) {
    return (
      <EmptyState
        icon={GitCompare}
        title="Need at least two processed documents"
        description="Upload and process two versions of an agreement (for example, Rental Agreement v1 and v2) to run side-by-side text diff and AI change analysis."
        actionLabel="Upload Document"
        actionTo="/app/upload"
      />
    );
  }

  const diff = activeComparison?.differences;
  const expl = activeComparison?.explanation;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Document Comparison</h1>
        <p className="mt-1 text-sm text-slate-600">
          Deterministic clause-level diff paired with AI explanation of changed fees, dates, notice periods, and terms.
        </p>
      </div>

      {error && (
        <div role="alert" className="flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleCompare} className="card grid items-end gap-4 p-5 sm:grid-cols-4">
        <div>
          <label className="block text-xs font-medium text-slate-600">Original Document (Version A)</label>
          <select value={docAId} onChange={(e) => setDocAId(e.target.value)} className="input-field mt-1 text-xs">
            {documents.map((d) => (
              <option key={d._id} value={d._id}>
                {d.title}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600">Updated Document (Version B)</label>
          <select value={docBId} onChange={(e) => setDocBId(e.target.value)} className="input-field mt-1 text-xs">
            {documents.map((d) => (
              <option key={d._id} value={d._id}>
                {d.title}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600">Explanation Language</label>
          <select value={language} onChange={(e) => setLanguage(e.target.value)} className="input-field mt-1 text-xs">
            {LANGUAGES.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>
        </div>

        <button type="submit" disabled={comparing} className="btn-primary py-2.5 text-xs">
          <GitCompare className="h-4 w-4" />
          {comparing ? 'Comparing...' : 'Compare Versions'}
        </button>
      </form>

      {activeComparison && diff && (
        <div className="space-y-6">
          {/* Stats Row */}
          <div className="grid gap-4 sm:grid-cols-4">
            <div className="card p-4">
              <p className="text-xs text-slate-500">Text Similarity</p>
              <p className="mt-1 text-2xl font-bold text-slate-900">{diff.stats?.similarityScore ?? 0}%</p>
            </div>
            <div className="card border-emerald-200 bg-emerald-50/50 p-4">
              <p className="text-xs text-emerald-700">Added Clauses</p>
              <p className="mt-1 text-2xl font-bold text-emerald-900">{diff.stats?.addedCount ?? 0}</p>
            </div>
            <div className="card border-rose-200 bg-rose-50/50 p-4">
              <p className="text-xs text-rose-700">Removed Clauses</p>
              <p className="mt-1 text-2xl font-bold text-rose-900">{diff.stats?.removedCount ?? 0}</p>
            </div>
            <div className="card border-amber-200 bg-amber-50/50 p-4">
              <p className="text-xs text-amber-800">Modified Clauses</p>
              <p className="mt-1 text-2xl font-bold text-amber-950">{diff.stats?.modifiedCount ?? 0}</p>
            </div>
          </div>

          {/* AI Explanation */}
          <div className="card p-5">
            <h2 className="text-base font-semibold text-slate-900">Summary of Material Changes</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-700">{expl?.summary}</p>
            {expl?.aiNote && (
              <p className="mt-2 rounded border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
                {expl.aiNote}
              </p>
            )}
            {expl?.importantChanges?.length > 0 && (
              <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-slate-700">
                {expl.importantChanges.map((ch, i) => (
                  <li key={i}>{ch}</li>
                ))}
              </ul>
            )}
          </div>

          {/* Structured Changes (Financial / Notice / Dates) */}
          {(diff.financialChanges?.length > 0 || diff.noticePeriodChanges?.length > 0 || diff.dateChanges?.length > 0) && (
            <div className="grid gap-4 md:grid-cols-3">
              {diff.financialChanges?.length > 0 && (
                <div className="card p-4">
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">Financial Amount Changes</h3>
                  {diff.financialChanges.map((fc, i) => (
                    <div key={i} className="mt-2 text-xs">
                      <p className="text-rose-700 line-through">Before: {fc.before?.join(', ') || 'None'}</p>
                      <p className="font-semibold text-emerald-700">After: {fc.after?.join(', ') || 'None'}</p>
                    </div>
                  ))}
                </div>
              )}
              {diff.noticePeriodChanges?.length > 0 && (
                <div className="card p-4">
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">Notice Period Changes</h3>
                  {diff.noticePeriodChanges.map((nc, i) => (
                    <div key={i} className="mt-2 text-xs">
                      <p className="text-rose-700 line-through">Before: {nc.before?.join(', ') || 'None'}</p>
                      <p className="font-semibold text-emerald-700">After: {nc.after?.join(', ') || 'None'}</p>
                    </div>
                  ))}
                </div>
              )}
              {diff.dateChanges?.length > 0 && (
                <div className="card p-4">
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">Date Changes</h3>
                  {diff.dateChanges.map((dc, i) => (
                    <div key={i} className="mt-2 text-xs">
                      <p className="text-rose-700 line-through">Before: {dc.before?.join(', ') || 'None'}</p>
                      <p className="font-semibold text-emerald-700">After: {dc.after?.join(', ') || 'None'}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Side-by-Side Modified Clauses */}
          {diff.modifiedClauses?.length > 0 && (
            <div className="space-y-3">
              <h2 className="text-base font-semibold text-slate-900">Modified Clauses (Side-by-Side Diff)</h2>
              {diff.modifiedClauses.map((mod, idx) => (
                <div key={idx} className="card p-5">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="font-semibold text-slate-900">{mod.heading_b || mod.heading_a}</span>
                    <span>
                      Doc A Page {mod.page_a} → Doc B Page {mod.page_b}
                    </span>
                  </div>
                  <div className="mt-3 grid gap-4 md:grid-cols-2">
                    <div className="rounded-lg border border-rose-200 bg-rose-50/40 p-3 text-xs leading-relaxed text-slate-800">
                      <p className="mb-1 font-semibold text-rose-800">Version A</p>
                      {mod.before}
                    </div>
                    <div className="rounded-lg border border-emerald-200 bg-emerald-50/40 p-3 text-xs leading-relaxed text-slate-800">
                      <p className="mb-1 font-semibold text-emerald-800">Version B</p>
                      {mod.after}
                    </div>
                  </div>
                  {mod.inline_diff?.length > 0 && (
                    <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs leading-relaxed">
                      <span className="mr-2 font-semibold text-slate-500">Inline diff:</span>
                      {mod.inline_diff.map((seg, sIdx) => {
                        if (seg.type === 'added') {
                          return (
                            <mark key={sIdx} className="mx-0.5 rounded bg-emerald-200 px-1 text-emerald-950">
                              {seg.text}
                            </mark>
                          );
                        }
                        if (seg.type === 'removed') {
                          return (
                            <del key={sIdx} className="mx-0.5 rounded bg-rose-200 px-1 text-rose-950">
                              {seg.text}
                            </del>
                          );
                        }
                        return <span key={sIdx}> {seg.text} </span>;
                      })}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Added & Removed */}
          <div className="grid gap-4 md:grid-cols-2">
            <div className="card p-5">
              <h3 className="text-sm font-semibold text-emerald-900">Added Clauses ({diff.addedClauses?.length || 0})</h3>
              {diff.addedClauses?.length === 0 ? (
                <p className="mt-2 text-xs text-slate-500">No newly added clauses detected.</p>
              ) : (
                <div className="mt-3 space-y-2.5">
                  {diff.addedClauses.map((c, i) => (
                    <div key={i} className="rounded-lg border border-emerald-200 bg-emerald-50/50 p-3 text-xs">
                      <p className="font-semibold text-emerald-950">
                        {c.heading} (Doc B Page {c.page_b})
                      </p>
                      <p className="mt-1 text-slate-700">{c.text}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="card p-5">
              <h3 className="text-sm font-semibold text-rose-900">Removed Clauses ({diff.removedClauses?.length || 0})</h3>
              {diff.removedClauses?.length === 0 ? (
                <p className="mt-2 text-xs text-slate-500">No removed clauses detected.</p>
              ) : (
                <div className="mt-3 space-y-2.5">
                  {diff.removedClauses.map((c, i) => (
                    <div key={i} className="rounded-lg border border-rose-200 bg-rose-50/50 p-3 text-xs">
                      <p className="font-semibold text-rose-950">
                        {c.heading} (Doc A Page {c.page_a})
                      </p>
                      <p className="mt-1 text-slate-700">{c.text}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {history.length > 1 && (
        <div className="card p-5">
          <h2 className="text-sm font-semibold text-slate-900">Past Comparisons</h2>
          <div className="mt-3 divide-y divide-slate-100">
            {history.map((item) => (
              <button
                key={item._id}
                type="button"
                onClick={() => setActiveComparison(item)}
                className="flex w-full items-center justify-between py-2.5 text-left text-xs hover:text-indigo-600"
              >
                <span className="font-medium">
                  {item.documentAId?.title || 'Doc A'} vs {item.documentBId?.title || 'Doc B'}
                </span>
                <span className="text-slate-500">
                  {item.differences?.stats?.similarityScore}% similar · {new Date(item.createdAt).toLocaleDateString()}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      <DisclaimerBanner compact />
    </div>
  );
}
