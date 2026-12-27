import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FileCheck2,
  FileText,
  GitCompare,
  MessageSquareText,
  ShieldAlert,
  UploadCloud
} from 'lucide-react';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import api from '../../services/api';
import { CardSkeleton, ListSkeleton } from '../../components/LoadingSkeleton';
import EmptyState from '../../components/EmptyState';
import StatusBadge from '../../components/StatusBadge';
import DisclaimerBanner from '../../components/DisclaimerBanner';

export default function OverviewPage() {
  const [stats, setStats] = useState(null);
  const [activity, setActivity] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const [statsRes, actRes] = await Promise.all([
          api.get('/dashboard/stats'),
          api.get('/dashboard/recent-activity')
        ]);
        if (active) {
          setStats(statsRes.data.data);
          setActivity(actRes.data.data);
        }
      } catch (err) {
        if (active) setError(err.message || 'Failed to load dashboard overview.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-56 animate-pulse rounded bg-slate-200" />
        <CardSkeleton count={4} />
        <ListSkeleton rows={4} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="card border-rose-200 bg-rose-50 p-6 text-sm text-rose-800">
        {error}
      </div>
    );
  }

  const statCards = [
    { label: 'Total Documents Uploaded', value: stats?.totalDocuments ?? 0, icon: FileText },
    { label: 'Documents Analyzed', value: stats?.totalAnalyzedDocuments ?? 0, icon: FileCheck2 },
    { label: 'AI Chat Threads', value: stats?.totalConversations ?? 0, icon: MessageSquareText },
    { label: 'Flagged Clauses Reviewed', value: stats?.totalRiskFindings ?? 0, icon: ShieldAlert }
  ];

  const hasDocuments = (stats?.totalDocuments ?? 0) > 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Workspace Overview</h1>
          <p className="mt-1 text-sm text-slate-600">
            Live summary of your uploaded legal documents, analyses, and conversations.
          </p>
        </div>
        <div className="flex gap-2.5">
          <Link to="/app/compare" className="btn-secondary">
            <GitCompare className="h-4 w-4" />
            Compare Docs
          </Link>
          <Link to="/app/upload" className="btn-primary">
            <UploadCloud className="h-4 w-4" />
            Upload Document
          </Link>
        </div>
      </div>

      {/* Real DB Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.label} className="card p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium uppercase tracking-wide text-slate-500">{item.label}</span>
                <Icon className="h-4 w-4 text-brass-600" />
              </div>
              <p className="mt-3 text-3xl font-bold text-slate-900">{item.value}</p>
            </div>
          );
        })}
      </div>

      {!hasDocuments ? (
        <EmptyState
          icon={UploadCloud}
          title="No documents uploaded yet"
          description="Upload a PDF, DOCX, or TXT legal agreement (such as an employment offer or rental agreement) to get plain-language explanations, risk highlights, and RAG chat."
          actionLabel="Upload Your First Document"
          actionTo="/app/upload"
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Category Distribution Chart (Real DB Data) */}
          <div className="card p-6 lg:col-span-5">
            <h2 className="text-base font-semibold text-slate-900">Document Category Distribution</h2>
            <p className="mt-1 text-xs text-slate-500">Based on your uploaded files</p>
            <div className="mt-4 h-64">
              {stats?.categoryDistribution?.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stats.categoryDistribution} layout="vertical" margin={{ left: 10, right: 16 }}>
                    <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                    <YAxis
                      type="category"
                      dataKey="category"
                      width={135}
                      tick={{ fontSize: 11, fill: '#334155' }}
                    />
                    <Tooltip />
                    <Bar dataKey="count" fill="#0f223d" radius={[0, 4, 4, 0]} barSize={20} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-slate-500">
                  No categories recorded yet.
                </div>
              )}
            </div>
          </div>

          {/* Recent Documents */}
          <div className="card p-6 lg:col-span-7">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900">Recent Documents</h2>
              <Link to="/app/documents" className="text-xs font-medium text-brass-700 hover:text-navy-800">
                View all
              </Link>
            </div>
            <div className="mt-4 divide-y divide-slate-100">
              {(activity?.recentDocuments || []).map((doc) => (
                <div key={doc._id} className="flex items-center justify-between gap-4 py-3">
                  <div className="min-w-0">
                    <Link
                      to={`/app/documents/${doc._id}`}
                      className="block truncate text-sm font-medium text-slate-900 hover:text-brass-700"
                    >
                      {doc.title}
                    </Link>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {doc.category} · {doc.fileType?.toUpperCase()} · {doc.pageCount || 0} page(s)
                    </p>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <StatusBadge value={doc.processingStatus} />
                    <Link to={`/app/documents/${doc._id}`} className="btn-secondary px-2.5 py-1 text-xs">
                      Open
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent AI Conversations */}
          <div className="card p-6 lg:col-span-6">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900">Recent AI Conversations</h2>
              <Link to="/app/chat" className="text-xs font-medium text-brass-700 hover:text-navy-800">
                Open Chat
              </Link>
            </div>
            {activity?.recentConversations?.length > 0 ? (
              <div className="mt-4 divide-y divide-slate-100">
                {activity.recentConversations.map((conv) => (
                  <div key={conv._id} className="flex items-center justify-between py-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-900">{conv.title}</p>
                      <p className="text-xs text-slate-500">
                        {conv.document?.title || 'Document'} · {conv.messageCount} messages
                      </p>
                    </div>
                    {conv.document?._id && (
                      <Link
                        to={`/app/chat?doc=${conv.document._id}`}
                        className="text-xs font-medium text-brass-700 hover:underline"
                      >
                        Resume
                      </Link>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-4 text-sm text-slate-500">No AI document conversations started yet.</p>
            )}
          </div>

          {/* Recent Analyses */}
          <div className="card p-6 lg:col-span-6">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900">Recent Analysis Activity</h2>
              <Link to="/app/history" className="text-xs font-medium text-brass-700 hover:text-navy-800">
                Full History
              </Link>
            </div>
            {activity?.recentAnalyses?.length > 0 ? (
              <div className="mt-4 divide-y divide-slate-100">
                {activity.recentAnalyses.map((item) => (
                  <div key={item._id} className="flex items-center justify-between py-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-900">
                        {item.document?.title || 'Document Analysis'}
                      </p>
                      <p className="text-xs text-slate-500">
                        {item.language} · {item.explanationLevel} · {item.riskCount} risk flag(s)
                      </p>
                    </div>
                    {item.document?._id && (
                      <Link
                        to={`/app/documents/${item.document._id}`}
                        className="text-xs font-medium text-brass-700 hover:underline"
                      >
                        View
                      </Link>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-4 text-sm text-slate-500">No analyses generated yet. Open a document to simplify clauses.</p>
            )}
          </div>
        </div>
      )}

      <DisclaimerBanner compact />
    </div>
  );
}
