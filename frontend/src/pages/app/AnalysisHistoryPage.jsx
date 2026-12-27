import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { History } from 'lucide-react';
import api from '../../services/api';
import EmptyState from '../../components/EmptyState';
import { ListSkeleton } from '../../components/LoadingSkeleton';

export default function AnalysisHistoryPage() {
  const [analyses, setAnalyses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/analysis')
      .then((res) => setAnalyses(res.data.data.analyses || []))
      .catch((err) => setError(err.message || 'Failed to load analysis history.'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Analysis History</h1>
        <p className="mt-1 text-sm text-slate-600">
          Review previously generated document summaries, multilingual explanations, and risk scans.
        </p>
      </div>

      {error && <div className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">{error}</div>}

      {loading ? (
        <ListSkeleton rows={5} />
      ) : analyses.length === 0 ? (
        <EmptyState
          icon={History}
          title="No analyses recorded yet"
          description="Open any processed document and run AI Simplification or Risk Analysis to build your analysis history."
          actionLabel="Go to My Documents"
          actionTo="/app/documents"
        />
      ) : (
        <div className="card divide-y divide-slate-200">
          {analyses.map((item) => (
            <div key={item._id} className="flex flex-col justify-between gap-3 p-5 sm:flex-row sm:items-center">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-900">
                  {item.documentId?.title || 'Deleted Document'}
                </p>
                <p className="mt-0.5 text-xs text-slate-500">
                  {item.documentId?.category || 'Document'} · {item.language} · {item.explanationLevel} ·{' '}
                  {item.riskFindings?.length || 0} risk finding(s) ·{' '}
                  {new Date(item.createdAt).toLocaleString()}
                </p>
              </div>
              {item.documentId?._id && (
                <div className="flex gap-2">
                  <Link to={`/app/documents/${item.documentId._id}`} className="btn-secondary px-3 py-1.5 text-xs">
                    Simplification
                  </Link>
                  <Link to={`/app/risks?doc=${item.documentId._id}`} className="btn-secondary px-3 py-1.5 text-xs">
                    Risks
                  </Link>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
