# LegalEase AI — Database Schema (MongoDB / Mongoose)

## 1. User (`users`)
| Field | Type | Constraints / Notes |
|---|---|---|
| `_id` | ObjectId | Primary key |
| `name` | String | Required, trimmed, 2–80 chars |
| `email` | String | Required, unique, lowercase, validated |
| `passwordHash` | String | Required, bcrypt hash (select: false by default) |
| `preferredLanguage` | String | Enum: `['English', 'Hindi', 'Marathi']`, default `'English'` |
| `preferredExplanationLevel` | String | Enum: `['Beginner', 'Intermediate', 'Professional']`, default `'Beginner'` |
| `createdAt` | Date | Auto timestamp |
| `updatedAt` | Date | Auto timestamp |

Indexes: `{ email: 1 }` (unique).

## 2. Document (`documents`)
| Field | Type | Constraints / Notes |
|---|---|---|
| `_id` | ObjectId | Primary key |
| `userId` | ObjectId | Ref `User`, required, indexed |
| `title` | String | Required, trimmed, max 200 chars |
| `originalFilename` | String | Sanitized original filename |
| `storedFilename` | String | UUID-based filename on disk |
| `filePath` | String | Absolute/relative path outside public webroot |
| `fileType` | String | Enum: `['pdf', 'docx', 'txt']` |
| `mimeType` | String | Validated MIME type |
| `fileSize` | Number | Bytes |
| `category` | String | Enum: Employment Agreement, Rental Agreement, Loan Agreement, Business Contract, Government Notification, Regulatory Document, Privacy Policy, Terms and Conditions, Other |
| `description` | String | Optional, max 1000 chars |
| `pageCount` | Number | Default 0 |
| `pages` | Array | `[{ pageNumber, text, headings, ocrUsed }]` |
| `clauses` | Array | `[{ clauseId, heading, text, pageNumber }]` |
| `extractedTextMetadata` | Object | `{ charCount, wordCount, chunkCount, ocrPages, extractionMethod, languageHint }` |
| `processingStatus` | String | Enum: `['uploaded', 'processing', 'processed', 'failed']` |
| `processingError` | String | Error details if failed |
| `vectorIndexed` | Boolean | Default false |
| `processedAt` | Date | Timestamp when extraction + indexing completed |
| `createdAt` / `updatedAt` | Date | Auto timestamps |

Indexes: `{ userId: 1, createdAt: -1 }`, `{ userId: 1, category: 1 }`, `{ userId: 1, processingStatus: 1 }`.

## 3. Analysis (`analyses`)
| Field | Type | Constraints / Notes |
|---|---|---|
| `_id` | ObjectId | Primary key |
| `userId` | ObjectId | Ref `User`, required |
| `documentId` | ObjectId | Ref `Document`, required |
| `language` | String | Enum: `['English', 'Hindi', 'Marathi']` |
| `explanationLevel` | String | Enum: `['Beginner', 'Intermediate', 'Professional']` |
| `summary` | Object | `{ overview, documentTypeDetected, keyParties, effectiveDates, keyTakeaways, uncertaintyNotes }` |
| `simplifiedClauses` | Array | `[{ clauseId, heading, originalClause, simplifiedExplanation, keyTakeaway, importantTerms, possibleObligations, financialImplications, relevantConditions, sourcePage, sourceSection, uncertaintyNote }]` |
| `detectedObligations` | Array | `[{ party, obligation, condition, sourcePage, sourceSection }]` |
| `riskFindings` | Array | `[{ category, originalText, simplifiedExplanation, sourcePage, sourceSection, reasonForFlagging, potentialImplications, suggestedReviewQuestion, severityLabel, confidenceLevel }]` |
| `legalReferences` | Array | `[{ sourceName, sourceUrl, relevantSection, publicationDate, retrievalDate, note }]` |
| `disclaimer` | String | Mandatory informational disclaimer |
| `createdAt` / `updatedAt` | Date | Auto timestamps |

Indexes: `{ userId: 1, documentId: 1, language: 1, explanationLevel: 1 }`, `{ userId: 1, createdAt: -1 }`.

## 4. Conversation (`conversations`)
| Field | Type | Constraints / Notes |
|---|---|---|
| `_id` | ObjectId | Primary key |
| `userId` | ObjectId | Ref `User`, required |
| `documentId` | ObjectId | Ref `Document`, required |
| `title` | String | Auto-derived or user-named |
| `messages` | Array | `[{ role: 'user'|'assistant', content, citations: [{ pageNumber, section, excerpt, score }], distinctionNote, timestamp }]` |
| `isActive` | Boolean | Default true |
| `createdAt` / `updatedAt` | Date | Auto timestamps |

Indexes: `{ userId: 1, documentId: 1, updatedAt: -1 }`.

## 5. Comparison (`comparisons`)
| Field | Type | Constraints / Notes |
|---|---|---|
| `_id` | ObjectId | Primary key |
| `userId` | ObjectId | Ref `User`, required |
| `documentAId` | ObjectId | Ref `Document`, required |
| `documentBId` | ObjectId | Ref `Document`, required |
| `differences` | Object | `{ addedClauses, removedClauses, modifiedClauses, financialChanges, dateChanges, noticePeriodChanges, terminationChanges, obligationChanges, stats }` |
| `explanation` | Object | `{ summary, importantChanges, recommendations, disclaimer }` |
| `language` | String | Enum: `['English', 'Hindi', 'Marathi']` |
| `createdAt` | Date | Auto timestamp |

Indexes: `{ userId: 1, createdAt: -1 }`.
