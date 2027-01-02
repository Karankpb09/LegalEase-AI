import { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  AlertCircle,
  Cpu,
  FileText,
  HardDrive,
  RefreshCw,
  Search,
  Shield,
  Users
} from 'lucide-react';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import StatusBadge from '../../components/StatusBadge';
import { CardSkeleton, ListSkeleton } from '../../components/LoadingSkeleton';

export default function AdminDashboardPage() {
  const { user: currentUser } = useAuth();
  const [overview, setOverview] = useState(null);
  const [users, setUsers] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [userSearch, setUserSearch] = useState('');
  const [docStatusFilter, setDocStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [busyUserId, setBusyUserId] = useState('');
  const [error, setError] = useState('');

  const loadAdminData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [ovRes, usersRes, docsRes] = await Promise.all([
        api.get('/admin/overview'),
        api.get('/admin/users', { params: { search: userSearch || undefined } }),
        api.get('/admin/documents', { params: { status: docStatusFilter } })
      ]);
      setOverview(ovRes.data.data);
      setUsers(usersRes.data.data.users || []);
      setDocuments(docsRes.data.data.documents || []);
    } catch (err) {
      setError(err.message || 'Failed to load admin monitoring data.');
    } finally {
      setLoading(false);
    }
  }, [userSearch, docStatusFilter]);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  const handleToggleRole = async (targetUser) => {
    const nextRole = targetUser.role === 'admin' ? 'user' : 'admin';
    if (!window.confirm(`Change ${targetUser.email} role to "${nextRole}"?`)) return;
    setBusyUserId(targetUser.id);
    setError('');
    try {
      await api.patch(`/admin/users/${targetUser.id}/role`, { role: nextRole });
      await loadAdminData();
    } catch (err) {
      setError(err.message || 'Failed to update user role.');
    } finally {
      setBusyUserId('');
    }
  };

  if (loading && !overview) {
    return (
      <div className="space-y-6">
        <CardSkeleton count={4} />
        <ListSkeleton rows={5} />
      </div>
    );
  }

  const totalUsedMb = ((overview?.storage?.totalUsedBytes || 0) / (1024 * 1024)).toFixed(2);
  const atlasLimitMb = overview?.storage?.atlasLimitMb || 512;
  const statusCounts = overview?.documents?.statusCounts || {};
  const aiStatus = overview?.aiServiceStatus;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-md border border-brass-200 bg-brass-50 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-brass-700">
            <Shield className="h-3.5 w-3.5" />
            Administrator Monitoring
          </div>
          <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-navy-900">Platform Telemetry & Users</h1>
          <p className="mt-1 text-sm text-slate-600">
            Monitor total accounts, storage usage against the 512 MB Atlas cap, AI service health, and document jobs.
          </p>
        </div>
        <button type="button" onClick={loadAdminData} className="btn-secondary">
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh Telemetry
        </button>
      </div>

      {error && (
        <div role="alert" className="flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Top Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="card p-5">
          <div className="flex items-center justify-between text-xs font-medium uppercase tracking-wide text-slate-500">
            <span>Total Accounts</span>
            <Users className="h-4 w-4 text-brass-600" />
          </div>
          <p className="mt-2.5 text-3xl font-bold text-navy-900">{overview?.users?.total ?? 0}</p>
          <p className="mt-1 text-xs text-slate-500">
            {overview?.users?.googleOAuth ?? 0} Google OAuth · {overview?.users?.admins ?? 0} Admin(s)
          </p>
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between text-xs font-medium uppercase tracking-wide text-slate-500">
            <span>Total Documents</span>
            <FileText className="h-4 w-4 text-brass-600" />
          </div>
          <p className="mt-2.5 text-3xl font-bold text-navy-900">{overview?.documents?.total ?? 0}</p>
          <p className="mt-1 text-xs text-slate-500">
            {statusCounts.processed ?? 0} processed · {statusCounts.failed ?? 0} failed
          </p>
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between text-xs font-medium uppercase tracking-wide text-slate-500">
            <span>Platform Storage</span>
            <HardDrive className="h-4 w-4 text-brass-600" />
          </div>
          <p className="mt-2.5 text-3xl font-bold text-navy-900">{totalUsedMb} MB</p>
          <p className="mt-1 text-xs text-slate-500">Out of {atlasLimitMb} MB Atlas M0 budget</p>
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between text-xs font-medium uppercase tracking-wide text-slate-500">
            <span>AI Activity</span>
            <Activity className="h-4 w-4 text-brass-600" />
          </div>
          <p className="mt-2.5 text-3xl font-bold text-navy-900">
            {(overview?.activity?.totalAnalyses ?? 0) + (overview?.activity?.totalConversations ?? 0)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {overview?.activity?.totalAnalyses ?? 0} analyses · {overview?.activity?.totalConversations ?? 0} chats ·{' '}
            {overview?.activity?.totalComparisons ?? 0} diffs
          </p>
        </div>
      </div>

      {/* AI Service Status + Category Distribution */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="card p-5 lg:col-span-5">
          <div className="flex items-center gap-2.5">
            <Cpu className="h-4 w-4 text-brass-600" />
            <h2 className="text-base font-semibold text-navy-900">AI Microservice Health</h2>
          </div>
          <div className="mt-4 space-y-2 text-xs text-slate-600">
            <p>
              Status:{' '}
              <span className={`font-semibold ${aiStatus?.status === 'ok' ? 'text-emerald-700' : 'text-rose-700'}`}>
                {aiStatus?.status || 'unreachable'}
              </span>
            </p>
            <p>
              Provider:{' '}
              <span className="font-semibold text-navy-900">
                {aiStatus?.llm_configured ? `${aiStatus.active_provider} (${aiStatus.active_model})` : 'Not configured'}
              </span>
            </p>
            <p>
              Processing Status Breakdown: Uploaded ({statusCounts.uploaded ?? 0}), Processing ({statusCounts.processing ?? 0}),
              Processed ({statusCounts.processed ?? 0}), Failed ({statusCounts.failed ?? 0})
            </p>
          </div>
        </div>

        <div className="card p-5 lg:col-span-7">
          <h2 className="text-base font-semibold text-navy-900">Platform Document Categories</h2>
          <div className="mt-3 h-52">
            {overview?.documents?.categoryDistribution?.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={overview.documents.categoryDistribution} layout="vertical" margin={{ left: 10, right: 16 }}>
                  <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                  <YAxis type="category" dataKey="category" width={140} tick={{ fontSize: 11, fill: '#334155' }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#0f223d" radius={[0, 4, 4, 0]} barSize={18} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-slate-500">
                No documents uploaded across the platform yet.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Users Table */}
      <div className="card overflow-hidden">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-200 p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-semibold text-navy-900">Registered Users ({users.length})</h2>
            <p className="text-xs text-slate-500">Monitor per-user storage and manage administrator roles</p>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={userSearch}
              onChange={(e) => setUserSearch(e.target.value)}
              placeholder="Search name or email..."
              className="input-field pl-9 text-xs"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
            <thead className="bg-slate-50 font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Auth</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Docs</th>
                <th className="px-4 py-3">Storage</th>
                <th className="px-4 py-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {users.map((u) => {
                const isSelf = String(u.id) === String(currentUser?.id);
                return (
                  <tr key={u.id}>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-navy-900">{u.name}</p>
                      <p className="text-slate-500">{u.email}</p>
                    </td>
                    <td className="px-4 py-3 capitalize text-slate-600">{u.authProvider}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-md border px-2 py-0.5 font-semibold uppercase ${
                          u.role === 'admin'
                            ? 'border-brass-200 bg-brass-50 text-brass-700'
                            : 'border-slate-200 bg-slate-50 text-slate-700'
                        }`}
                      >
                        {u.role}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      {u.documentCount} ({u.failedCount} failed)
                    </td>
                    <td className="px-4 py-3 text-slate-700">{(u.storageBytes / (1024 * 1024)).toFixed(2)} MB</td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        disabled={isSelf || busyUserId === u.id}
                        onClick={() => handleToggleRole(u)}
                        className="btn-secondary px-2.5 py-1 text-xs"
                      >
                        {isSelf ? 'Current Admin' : u.role === 'admin' ? 'Set User' : 'Make Admin'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Document Jobs Log */}
      <div className="card overflow-hidden">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-200 p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-semibold text-navy-900">Document Processing Monitor</h2>
            <p className="text-xs text-slate-500">Metadata & status log only (raw document content remains private)</p>
          </div>
          <select
            value={docStatusFilter}
            onChange={(e) => setDocStatusFilter(e.target.value)}
            className="input-field w-auto text-xs"
            aria-label="Filter monitored documents"
          >
            <option value="All">All Statuses</option>
            <option value="processed">Processed</option>
            <option value="failed">Failed</option>
            <option value="processing">Processing</option>
            <option value="uploaded">Uploaded</option>
          </select>
        </div>

        <div className="divide-y divide-slate-100">
          {documents.length === 0 ? (
            <p className="p-6 text-sm text-slate-500">No documents match this filter.</p>
          ) : (
            documents.map((doc) => (
              <div key={doc._id} className="flex flex-col justify-between gap-2 p-4 text-xs sm:flex-row sm:items-center">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="truncate font-semibold text-navy-900">{doc.title}</span>
                    <StatusBadge value={doc.processingStatus} />
                  </div>
                  <p className="mt-0.5 text-slate-500">
                    Owner: {doc.userId?.email || 'Unknown'} · {doc.category} · {doc.fileType?.toUpperCase()} ·{' '}
                    {(doc.fileSize / 1024).toFixed(1)} KB · {new Date(doc.createdAt).toLocaleString()}
                  </p>
                  {doc.processingError && <p className="mt-1 text-rose-700">Error: {doc.processingError}</p>}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
