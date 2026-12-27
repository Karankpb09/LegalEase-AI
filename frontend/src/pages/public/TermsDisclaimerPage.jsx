import DisclaimerBanner from '../../components/DisclaimerBanner';

export default function TermsDisclaimerPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold tracking-tight text-slate-900">Terms of Use & Legal Disclaimer</h1>
      <div className="mt-6">
        <DisclaimerBanner />
      </div>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-slate-700">
        <section className="card p-6">
          <h2 className="text-base font-semibold text-slate-900">1. No Attorney-Client Relationship</h2>
          <p className="mt-2">
            LegalEase AI is an informational and educational software tool. Using this platform, uploading contracts, or
            reading AI-generated explanations does not create an attorney-client relationship and does not constitute
            professional legal advice under the Advocates Act, 1961.
          </p>
        </section>

        <section className="card p-6">
          <h2 className="text-base font-semibold text-slate-900">2. Nature of Risk Flags & Comparisons</h2>
          <p className="mt-2">
            Risk flags (&ldquo;Informational&rdquo;, &ldquo;Review recommended&rdquo;, &ldquo;Important&rdquo;,
            &ldquo;Potentially concerning&rdquo;) highlight common contractual topics for human review. They are not
            determinations that a clause is illegal, void, or unenforceable. Always verify critical terms against
            official Indian statutes and with a qualified advocate.
          </p>
        </section>

        <section className="card p-6">
          <h2 className="text-base font-semibold text-slate-900">3. Accuracy & OCR Limitations</h2>
          <p className="mt-2">
            Scanned or low-quality PDFs processed via OCR may contain text recognition inaccuracies. Always compare AI
            outputs against the original document pages before making legal or financial decisions.
          </p>
        </section>
      </div>
    </div>
  );
}
