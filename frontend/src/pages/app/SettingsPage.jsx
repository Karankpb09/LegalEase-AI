import { useEffect, useState } from 'react';
import { CheckCircle2, Cpu, AlertTriangle } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { EXPLANATION_LEVELS, LANGUAGES } from '../../utils/constants';

export default function SettingsPage() {
  const { user, updateUserState } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [preferredLanguage, setPreferredLanguage] = useState(user?.preferredLanguage || 'English');
  const [preferredExplanationLevel, setPreferredExplanationLevel] = useState(
    user?.preferredExplanationLevel || 'Beginner'
  );
  const [aiStatus, setAiStatus] = useState(null);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/settings')
      .then((res) => {
        const u = res.data.data.user;
        setName(u.name);
        setPreferredLanguage(u.preferredLanguage);
        setPreferredExplanationLevel(u.preferredExplanationLevel || 'Beginner');
        setAiStatus(res.data.data.aiServiceStatus);
      })
      .catch(() => {});
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg('');
    setError('');
    try {
      const res = await api.put('/settings', {
        name,
        preferredLanguage,
        preferredExplanationLevel
      });
      updateUserState(res.data.data.user);
      setSavedMsg('Preferences saved successfully.');
    } catch (err) {
      setError(err.message || 'Failed to save preferences.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Account & AI Settings</h1>
        <p className="mt-1 text-sm text-slate-600">
          Manage your profile, default language, explanation depth, and view AI backend readiness.
        </p>
      </div>

      {/* Live AI Service Health */}
      <div className="card p-5">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
            <Cpu className="h-5 w-5" />
          </div>
          <div className="flex-1">
            <h2 className="text-sm font-semibold text-slate-900">Python AI Service & LLM Provider Status</h2>
            {aiStatus ? (
              <div className="mt-2 space-y-1 text-xs text-slate-600">
                <p>
                  Service status:{' '}
                  <span className="font-semibold text-slate-900">{aiStatus.status || 'unknown'}</span>
                </p>
                <p>
                  Active LLM provider:{' '}
                  {aiStatus.llm_configured ? (
                    <span className="font-semibold text-emerald-700">
                      {aiStatus.active_provider} ({aiStatus.active_model})
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 font-semibold text-amber-700">
                      <AlertTriangle className="h-3.5 w-3.5" />
                      Not configured
                    </span>
                  )}
                </p>
                {aiStatus.message && <p className="text-slate-500">{aiStatus.message}</p>}
              </div>
            ) : (
              <p className="mt-1 text-xs text-slate-500">Checking AI service...</p>
            )}
          </div>
        </div>
      </div>

      <form onSubmit={handleSave} className="card space-y-4 p-6">
        <h2 className="text-base font-semibold text-slate-900">User Preferences</h2>

        {savedMsg && (
          <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800">
            <CheckCircle2 className="h-4 w-4" />
            {savedMsg}
          </div>
        )}
        {error && (
          <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800">
            {error}
          </div>
        )}

        <div>
          <label htmlFor="pref-name" className="block text-sm font-medium text-slate-700">
            Full name
          </label>
          <input
            id="pref-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="input-field mt-1"
            required
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="pref-lang" className="block text-sm font-medium text-slate-700">
              Default explanation language
            </label>
            <select
              id="pref-lang"
              value={preferredLanguage}
              onChange={(e) => setPreferredLanguage(e.target.value)}
              className="input-field mt-1"
            >
              {LANGUAGES.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="pref-level" className="block text-sm font-medium text-slate-700">
              Default explanation level
            </label>
            <select
              id="pref-level"
              value={preferredExplanationLevel}
              onChange={(e) => setPreferredExplanationLevel(e.target.value)}
              className="input-field mt-1"
            >
              {EXPLANATION_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? 'Saving...' : 'Save Preferences'}
          </button>
        </div>
      </form>
    </div>
  );
}
