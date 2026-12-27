export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold tracking-tight text-slate-900">Privacy Policy</h1>
      <p className="mt-2 text-sm text-slate-500">Last updated: December 2026</p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-slate-700">
        <section className="card p-6">
          <h2 className="text-base font-semibold text-slate-900">1. Document Confidentiality & Isolation</h2>
          <p className="mt-2">
            Uploaded files are stored outside publicly accessible web directories using server-generated random
            identifiers. Every document, analysis, chat conversation, and FAISS vector index is strictly scoped to your
            authenticated user account. Unrelated documents from other users are never queried or sent to an LLM.
          </p>
        </section>

        <section className="card p-6">
          <h2 className="text-base font-semibold text-slate-900">2. External AI Provider Notice</h2>
          <p className="mt-2">
            When configured to use external LLM APIs (such as Google Gemini or OpenAI-compatible endpoints), relevant
            excerpts of your uploaded document are transmitted over HTTPS to generate explanations or answers. Avoid
            uploading sensitive personal identifiers (such as Aadhaar numbers, bank passwords, or PAN details) unless
            you trust your configured provider or run a local Ollama model.
          </p>
        </section>

        <section className="card p-6">
          <h2 className="text-base font-semibold text-slate-900">3. Data Deletion</h2>
          <p className="mt-2">
            Deleting a document from &ldquo;My Documents&rdquo; permanently removes the stored file on disk, its MongoDB
            metadata, associated analyses, chat conversations, comparisons, and its FAISS vector index.
          </p>
        </section>
      </div>
    </div>
  );
}
