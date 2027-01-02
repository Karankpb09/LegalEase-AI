import {
  Award,
  Code2,
  ExternalLink,
  FolderGit2,
  Github,
  GraduationCap,
  Linkedin,
  Mail,
  MapPin,
  Scale
} from 'lucide-react';
import DisclaimerBanner from '../../components/DisclaimerBanner';

const DEVELOPER = {
  name: 'Karan P. Babar',
  role: 'Full-Stack Web, AI & Cross-Platform Developer',
  location: 'Amravati, Maharashtra, India',
  email: 'karanbabar83@gmail.com',
  linkedin: 'https://www.linkedin.com/in/karan-kpb9101',
  github: 'https://github.com/Karankpb09',
  portfolio: 'https://68e399a1a82e513eef6506dd--karan-myportfolio.netlify.app/',
  photoUrl: '/images/developer-karan.jpg',
  projectsCount: '6+',
  qualifications: [
    {
      degree: 'Master of Computer Applications (MCA)',
      institution: 'P. R. Pote Patil College of Engineering & Management',
      period: '2024 – 2026'
    },
    {
      degree: 'Bachelor of Science (Computer Science)',
      institution: 'Sant Gadge Baba Amravati University (S.G.B.A.U.)',
      period: '2021 – 2024'
    }
  ],
  highlights: [
    '93.82 Percentile in Maharashtra MCA-CET (2024)',
    'IBM Python for Data Science · HackerRank Python Gold Badge',
    'NPTEL Elite Certification · Techlons Coding Competition Runner-Up'
  ],
  coreStack: [
    'React & Tailwind',
    'Node.js & Express',
    'MongoDB Atlas',
    'Python FastAPI',
    'FAISS & RAG',
    'Flutter & Dart'
  ]
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-3xl">
        <div className="inline-flex items-center gap-2 rounded-full border border-brass-200 bg-brass-50 px-3 py-1 text-xs font-semibold text-brass-700">
          <Scale className="h-3.5 w-3.5 text-brass-600" />
          Platform Mission & Architecture
        </div>
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-navy-900 sm:text-4xl">
          About LegalEase AI
        </h1>
        <p className="mt-4 text-base leading-relaxed text-slate-600">
          LegalEase AI was built to make everyday Indian legal, employment, rental, financial, and regulatory documents
          accessible to ordinary readers—in English, Hindi, and Marathi—without replacing qualified legal counsel.
        </p>
      </div>

      {/* Developer & Creator Showcase */}
      <section className="mt-10 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-navy-800 bg-navy-900 px-6 py-4 text-white">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brass-400">
            Meet the Developer
          </p>
          <h2 className="mt-0.5 text-lg font-semibold">Creator & Lead Architect</h2>
        </div>

        <div className="grid gap-8 p-6 sm:p-8 md:grid-cols-12 md:items-start">
          {/* Portrait Column */}
          <div className="md:col-span-4">
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50 shadow-sm">
              <img
                src={DEVELOPER.photoUrl}
                alt={`${DEVELOPER.name} — Developer of LegalEase AI`}
                className="aspect-[3/4] w-full object-cover object-top"
                loading="lazy"
              />
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-center">
                <p className="text-xl font-bold text-navy-900">{DEVELOPER.projectsCount}</p>
                <p className="text-[11px] font-medium text-slate-600">Projects Built</p>
              </div>
              <div className="rounded-xl border border-brass-200 bg-brass-50 p-3 text-center">
                <p className="text-xl font-bold text-navy-900">3-Tier</p>
                <p className="text-[11px] font-medium text-brass-800">Web · AI · Mobile</p>
              </div>
            </div>
          </div>

          {/* Bio, Qualifications, Stack & Links Column */}
          <div className="space-y-5 md:col-span-8">
            <div>
              <h3 className="text-2xl font-bold text-navy-900">{DEVELOPER.name}</h3>
              <p className="mt-1 text-sm font-semibold text-brass-700">{DEVELOPER.role}</p>
              <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-slate-600">
                <MapPin className="h-3.5 w-3.5 text-brass-600" />
                {DEVELOPER.location}
              </p>
            </div>

            <p className="text-sm leading-relaxed text-slate-600">
              Across Maharashtra and India, students signing their first offer letters, tenants agreeing to Leave &amp;
              License lock-in clauses, and families reading government notices frequently struggle with dense legal
              English. I architected LegalEase AI to bridge that gap—combining full-stack MERN architecture, isolated
              FAISS retrieval-augmented generation, Tesseract OCR, multilingual explanations (English, हिन्दी, मराठी),
              and a companion Flutter Android app so every clause can be verified before signing.
            </p>

            {/* Academic Qualifications */}
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-navy-800">
                <GraduationCap className="h-4 w-4 text-brass-600" />
                Academic Qualifications
              </div>
              <div className="mt-3 space-y-2.5">
                {DEVELOPER.qualifications.map((item) => (
                  <div key={item.degree} className="flex flex-col justify-between gap-0.5 sm:flex-row sm:items-center">
                    <div>
                      <p className="text-sm font-semibold text-navy-900">{item.degree}</p>
                      <p className="text-xs text-slate-600">{item.institution}</p>
                    </div>
                    <span className="shrink-0 text-xs font-medium text-brass-700">{item.period}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Achievements & Relevant Stack */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200 p-4">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-navy-800">
                  <Award className="h-4 w-4 text-brass-600" />
                  Academic &amp; Tech Honors
                </div>
                <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-slate-600">
                  {DEVELOPER.highlights.map((h) => (
                    <li key={h}>• {h}</li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl border border-slate-200 p-4">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-navy-800">
                  <Code2 className="h-4 w-4 text-brass-600" />
                  Platform Engineering Stack
                </div>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {DEVELOPER.coreStack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-navy-800"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Contact & Profiles */}
            <div className="flex flex-wrap gap-2.5 pt-1">
              <a
                href={`mailto:${DEVELOPER.email}`}
                className="inline-flex items-center gap-2 rounded-lg bg-navy-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-navy-800"
              >
                <Mail className="h-3.5 w-3.5 text-brass-400" />
                {DEVELOPER.email}
              </a>
              <a
                href={DEVELOPER.linkedin}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-navy-900 transition-colors hover:border-brass-400 hover:bg-brass-50"
              >
                <Linkedin className="h-3.5 w-3.5 text-brass-700" />
                LinkedIn
                <ExternalLink className="h-3 w-3 text-slate-400" />
              </a>
              <a
                href={DEVELOPER.github}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-navy-900 transition-colors hover:border-brass-400 hover:bg-brass-50"
              >
                <Github className="h-3.5 w-3.5 text-navy-900" />
                GitHub
                <ExternalLink className="h-3 w-3 text-slate-400" />
              </a>
              <a
                href={DEVELOPER.portfolio}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-navy-900 transition-colors hover:border-brass-400 hover:bg-brass-50"
              >
                <FolderGit2 className="h-3.5 w-3.5 text-brass-700" />
                Portfolio
                <ExternalLink className="h-3 w-3 text-slate-400" />
              </a>
            </div>
          </div>
        </div>
      </section>

      <div className="mt-8 grid gap-6 sm:grid-cols-2">
        <div className="card p-6">
          <h2 className="text-base font-semibold text-navy-900">Who It Helps</h2>
          <ul className="mt-3 space-y-2 text-sm text-slate-600">
            <li>• Students &amp; first-time employees reviewing offer letters and training bonds</li>
            <li>• Tenants &amp; landlords checking Leave &amp; License deposits and lock-in clauses</li>
            <li>• Freelancers &amp; small businesses reviewing service contracts and NDAs</li>
            <li>• Citizens reading government notifications and regulatory circulars</li>
          </ul>
        </div>
        <div className="card p-6">
          <h2 className="text-base font-semibold text-navy-900">Engineering Principles</h2>
          <ul className="mt-3 space-y-2 text-sm text-slate-600">
            <li>• Strict user-level access isolation and per-document FAISS vector indexes</li>
            <li>• Configurable open-source &amp; cloud LLM support (Gemini, OpenAI-compatible, Ollama)</li>
            <li>• Prompt-injection defense treating uploaded text strictly as untrusted data</li>
            <li>• Deterministic diffing paired with transparent AI explanations</li>
          </ul>
        </div>
      </div>

      <div className="mt-8 card p-6">
        <h2 className="text-base font-semibold text-navy-900">Official Indian Reference Portals</h2>
        <p className="mt-2 text-sm text-slate-600">
          When contextualizing common contract categories, LegalEase AI links to official public statutory repositories:
        </p>
        <ul className="mt-3 space-y-1.5 text-sm text-navy-800">
          <li>
            <a href="https://www.indiacode.nic.in/" target="_blank" rel="noreferrer" className="hover:text-brass-700 hover:underline">
              India Code (Legislative Department, Ministry of Law &amp; Justice)
            </a>
          </li>
          <li>
            <a href="https://www.rbi.org.in/" target="_blank" rel="noreferrer" className="hover:text-brass-700 hover:underline">
              Reserve Bank of India (RBI)
            </a>
          </li>
          <li>
            <a href="https://www.mca.gov.in/" target="_blank" rel="noreferrer" className="hover:text-brass-700 hover:underline">
              Ministry of Corporate Affairs (MCA)
            </a>
          </li>
          <li>
            <a href="https://labour.gov.in/" target="_blank" rel="noreferrer" className="hover:text-brass-700 hover:underline">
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
