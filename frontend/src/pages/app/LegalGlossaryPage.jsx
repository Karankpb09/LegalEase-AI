import { useEffect, useState } from 'react';
import { BookOpen, ExternalLink, Search } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { LANGUAGES } from '../../utils/constants';

export default function LegalGlossaryPage() {
  const { user } = useAuth();
  const [terms, setTerms] = useState([]);
  const [categories, setCategories] = useState(['All']);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [language, setLanguage] = useState(user?.preferredLanguage || 'English');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const endpoint = query.trim() ? '/glossary/search' : '/glossary';
        const res = await api.get(endpoint, {
          params: {
            q: query.trim() || undefined,
            category: selectedCategory,
            language
          }
        });
        if (!active) return;
        setTerms(res.data.data.terms || []);
        if (res.data.data.categories) {
          setCategories(res.data.data.categories);
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [query, selectedCategory, language]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Indian Legal Glossary</h1>
          <p className="mt-1 text-sm text-slate-600">
            Curated, verified plain-language definitions of core contract terms in English, Hindi, and Marathi.
          </p>
        </div>

        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          className="input-field w-auto py-2 text-xs font-medium"
          aria-label="Glossary language"
        >
          {LANGUAGES.map((l) => (
            <option key={l} value={l}>
              {l}
            </option>
          ))}
        </select>
      </div>

      <div className="card grid gap-3 p-4 sm:grid-cols-3">
        <div className="relative sm:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search terms (e.g. Indemnity, Arbitration, Lock-in Period)..."
            className="input-field pl-9"
          />
        </div>
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="input-field"
          aria-label="Filter glossary by category"
        >
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="card p-6 text-sm text-slate-500">Loading glossary terms...</div>
      ) : terms.length === 0 ? (
        <div className="card p-8 text-center text-sm text-slate-600">No glossary entries match your search.</div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {terms.map((item) => (
            <div key={item.id} className="card flex flex-col justify-between p-5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <BookOpen className="h-4 w-4 text-indigo-600" />
                    <h2 className="text-base font-semibold text-slate-900">{item.term}</h2>
                  </div>
                  <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                    {item.category}
                  </span>
                </div>

                <p className="mt-2.5 text-sm font-medium text-slate-800">{item.simpleDefinition}</p>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">{item.detailedExplanation}</p>

                <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700">
                  <span className="font-semibold text-slate-800">Example: </span>
                  {item.example}
                </div>
              </div>

              <div className="mt-4 space-y-2 border-t border-slate-100 pt-3 text-xs">
                {item.indianReference && (
                  <div className="flex items-center justify-between gap-2 text-slate-600">
                    <span>{item.indianReference.sourceName}</span>
                    <a
                      href={item.indianReference.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-indigo-600 hover:underline"
                    >
                      Reference <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                )}
                {item.relatedTerms?.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {item.relatedTerms.map((rt) => (
                      <button
                        key={rt}
                        type="button"
                        onClick={() => setQuery(rt)}
                        className="rounded border border-slate-200 bg-white px-2 py-0.5 text-[11px] text-slate-600 hover:border-indigo-300 hover:text-indigo-700"
                      >
                        {rt}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
