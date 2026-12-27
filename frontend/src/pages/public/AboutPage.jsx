import DisclaimerBanner from '../../components/DisclaimerBanner';

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold tracking-tight text-slate-900">About LegalEase AI</h1>
      <p className="mt-4 text-base leading-relaxed text-slate-600">
        LegalEase AI was built to make everyday Indian legal, employment, rental, financial, and regulatory documents
        accessible to ordinary readers—without replacing qualified legal counsel.
      </p>

      <div className="mt-8 grid gap-6 sm:grid-cols-2">
        <div className="card p-6">
          <h2 className="text-base font-semibold text-slate-900">Who It Helps</h2>
          <ul className="mt-3 space-y-2 text-sm text-slate-600">
            <li>• Students & first-time employees reviewing offer letters and training bonds</li>
            <li>• Tenants & landlords checking Leave & License deposits and lock-in clauses</li>
            <li>• Freelancers & small businesses reviewing service contracts and NDAs</li>
            <li>• Citizens reading government notifications and regulatory circulars</li>
          </ul>
        </div>
        <div className="card p-6">
          <h2 className="text-base font-semibold text-slate-900">Engineering Principles</h2>
          <ul className="mt-3 space-y-2 text-sm text-slate-600">
            <li>• Strict user-level access isolation and per-document FAISS vector indexes</li>
            <li>• Configurable open-source & cloud LLM support (Gemini, OpenAI-compatible, Ollama)</li>
            <li>• Prompt-injection defense treating uploaded text strictly as untrusted data</li>
            <li>• Deterministic diffing paired with transparent AI explanations</li>
          </ul>
        </div>
      </div>

      <div className="mt-8 card p-6">
        <h2 className="text-base font-semibold text-slate-900">Official Indian Reference Portals</h2>
        <p className="mt-2 text-sm text-slate-600">
          When contextualizing common contract categories, LegalEase AI links to official public statutory repositories:
        </p>
        <ul className="mt-3 space-y-1.5 text-sm text-indigo-700">
          <li>
            <a href="https://www.indiacode.nic.in/" target="_blank" rel="noreferrer" className="hover:underline">
              India Code (Legislative Department, Ministry of Law & Justice)
            </a>
          </li>
          <li>
            <a href="https://www.rbi.org.in/" target="_blank" rel="noreferrer" className="hover:underline">
              Reserve Bank of India (RBI)
            </a>
          </li>
          <li>
            <a href="https://www.mca.gov.in/" target="_blank" rel="noreferrer" className="hover:underline">
              Ministry of Corporate Affairs (MCA)
            </a>
          </li>
          <li>
            <a href="https://labour.gov.in/" target="_blank" rel="noreferrer" className="hover:underline">
              Ministry of Labour and Employment
            </a>
          </li>
        </ul>
      </div>

      <div className="mt-8">
        <DisclaimerBanner />
      </div>
    </div>
  );
}
