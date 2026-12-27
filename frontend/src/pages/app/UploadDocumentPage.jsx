import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, CheckCircle2, FileText, HardDrive, UploadCloud, X } from 'lucide-react';
import api from '../../services/api';
import { DOCUMENT_CATEGORIES, MAX_FILE_SIZE_MB, MAX_USER_STORAGE_MB } from '../../utils/constants';
import DisclaimerBanner from '../../components/DisclaimerBanner';

const MAX_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;
const ALLOWED_EXT = ['.pdf', '.docx', '.txt'];

export default function UploadDocumentPage() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [file, setFile] = useState(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Employment Agreement');
  const [description, setDescription] = useState('');
  const [dragActive, setDragActive] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [uploadedDoc, setUploadedDoc] = useState(null);
  const [storageInfo, setStorageInfo] = useState({ usedBytes: 0, limitBytes: MAX_USER_STORAGE_MB * 1024 * 1024 });

  useEffect(() => {
    api
      .get('/dashboard/stats')
      .then((res) => {
        const d = res.data?.data;
        if (d && typeof d.storageUsedBytes === 'number') {
          setStorageInfo({
            usedBytes: d.storageUsedBytes,
            limitBytes: d.storageLimitBytes || MAX_USER_STORAGE_MB * 1024 * 1024
          });
        }
      })
      .catch(() => {});
  }, [uploadedDoc]);

  const validateAndSelectFile = (candidate) => {
    setError('');
    if (!candidate) return;

    const nameLower = candidate.name.toLowerCase();
    const hasValidExt = ALLOWED_EXT.some((ext) => nameLower.endsWith(ext));
    if (!hasValidExt) {
      setError('Unsupported file format. Please select a PDF, DOCX, or TXT file.');
      return;
    }

    if (candidate.size === 0) {
      setError('The selected file is empty (0 bytes).');
      return;
    }

    if (candidate.size > MAX_BYTES) {
      setError(`File size exceeds the ${MAX_FILE_SIZE_MB} MB per-file limit.`);
      return;
    }

    if (storageInfo.usedBytes + candidate.size > storageInfo.limitBytes) {
      setError(`Uploading this file would exceed your ${MAX_USER_STORAGE_MB} MB account storage quota.`);
      return;
    }

    setFile(candidate);
    if (!title.trim()) {
      setTitle(candidate.name.replace(/\.[^.]+$/, ''));
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    if (e.dataTransfer.files?.[0]) {
      validateAndSelectFile(e.dataTransfer.files[0]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!file) {
      setError('Please select a PDF, DOCX, or TXT file to upload.');
      return;
    }
    if (!title.trim()) {
      setError('Please enter a document title.');
      return;
    }

    const formData = new FormData();
    formData.append('file', file);
    formData.append('title', title.trim());
    formData.append('category', category);
    formData.append('description', description.trim());
    formData.append('syncProcess', 'true');

    setSubmitting(true);
    setUploadProgress(0);
    try {
      const res = await api.post('/documents/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (evt) => {
          if (evt.total) {
            setUploadProgress(Math.round((evt.loaded * 100) / evt.total));
          }
        }
      });
      const doc = res.data.data.document;
      setUploadedDoc(doc);
      if (doc.processingStatus === 'failed') {
        setError(doc.processingError || 'Document uploaded, but text extraction failed.');
      }
    } catch (err) {
      setError(err.message || 'Failed to upload document.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Upload Legal Document</h1>
        <p className="mt-1 text-sm text-slate-600">
          Upload a PDF, DOCX, or TXT file (up to {MAX_FILE_SIZE_MB} MB per file, {MAX_USER_STORAGE_MB} MB per account)
          to extract text and build an isolated FAISS search index.
        </p>
      </div>

      {/* Account Storage Quota Meter */}
      <div className="card p-4">
        <div className="flex items-center justify-between text-xs">
          <span className="inline-flex items-center gap-1.5 font-medium text-navy-800">
            <HardDrive className="h-3.5 w-3.5 text-brass-600" />
            Account Storage Quota
          </span>
          <span className="font-semibold text-slate-700">
            {(storageInfo.usedBytes / (1024 * 1024)).toFixed(2)} MB / {Math.round(storageInfo.limitBytes / (1024 * 1024))} MB used
          </span>
        </div>
        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200">
          <div
            className="h-full bg-navy-800 transition-all duration-300"
            style={{
              width: `${Math.min(100, (storageInfo.usedBytes / Math.max(1, storageInfo.limitBytes)) * 100)}%`
            }}
          />
        </div>
      </div>

      {error && (
        <div role="alert" className="flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {uploadedDoc && uploadedDoc.processingStatus === 'processed' && (
        <div className="card border-emerald-200 bg-emerald-50/60 p-5">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-5 w-5 text-emerald-600" />
            <div className="flex-1">
              <h2 className="text-sm font-semibold text-emerald-950">
                &ldquo;{uploadedDoc.title}&rdquo; processed and vector-indexed
              </h2>
              <p className="mt-1 text-xs text-emerald-800">
                Extracted {uploadedDoc.pageCount} page(s) and {uploadedDoc.clauses?.length || 0} clause(s).
              </p>
              <div className="mt-4 flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => navigate(`/app/documents/${uploadedDoc._id}`)}
                  className="btn-primary px-3.5 py-2 text-xs"
                >
                  Open Simplification View
                </button>
                <button
                  type="button"
                  onClick={() => navigate(`/app/chat?doc=${uploadedDoc._id}`)}
                  className="btn-secondary px-3.5 py-2 text-xs"
                >
                  Ask Questions (RAG Chat)
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="card space-y-5 p-6">
        {/* Drop Zone */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={handleDrop}
          className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-10 text-center transition-colors ${
            dragActive ? 'border-indigo-500 bg-indigo-50/50' : 'border-slate-300 bg-slate-50/70'
          }`}
        >
          <UploadCloud className="h-9 w-9 text-indigo-600" />
          <p className="mt-3 text-sm font-medium text-slate-900">
            Drag and drop your legal document here, or{' '}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="font-semibold text-indigo-600 hover:underline"
            >
              browse files
            </button>
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Supports PDF (including scanned OCR), DOCX, and TXT up to {MAX_FILE_SIZE_MB} MB
          </p>
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
            className="hidden"
            onChange={(e) => validateAndSelectFile(e.target.files?.[0])}
          />

          {file && (
            <div className="mt-4 flex items-center gap-3 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs">
              <FileText className="h-4 w-4 text-indigo-600" />
              <span className="font-medium text-slate-800">{file.name}</span>
              <span className="text-slate-500">({(file.size / 1024).toFixed(1)} KB)</span>
              <button
                type="button"
                onClick={() => setFile(null)}
                className="text-slate-400 hover:text-rose-600"
                aria-label="Remove selected file"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="doc-title" className="block text-sm font-medium text-slate-700">
              Document title
            </label>
            <input
              id="doc-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Pune Apartment Rental Agreement"
              className="input-field mt-1"
              required
            />
          </div>
          <div>
            <label htmlFor="doc-category" className="block text-sm font-medium text-slate-700">
              Document category
            </label>
            <select
              id="doc-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="input-field mt-1"
            >
              {DOCUMENT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="doc-desc" className="block text-sm font-medium text-slate-700">
            Description (optional)
          </label>
          <textarea
            id="doc-desc"
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Brief context such as counterparty name, city, or purpose..."
            className="input-field mt-1"
          />
        </div>

        {submitting && (
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-medium text-slate-600">
              <span>{uploadProgress < 100 ? 'Uploading file...' : 'Extracting text & indexing FAISS vectors...'}</span>
              <span>{uploadProgress}%</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
              <div
                className="h-full bg-indigo-600 transition-all duration-200"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          </div>
        )}

        <div className="flex justify-end gap-3">
          <button type="button" onClick={() => navigate('/app/documents')} className="btn-secondary">
            Cancel
          </button>
          <button type="submit" disabled={submitting} className="btn-primary">
            {submitting ? 'Processing...' : 'Upload & Process Document'}
          </button>
        </div>
      </form>

      <DisclaimerBanner compact />
    </div>
  );
}
