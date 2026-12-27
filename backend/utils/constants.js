const DOCUMENT_CATEGORIES = [
  'Employment Agreement',
  'Rental Agreement',
  'Loan Agreement',
  'Business Contract',
  'Government Notification',
  'Regulatory Document',
  'Privacy Policy',
  'Terms and Conditions',
  'Other'
];

const LANGUAGES = ['English', 'Hindi', 'Marathi'];
const EXPLANATION_LEVELS = ['Beginner', 'Intermediate', 'Professional'];
const PROCESSING_STATUSES = ['uploaded', 'processing', 'processed', 'failed'];

const LEGAL_DISCLAIMER =
  'Informational Only: LegalEase AI provides AI-assisted plain-language explanations and structured highlights based on your uploaded document. It does not constitute legal advice, a legal opinion, or an authoritative determination of enforceability under Indian law. Consult a qualified advocate enrolled with the Bar Council of India for legal advice.';

module.exports = {
  DOCUMENT_CATEGORIES,
  LANGUAGES,
  EXPLANATION_LEVELS,
  PROCESSING_STATUSES,
  LEGAL_DISCLAIMER
};
