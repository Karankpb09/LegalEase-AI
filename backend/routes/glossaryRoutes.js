const express = require('express');
const { getGlossary, searchGlossary, getGlossaryById } = require('../controllers/glossaryController');

const router = express.Router();

// Glossary is curated reference data accessible both publicly and when authenticated
router.get('/', getGlossary);
router.get('/search', searchGlossary);
router.get('/:id', getGlossaryById);

module.exports = router;
