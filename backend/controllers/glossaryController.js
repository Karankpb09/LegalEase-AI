const { GLOSSARY_TERMS } = require('../utils/glossaryData');
const AppError = require('../utils/AppError');
const { sendSuccess } = require('../utils/response');
const { LANGUAGES } = require('../utils/constants');

function formatTerm(entry, language = 'English') {
  const lang = LANGUAGES.includes(language) ? language : 'English';
  const translation = entry.translations[lang] || entry.translations.English;
  return {
    id: entry.id,
    term: entry.term,
    category: entry.category,
    language: lang,
    simpleDefinition: translation.simpleDefinition,
    detailedExplanation: translation.detailedExplanation,
    example: translation.example,
    relatedTerms: entry.relatedTerms,
    indianReference: entry.indianReference,
    availableLanguages: Object.keys(entry.translations)
  };
}

function getGlossary(req, res) {
  const language = req.query.language || 'English';
  const category = req.query.category;

  let items = GLOSSARY_TERMS;
  if (category && category !== 'All') {
    items = items.filter((item) => item.category.toLowerCase() === category.toLowerCase());
  }

  const formatted = items.map((item) => formatTerm(item, language));
  const categories = ['All', ...new Set(GLOSSARY_TERMS.map((item) => item.category))];

  return sendSuccess(res, {
    statusCode: 200,
    message: 'Legal glossary fetched successfully.',
    data: {
      terms: formatted,
      categories,
      total: formatted.length
    }
  });
}

function searchGlossary(req, res) {
  const q = (req.query.q || '').trim().toLowerCase();
  const category = req.query.category;
  const language = req.query.language || 'English';

  let items = GLOSSARY_TERMS;
  if (category && category !== 'All') {
    items = items.filter((item) => item.category.toLowerCase() === category.toLowerCase());
  }

  if (q) {
    items = items.filter((item) => {
      const en = item.translations.English;
      const localized = item.translations[language] || en;
      return (
        item.term.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        en.simpleDefinition.toLowerCase().includes(q) ||
        en.detailedExplanation.toLowerCase().includes(q) ||
        localized.simpleDefinition.toLowerCase().includes(q)
      );
    });
  }

  return sendSuccess(res, {
    statusCode: 200,
    message: 'Glossary search completed.',
    data: {
      terms: items.map((item) => formatTerm(item, language)),
      total: items.length
    }
  });
}

function getGlossaryById(req, res, next) {
  const language = req.query.language || 'English';
  const entry = GLOSSARY_TERMS.find((item) => item.id === req.params.id);
  if (!entry) {
    return next(new AppError('Glossary term not found.', 404, 'GLOSSARY_NOT_FOUND'));
  }

  return sendSuccess(res, {
    statusCode: 200,
    message: 'Glossary term retrieved.',
    data: {
      term: formatTerm(entry, language)
    }
  });
}

module.exports = {
  getGlossary,
  searchGlossary,
  getGlossaryById
};
