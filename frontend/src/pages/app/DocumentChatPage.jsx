import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AlertCircle, BookMarked, MessageSquarePlus, Send } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { LANGUAGES } from '../../utils/constants';
import EmptyState from '../../components/EmptyState';
import DisclaimerBanner from '../../components/DisclaimerBanner';

const STARTER_QUESTIONS = [
  'What is this document about?',
  'What are my main responsibilities?',
  'Can this agreement be terminated early?',
  'What is the notice period?',
  'Is there a penalty for early termination?',
  'Which clauses should I read carefully?'
];

export default function DocumentChatPage() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialDocId = searchParams.get('doc') || '';

  const [documents, setDocuments] = useState([]);
  const [selectedDocId, setSelectedDocId] = useState(initialDocId);
  const [conversations, setConversations] = useState([]);
  const [activeConv, setActiveConv] = useState(null);
  const [language, setLanguage] = useState(user?.preferredLanguage || 'English');
  const [question, setQuestion] = useState('');
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadDocs() {
      setLoading(true);
      try {
        const res = await api.get('/documents', { params: { status: 'processed', limit: 50 } });
        const docs = res.data.data.documents || [];
        setDocuments(docs);
        if (!selectedDocId && docs[0]) {
          setSelectedDocId(docs[0]._id);
        }
      } catch (err) {
        setError(err.message || 'Failed to load processed documents.');
      } finally {
        setLoading(false);
      }
    }
    loadDocs();
  }, []);

  const loadHistory = useCallback(async (docId) => {
    if (!docId) return;
    setError('');
    try {
      const res = await api.get(`/chat/${docId}/history`);
      const list = res.data.data.conversations || [];
      setConversations(list);
      setActiveConv(list[0] || null);
    } catch (err) {
      setError(err.message || 'Failed to load chat history.');
    }
  }, []);

  useEffect(() => {
    if (selectedDocId) {
      setSearchParams({ doc: selectedDocId });
      loadHistory(selectedDocId);
    }
  }, [selectedDocId, loadHistory, setSearchParams]);

  const handleNewConversation = async () => {
    if (!selectedDocId) return;
    setError('');
    try {
      const res = await api.post(`/chat/${selectedDocId}/new`, {});
      const created = res.data.data.conversation;
      setConversations((prev) => [created, ...prev]);
      setActiveConv(created);
    } catch (err) {
      setError(err.message || 'Failed to create new conversation.');
    }
  };

  const handleSend = async (promptText) => {
    const textToSend = (promptText ?? question).trim();
    if (!textToSend || !selectedDocId) return;

    setSending(true);
    setError('');
    try {
      const res = await api.post(`/chat/${selectedDocId}/message`, {
        message: textToSend,
        conversationId: activeConv?._id,
        language
      });
      const updated = res.data.data.conversation;
      setActiveConv(updated);
      setConversations((prev) => {
        const exists = prev.some((c) => c._id === updated._id);
        return exists ? prev.map((c) => (c._id === updated._id ? updated : c)) : [updated, ...prev];
      });
      if (!promptText) setQuestion('');
    } catch (err) {
      setError(err.message || 'Failed to get AI response.');
    } finally {
      setSending(false);
    }
  };

  if (loading) {
    return <div className="card animate-pulse p-8 text-sm text-slate-500">Loading RAG chat workspace...</div>;
  }

  if (documents.length === 0) {
    return (
      <EmptyState
        icon={BookMarked}
        title="No processed documents available for chat"
        description="Upload and process a PDF, DOCX, or TXT document first so LegalEase AI can index it into FAISS for citation-grounded Q&A."
        actionLabel="Upload Document"
        actionTo="/app/upload"
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">AI Document Chat (RAG)</h1>
          <p className="mt-1 text-sm text-slate-600">
            Ask questions grounded strictly in the selected document&apos;s FAISS vector index with page citations.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <select
            value={selectedDocId}
            onChange={(e) => setSelectedDocId(e.target.value)}
            className="input-field w-auto min-w-[220px] py-2 text-xs font-medium"
            aria-label="Select document"
          >
            {documents.map((d) => (
              <option key={d._id} value={d._id}>
                {d.title} ({d.pageCount}p)
              </option>
            ))}
          </select>

          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="input-field w-auto py-2 text-xs font-medium"
            aria-label="Response language"
          >
            {LANGUAGES.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <div role="alert" className="flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-800">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Conversation History Sidebar */}
        <div className="card flex flex-col p-4 lg:col-span-3">
          <button type="button" onClick={handleNewConversation} className="btn-primary w-full py-2 text-xs">
            <MessageSquarePlus className="h-4 w-4" />
            New Conversation
          </button>

          <div className="mt-4 space-y-1.5">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">Saved Threads</p>
            {conversations.length === 0 ? (
              <p className="py-3 text-xs text-slate-500">No conversations yet. Ask a question to start.</p>
            ) : (
              conversations.map((conv) => (
                <button
                  key={conv._id}
                  type="button"
                  onClick={() => setActiveConv(conv)}
                  className={`w-full rounded-lg px-3 py-2 text-left text-xs transition-colors ${
                    activeConv?._id === conv._id
                      ? 'bg-indigo-50 font-semibold text-indigo-700'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <p className="truncate">{conv.title}</p>
                  <p className="mt-0.5 text-[10px] text-slate-400">{conv.messages?.length || 0} messages</p>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Chat Area */}
        <div className="card flex min-h-[540px] flex-col lg:col-span-9">
          <div className="flex-1 space-y-4 overflow-y-auto p-5">
            {(!activeConv || activeConv.messages?.length === 0) && (
              <div className="py-6">
                <p className="text-sm font-medium text-slate-800">Try asking about this document:</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {STARTER_QUESTIONS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      disabled={sending}
                      onClick={() => handleSend(q)}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {(activeConv?.messages || []).map((msg, idx) => (
              <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[85%] rounded-xl px-4 py-3 text-sm ${
                    msg.role === 'user'
                      ? 'bg-navy-800 text-white'
                      : 'border border-slate-200 bg-slate-50 text-slate-800'
                  }`}
                >
                  <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>

                  {msg.role === 'assistant' && msg.citations?.length > 0 && (
                    <div className="mt-3 space-y-1.5 border-t border-slate-200 pt-2.5">
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                        Document Citations
                      </p>
                      {msg.citations.map((cit, cIdx) => (
                        <div key={cIdx} className="rounded border border-slate-200 bg-white p-2 text-xs">
                          <span className="font-semibold text-indigo-700">
                            Page {cit.pageNumber} · {cit.section}
                          </span>
                          {cit.excerpt && <p className="mt-1 text-slate-600">&ldquo;{cit.excerpt}&rdquo;</p>}
                        </div>
                      ))}
                    </div>
                  )}

                  {msg.role === 'assistant' && msg.distinctionNote && (
                    <p className="mt-2 text-[11px] text-slate-500">{msg.distinctionNote}</p>
                  )}
                </div>
              </div>
            ))}

            {sending && (
              <div className="flex justify-start">
                <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-500">
                  Retrieving relevant chunks and generating grounded response...
                </div>
              </div>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center gap-2.5 border-t border-slate-200 p-4"
          >
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ask about termination, deposit, notice period, penalties, or obligations..."
              className="input-field flex-1"
              disabled={sending}
            />
            <button type="submit" disabled={sending || !question.trim()} className="btn-primary px-4 py-2.5">
              <Send className="h-4 w-4" />
              Send
            </button>
          </form>
        </div>
      </div>

      <DisclaimerBanner compact />
    </div>
  );
}
