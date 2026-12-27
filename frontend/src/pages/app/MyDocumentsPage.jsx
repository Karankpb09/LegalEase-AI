import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  MessageSquareText,
  RefreshCw,
  Search,
  ShieldAlert,
  Trash2,
  UploadCloud
} from 'lucide-react';
import api from '../../services/api';
import { DOCUMENT_CATEGORIES } from '../../utils/constants';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';
import { ListSkeleton } from '../../components/LoadingSkeleton';

export default function MyDocumentsPage() {
  const [documents, setDocuments] = useState([]);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1, total: 0 });
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [status, setStatus] = useState('All');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState('');
  const [error, setError] = useState('');

  const fetchDocuments = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/documents', {
        params: { page, limit: 8, category, status, search }
      });
      setDocuments(res.data.data.documents || []);
      setMeta(res.data.meta || { page: 1, totalPages: 1, total: 0 });
    } catch (err) {
      setError(err.message || 'Failed to load documents.');
    } finally {
      setLoading(false);
    }
  }, [page, category, status, search]);

  useEffect(() => {
    fetchDocuments();
  }, [fetchDocuments]);

  const handleProcess = async (docId) => {
    setBusyId(docId);
    setError('');
    try {
      await api.post(`/documents/${docId}/process`);
      await fetchDocuments();
    } catch (err) {
      setError(err.message || 'Failed to process document.');
      await fetchDocuments();
    } finally {
      setBusyId('');
    }
  };

  const handleDelete = async (docId, title) => {
    if (!window.confirm(`Permanently delete "${title}", its stored file, vector index, and analyses?`)) {
      return;
    }
    setBusyId(docId);
    setError('');
    try {
      await api.delete(`/documents/${docId}`);
      await fetchDocuments();
    } catch (err) {
      setError(err.message || 'Failed to delete document.');
    } finally {
      setBusyId('');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">My Documents</h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage uploaded contracts, monitor extraction status, and launch AI simplification or RAG chat.
          </p>
        </div>
        <Link to="/app/upload" className="btn-primary">
          <UploadCloud className="h-4 w-4" />
          Upload Document
        </Link>
      </div>

      {/* Filters */}
      <div className="card grid gap-3 p-4 sm:grid-cols-4">
        <div className="relative sm:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            placeholder="Search by title or filename..."
            className="input-field pl-9"
          />
        </div>
        <select
          value={category}
          onChange={(e) => {
            setPage(1);
            setCategory(e.target.value);
          }}
          className="input-field"
          aria-label="Filter by category"
        >
          <option value="All">All Categories</option>
          {DOCUMENT_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select
          value={status}
          onChange={(e) => {
            setPage(1);
            setStatus(e.target.value);
          }}
          className="input-field"
          aria-label="Filter by status"
        >
          <option value="All">All Statuses</option>
          <option value="processed">Processed</option>
          <option value="processing">Processing</option>
          <option value="uploaded">Uploaded</option>
          <option value="failed">Failed</option>
        </select>
      </div>

      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">{error}</div>
      )}

      {loading ? (
        <ListSkeleton rows={5} />
      ) : documents.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No documents match your filters"
          description="Upload a PDF, DOCX, or TXT legal document to begin extracting clauses and running AI analysis."
          actionLabel="Upload Document"
          actionTo="/app/upload"
        />
      ) : (
        <div className="card overflow-hidden">
          <div className="divide-y divide-slate-200">
            {documents.map((doc) => (
              <div key={doc._id} className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <Link
                      to={`/app/documents/${doc._id}`}
                      className="truncate text-base font-semibold text-slate-900 hover:text-indigo-600"
                    >
                      {doc.title}
                    </Link>
                    <StatusBadge value={doc.processingStatus} />
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    {doc.category} · {doc.originalFilename} · {doc.pageCount || 0} page(s) ·{' '}
                    {new Date(doc.createdAt).toLocaleDateString()}
                  </p>
                  {doc.processingError && (
                    <p className="mt-1.5 text-xs text-rose-700">Error: {doc.processingError}</p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {doc.processingStatus !== 'processed' && (
                    <button
                      type="button"
                      disabled={busyId === doc._id}
                      onClick={() => handleProcess(doc._id)}
                      className="btn-secondary px-3 py-1.5 text-xs"
                    >
                      <RefreshCw className={`h-3.5 w-3.5 ${busyId === doc._id ? 'animate-spin' : ''}`} />
                      {doc.processingStatus === 'failed' ? 'Retry Processing' : 'Process Now'}
                    </button>
                  )}
                  {doc.processingStatus === 'processed' && (
                    <>
                      <Link to={`/app/documents/${doc._id}`} className="btn-primary px-3 py-1.5 text-xs">
                        Analyze
                      </Link>
                      <Link to={`/app/chat?doc=${doc._id}`} className="btn-secondary px-3 py-1.5 text-xs">
                        <MessageSquareText className="h-3.5 w-3.5" />
                        Chat
                      </Link>
                      <Link to={`/app/risks?doc=${doc._id}`} className="btn-secondary px-3 py-1.5 text-xs">
                        <ShieldAlert className="h-3.5 w-3.5" />
                        Risks
                      </Link>
                    </>
                  )}
                  <button
                    type="button"
                    disabled={busyId === doc._id}
                    onClick={() => handleDelete(doc._id, doc.title)}
                    className="btn-danger px-2.5 py-1.5 text-xs"
                    aria-label={`Delete ${doc.title}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {meta.totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-5 py-3 text-xs text-slate-600">
              <span>
                Page {meta.page} of {meta.totalPages} ({meta.total} total)
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                  className="btn-secondary px-3 py-1 text-xs"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={page >= meta.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="btn-secondary px-3 py-1 text-xs"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
