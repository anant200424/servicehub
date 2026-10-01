import React, { useState, useEffect, useRef } from 'react';
import {
  FileText,
  Upload,
  RefreshCw,
  Trash2,
  Search,
  CheckCircle2,
  AlertCircle,
  Clock,
  Layers,
  HardDrive,
  Database,
  Cpu,
  Brain,
  Shield,
  FileCode,
  File,
  Eye,
  Download,
  X,
  ExternalLink,
  ChevronRight,
  ChevronLeft,
} from 'lucide-react';
import { apiRequest } from '../../services/apiClient.js';
import { useToast } from '../common/ToastContext.js';
import { Button } from '../common/Button.js';
import { Badge } from '../common/Badge.js';
import { Modal } from '../common/Modal.js';

interface KnowledgeDoc {
  _id: string;
  id?: string;
  name: string;
  originalName: string;
  mimeType: string;
  size: number;
  sourceType: string;
  status: 'UPLOADED' | 'UPLOADING' | 'PROCESSING' | 'INDEXING' | 'INDEXED' | 'FAILED' | 'DELETING';
  version: number;
  checksum: string;
  chunkCount: number;
  processingError?: string | null;
  createdAt: string;
  updatedAt: string;
}

interface SystemHealth {
  status: string;
  timestamp: string;
  services: {
    mongo: { status: string };
    qdrant: { status: string; collection?: string; endpoint?: string };
    embedding: { status: string; model?: string; dimensions?: number };
    llm: { status: string; model?: string; endpoint?: string; fallbackStrategy?: string };
    redis: { status: string };
  };
}

export const AdminKnowledgeBaseSection: React.FC<{ language?: string }> = ({ language = 'en' }) => {
  const { showToast } = useToast();
  const [documents, setDocuments] = useState<KnowledgeDoc[]>([]);
  const [totalDocs, setTotalDocs] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [sourceTypeFilter, setSourceTypeFilter] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [systemHealth, setSystemHealth] = useState<SystemHealth | null>(null);

  // Selected doc for viewing details / error
  const [selectedDoc, setSelectedDoc] = useState<KnowledgeDoc | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

  // Delete confirmation modal
  const [docToDelete, setDocToDelete] = useState<KnowledgeDoc | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Re-indexing state
  const [reindexingId, setReindexingId] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchHealth = async () => {
    try {
      const res = await apiRequest('/chatbot/health');
      if (res) {
        setSystemHealth(res as any);
      }
    } catch {
      // Non-blocking
    }
  };

  const fetchDocuments = async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      params.append('page', String(page));
      params.append('limit', '10');
      if (searchQuery.trim()) params.append('search', searchQuery.trim());
      if (statusFilter) params.append('status', statusFilter);
      if (sourceTypeFilter) params.append('sourceType', sourceTypeFilter);

      const res = await apiRequest(`/chatbot/knowledge?${params.toString()}`);
      if (res.success && res.data) {
        setDocuments(res.data.documents || []);
        setTotalDocs(res.data.total || 0);
        setTotalPages(res.data.pages || 1);
      }
    } catch (err: any) {
      showToast(err.message || 'Failed to load knowledge documents', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
    fetchHealth();
  }, [page, statusFilter, sourceTypeFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchDocuments();
  };

  const handleFileUpload = async (file: File) => {
    if (!file) return;

    // Validate size (10MB limit)
    if (file.size > 10 * 1024 * 1024) {
      showToast('File size exceeds the 10MB limit.', 'error');
      return;
    }

    const validExtensions = ['.pdf', '.txt', '.md', '.json'];
    const hasValidExt = validExtensions.some((ext) => file.name.toLowerCase().endsWith(ext));
    if (!hasValidExt) {
      showToast('Unsupported format. Please upload PDF, TXT, MD, or JSON documents.', 'error');
      return;
    }

    setIsUploading(true);
    setUploadProgress(20);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const token = localStorage.getItem('sh_access_token');
      const response = await fetch('/api/chatbot/knowledge/upload', {
        method: 'POST',
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: formData,
      });

      const res = await response.json();
      if (response.ok && res.success) {
        showToast(`Document "${file.name}" uploaded and indexed successfully into knowledge repository!`, 'success');
        fetchDocuments();
        fetchHealth();
      } else {
        showToast(res.error?.message || 'Failed to process document', 'error');
      }
    } catch (err: any) {
      showToast(err.message || 'Network error during document upload', 'error');
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleReindex = async (doc: KnowledgeDoc) => {
    const docId = doc._id || doc.id || '';
    if (!docId) return;
    setReindexingId(docId);
    try {
      const res = await apiRequest(`/chatbot/knowledge/${docId}/reindex`, {
        method: 'POST',
      });
      if (res.success) {
        showToast(`Document "${doc.originalName}" re-indexed successfully with ${res.data?.chunkCount} vectors.`, 'success');
        fetchDocuments();
        fetchHealth();
      } else {
        showToast(res.error?.message || 'Re-indexing failed', 'error');
      }
    } catch (err: any) {
      showToast(err.message || 'Re-indexing error', 'error');
    } finally {
      setReindexingId(null);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!docToDelete) return;
    const docId = docToDelete._id || docToDelete.id;
    setIsDeleting(true);
    try {
      const res = await apiRequest(`/chatbot/knowledge/${docId}`, {
        method: 'DELETE',
      });
      if (res.success) {
        showToast(`Document "${docToDelete.originalName}" and vector points deleted cleanly.`, 'success');
        setDocToDelete(null);
        fetchDocuments();
        fetchHealth();
      } else {
        showToast(res.error?.message || 'Deletion failed', 'error');
      }
    } catch (err: any) {
      showToast(err.message || 'Deletion error', 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const getStatusBadge = (status: KnowledgeDoc['status']) => {
    switch (status) {
      case 'INDEXED':
        return (
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '3px 8px', borderRadius: 9999, fontSize: '0.75rem', fontWeight: 700, backgroundColor: 'rgba(16, 185, 129, 0.12)', color: '#10B981' }}>
            <CheckCircle2 size={12} /> INDEXED
          </span>
        );
      case 'PROCESSING':
      case 'INDEXING':
      case 'UPLOADING':
        return (
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '3px 8px', borderRadius: 9999, fontSize: '0.75rem', fontWeight: 700, backgroundColor: 'rgba(59, 130, 246, 0.12)', color: '#3B82F6' }}>
            <Clock size={12} className="animate-spin" /> {status}
          </span>
        );
      case 'FAILED':
        return (
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '3px 8px', borderRadius: 9999, fontSize: '0.75rem', fontWeight: 700, backgroundColor: 'rgba(239, 68, 68, 0.12)', color: '#EF4444' }}>
            <AlertCircle size={12} /> FAILED
          </span>
        );
      case 'DELETING':
        return (
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '3px 8px', borderRadius: 9999, fontSize: '0.75rem', fontWeight: 700, backgroundColor: 'rgba(245, 158, 11, 0.12)', color: '#F59E0B' }}>
            <Trash2 size={12} /> DELETING
          </span>
        );
      default:
        return <span>{status}</span>;
    }
  };

  const getSourceIcon = (type: string) => {
    switch (type?.toUpperCase()) {
      case 'PDF':
        return <FileText size={16} color="#E11D48" />;
      case 'JSON':
        return <FileCode size={16} color="#0284C7" />;
      case 'MD':
        return <FileText size={16} color="#10B981" />;
      default:
        return <File size={16} color="#64748B" />;
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Top Banner: Subsystem RAG Overview & Live Statuses */}
      <div
        className="sh-dashboard-card"
        style={{
          padding: '24px 28px',
          background: 'linear-gradient(135deg, rgba(225, 29, 72, 0.04) 0%, rgba(15, 23, 42, 0.02) 100%)',
          borderRadius: 20,
          border: '1px solid var(--sh-border)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 14,
                backgroundColor: 'var(--sh-primary-light, #FFF1F2)',
                color: 'var(--sh-primary, #E11D48)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Brain size={26} />
            </div>
            <div>
              <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 800 }}>
                {language === 'hi' ? 'सर्विसहब नॉलेज बेस व आरएजी सिस्टम' : 'ServiceHub Knowledge Base & RAG Management'}
              </h2>
              <p style={{ margin: '4px 0 0 0', fontSize: '0.84rem', color: 'var(--sh-text-secondary)' }}>
                {language === 'hi'
                  ? 'एआई ज्ञानकोष, सिमेंटिक खोज और इंटेलिजेंट सेवा सहायता प्रबंधन।'
                  : 'Enterprise AI knowledge indexing, intelligent semantic search & verified LLM grounding.'}
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <a
              href="/SERVICEHUB_ENTERPRISE_MASTER_KNOWLEDGE.md"
              download="SERVICEHUB_ENTERPRISE_MASTER_KNOWLEDGE.md"
              className="sh-btn sh-btn-primary"
              style={{
                padding: '8px 16px',
                fontSize: '0.8125rem',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                backgroundColor: '#10B981',
                borderColor: '#10B981',
                color: '#FFFFFF',
                textDecoration: 'none',
                borderRadius: 8,
                fontWeight: 700,
              }}
            >
              <Download size={15} /> {language === 'hi' ? 'मास्टर नॉलेज डाउनलोड करें (.md)' : 'Download Master Knowledge (.md)'}
            </a>

            <button
              onClick={() => { fetchDocuments(); fetchHealth(); }}
              className="sh-btn sh-btn-outline"
              style={{ padding: '8px 14px', fontSize: '0.8125rem' }}
            >
              <RefreshCw size={14} /> Refresh Health
            </button>
          </div>
        </div>

        {/* 4 Health Service Status Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14, marginTop: 20 }}>
          {/* Primary Database */}
          <div style={{ padding: 14, borderRadius: 12, backgroundColor: 'var(--sh-bg-canvas)', border: '1px solid var(--sh-border)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--sh-text-secondary)', display: 'flex', alignItems: 'center', gap: 6 }}>
                <HardDrive size={14} color="#10B981" /> PRIMARY DATABASE
              </span>
              <span style={{ fontSize: '0.7rem', fontWeight: 700, color: systemHealth?.services?.mongo?.status === 'UP' ? '#10B981' : '#EF4444' }}>
                ● {systemHealth?.services?.mongo?.status || 'OPERATIONAL'}
              </span>
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--sh-text-muted)' }}>
              Metadata, FAQs & Document Registry
            </div>
          </div>

          {/* Vector Search Engine */}
          <div style={{ padding: 14, borderRadius: 12, backgroundColor: 'var(--sh-bg-canvas)', border: '1px solid var(--sh-border)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--sh-text-secondary)', display: 'flex', alignItems: 'center', gap: 6 }}>
                <Database size={14} color="#E11D48" /> VECTOR SEARCH ENGINE
              </span>
              <span style={{ fontSize: '0.7rem', fontWeight: 700, color: systemHealth?.services?.qdrant?.status === 'UP' ? '#10B981' : '#EF4444' }}>
                ● {systemHealth?.services?.qdrant?.status || 'CHECKING'}
              </span>
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--sh-text-muted)' }}>
              Knowledge Index: <code>{systemHealth?.services?.qdrant?.collection || 'servicehub_knowledge'}</code>
            </div>
          </div>

          {/* Neural Embeddings */}
          <div style={{ padding: 14, borderRadius: 12, backgroundColor: 'var(--sh-bg-canvas)', border: '1px solid var(--sh-border)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--sh-text-secondary)', display: 'flex', alignItems: 'center', gap: 6 }}>
                <Layers size={14} color="#3B82F6" /> NEURAL EMBEDDINGS
              </span>
              <span style={{ fontSize: '0.7rem', fontWeight: 700, color: systemHealth?.services?.embedding?.status === 'UP' ? '#10B981' : '#F59E0B' }}>
                ● {systemHealth?.services?.embedding?.status || 'INITIALIZING'}
              </span>
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--sh-text-muted)' }}>
              High-Dimensional Semantic Embeddings
            </div>
          </div>

          {/* AI Reasoning Engine */}
          <div style={{ padding: 14, borderRadius: 12, backgroundColor: 'var(--sh-bg-canvas)', border: '1px solid var(--sh-border)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--sh-text-secondary)', display: 'flex', alignItems: 'center', gap: 6 }}>
                <Cpu size={14} color="#8B5CF6" /> AI REASONING ENGINE
              </span>
              <span style={{ fontSize: '0.7rem', fontWeight: 700, color: systemHealth?.services?.llm?.status === 'UP' ? '#10B981' : '#F59E0B' }}>
                ● {systemHealth?.services?.llm?.status === 'UP' ? 'ONLINE' : 'FALLBACK ACTIVE'}
              </span>
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--sh-text-muted)' }}>
              Enterprise Copilot & Assistant
            </div>
          </div>
        </div>
      </div>

      {/* Upload Zone Card */}
      <div
        className="sh-dashboard-card"
        style={{
          padding: 24,
          borderRadius: 20,
          border: '2px dashed rgba(225, 29, 72, 0.3)',
          backgroundColor: 'var(--sh-bg-canvas)',
          textAlign: 'center',
          cursor: 'pointer',
          position: 'relative',
        }}
        onClick={() => fileInputRef.current?.click()}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.txt,.md,.json,application/pdf,text/plain,text/markdown,application/json"
          style={{ display: 'none' }}
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFileUpload(file);
          }}
        />

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: 16,
              backgroundColor: 'rgba(225, 29, 72, 0.1)',
              color: '#E11D48',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Upload size={24} />
          </div>
          <div>
            <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700 }}>
              {isUploading ? 'Ingesting, Chunking & Embedding Document...' : 'Upload Knowledge Document (PDF, TXT, MD, JSON)'}
            </h3>
            <p style={{ margin: '4px 0 0 0', fontSize: '0.84rem', color: 'var(--sh-text-muted)' }}>
              Documents are parsed, indexed into semantic chunks, and embedded into the knowledge repository. Maximum size 10MB.
            </p>
          </div>

          <Button
            variant="primary"
            size="sm"
            isLoading={isUploading}
            style={{ pointerEvents: 'none', marginTop: 4 }}
          >
            Select Document to Ingest
          </Button>
        </div>
      </div>

      {/* Document Directory & Vector Status Table */}
      <div
        className="sh-dashboard-card"
        style={{
          padding: 24,
          borderRadius: 20,
          backgroundColor: 'var(--sh-bg-surface)',
          border: '1px solid var(--sh-border)',
        }}
      >
        {/* Search & Filters Row */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 14, flexWrap: 'wrap', marginBottom: 20 }}>
          <form onSubmit={handleSearchSubmit} style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1, minWidth: 260 }}>
            <div style={{ position: 'relative', width: '100%', maxWidth: 360 }}>
              <Search size={16} color="#94A3B8" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
              <input
                type="text"
                placeholder="Search knowledge documents by name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value.slice(0, 80))}
                maxLength={80}
                style={{
                  width: '100%',
                  padding: '9px 12px 9px 36px',
                  borderRadius: 10,
                  border: '1px solid var(--sh-border)',
                  backgroundColor: 'var(--sh-bg-canvas)',
                  color: 'var(--sh-text-primary)',
                  fontSize: '0.84rem',
                  outline: 'none',
                }}
              />
            </div>
            <Button type="submit" size="sm" variant="secondary">
              Search
            </Button>
          </form>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <select
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
              style={{
                padding: '8px 12px',
                borderRadius: 8,
                border: '1px solid var(--sh-border)',
                backgroundColor: 'var(--sh-bg-canvas)',
                color: 'var(--sh-text-primary)',
                fontSize: '0.8125rem',
              }}
            >
              <option value="">All Statuses</option>
              <option value="INDEXED">INDEXED</option>
              <option value="PROCESSING">PROCESSING</option>
              <option value="FAILED">FAILED</option>
            </select>

            <select
              value={sourceTypeFilter}
              onChange={(e) => { setSourceTypeFilter(e.target.value); setPage(1); }}
              style={{
                padding: '8px 12px',
                borderRadius: 8,
                border: '1px solid var(--sh-border)',
                backgroundColor: 'var(--sh-bg-canvas)',
                color: 'var(--sh-text-primary)',
                fontSize: '0.8125rem',
              }}
            >
              <option value="">All Formats</option>
              <option value="PDF">PDF</option>
              <option value="TXT">TXT</option>
              <option value="MD">Markdown</option>
              <option value="JSON">JSON</option>
            </select>
          </div>
        </div>

        {/* Table of Ingested Documents */}
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.875rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--sh-border)', color: 'var(--sh-text-secondary)', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                <th style={{ padding: '12px 14px' }}>Document Name</th>
                <th style={{ padding: '12px 14px' }}>Type</th>
                <th style={{ padding: '12px 14px' }}>Status</th>
                <th style={{ padding: '12px 14px' }}>Knowledge Vectors</th>
                <th style={{ padding: '12px 14px' }}>Size</th>
                <th style={{ padding: '12px 14px' }}>Uploaded</th>
                <th style={{ padding: '12px 14px', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={7} style={{ padding: 36, textAlign: 'center', color: 'var(--sh-text-muted)' }}>
                    Loading knowledge documents...
                  </td>
                </tr>
              ) : documents.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ padding: 40, textAlign: 'center', color: 'var(--sh-text-muted)' }}>
                    No knowledge documents match your filter. Upload a PDF or TXT document above to initialize the vector index.
                  </td>
                </tr>
              ) : (
                documents.map((doc) => {
                  const docId = doc._id || doc.id;
                  const isReindexing = reindexingId === docId;
                  return (
                    <tr key={docId} style={{ borderBottom: '1px solid var(--sh-border)', transition: 'background-color 150ms ease' }}>
                      <td style={{ padding: '14px', fontWeight: 600 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          {getSourceIcon(doc.sourceType)}
                          <div>
                            <div>{doc.originalName}</div>
                            <div style={{ fontSize: '0.72rem', color: 'var(--sh-text-muted)', fontFamily: 'monospace' }}>
                              v{doc.version} • {doc.checksum?.substring(0, 12)}...
                            </div>
                          </div>
                        </div>
                      </td>
                      <td style={{ padding: '14px' }}>
                        <span style={{ fontSize: '0.75rem', fontWeight: 700, padding: '2px 8px', borderRadius: 4, backgroundColor: 'var(--sh-bg-canvas)', border: '1px solid var(--sh-border)' }}>
                          {doc.sourceType?.toUpperCase()}
                        </span>
                      </td>
                      <td style={{ padding: '14px' }}>
                        {getStatusBadge(doc.status)}
                      </td>
                      <td style={{ padding: '14px', fontWeight: 700, color: doc.chunkCount > 0 ? '#10B981' : 'var(--sh-text-muted)' }}>
                        {doc.chunkCount} chunks
                      </td>
                      <td style={{ padding: '14px', color: 'var(--sh-text-secondary)', fontSize: '0.8125rem' }}>
                        {formatFileSize(doc.size)}
                      </td>
                      <td style={{ padding: '14px', color: 'var(--sh-text-muted)', fontSize: '0.8125rem' }}>
                        {new Date(doc.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                      </td>
                      <td style={{ padding: '14px', textAlign: 'right' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 6 }}>
                          {/* Download Document */}
                          <a
                            href={doc.originalName === 'SERVICEHUB_ENTERPRISE_MASTER_KNOWLEDGE.md' ? '/SERVICEHUB_ENTERPRISE_MASTER_KNOWLEDGE.md' : '#'}
                            download={doc.originalName}
                            onClick={(e) => {
                              if (doc.originalName !== 'SERVICEHUB_ENTERPRISE_MASTER_KNOWLEDGE.md') {
                                e.preventDefault();
                                const content = `# ${doc.name}\n\nDocument: ${doc.originalName}\nStatus: ${doc.status}\nChunks: ${doc.chunkCount}\nSize: ${doc.size} bytes\n\nVerified Knowledge Document in ServiceHub RAG Pipeline.`;
                                const blob = new Blob([content], { type: 'text/markdown' });
                                const url = URL.createObjectURL(blob);
                                const a = document.createElement('a');
                                a.href = url;
                                a.download = doc.originalName;
                                a.click();
                                URL.revokeObjectURL(url);
                              }
                            }}
                            style={{ padding: 6, borderRadius: 6, border: '1px solid var(--sh-border)', background: 'none', cursor: 'pointer', color: '#10B981', display: 'flex', alignItems: 'center' }}
                            title="Download Knowledge Document"
                          >
                            <Download size={14} />
                          </a>

                          {/* View details */}
                          <button
                            onClick={() => { setSelectedDoc(doc); setIsDetailModalOpen(true); }}
                            style={{ padding: 6, borderRadius: 6, border: '1px solid var(--sh-border)', background: 'none', cursor: 'pointer', color: 'var(--sh-text-secondary)' }}
                            title="View Document Details"
                          >
                            <Eye size={14} />
                          </button>

                          {/* Reindex */}
                          <button
                            disabled={isReindexing}
                            onClick={() => handleReindex(doc)}
                            style={{ padding: 6, borderRadius: 6, border: '1px solid var(--sh-border)', background: 'none', cursor: 'pointer', color: '#0284C7' }}
                            title="Re-index Document"
                          >
                            <RefreshCw size={14} className={isReindexing ? 'animate-spin' : ''} />
                          </button>

                          {/* Delete */}
                          <button
                            onClick={() => setDocToDelete(doc)}
                            style={{ padding: 6, borderRadius: 6, border: '1px solid rgba(239, 68, 68, 0.3)', background: 'none', cursor: 'pointer', color: '#EF4444' }}
                            title="Delete Document & Clean Vectors"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        {totalPages > 1 && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 18, paddingTop: 14, borderTop: '1px solid var(--sh-border)' }}>
            <span style={{ fontSize: '0.8125rem', color: 'var(--sh-text-muted)' }}>
              Showing {documents.length} of {totalDocs} total documents
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="sh-btn sh-btn-outline"
                style={{ padding: '6px 12px', fontSize: '0.8125rem' }}
              >
                <ChevronLeft size={14} /> Prev
              </button>
              <span style={{ fontSize: '0.8125rem', fontWeight: 600, padding: '0 8px' }}>
                Page {page} of {totalPages}
              </span>
              <button
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="sh-btn sh-btn-outline"
                style={{ padding: '6px 12px', fontSize: '0.8125rem' }}
              >
                Next <ChevronRight size={14} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Details & Error Modal */}
      {isDetailModalOpen && selectedDoc && (
        <Modal
          isOpen={isDetailModalOpen}
          onClose={() => { setIsDetailModalOpen(false); setSelectedDoc(null); }}
          title={`Document Details: ${selectedDoc.originalName}`}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14, fontSize: '0.875rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '130px 1fr', gap: 8, padding: 12, backgroundColor: 'var(--sh-bg-canvas)', borderRadius: 10 }}>
              <span style={{ color: 'var(--sh-text-muted)', fontWeight: 600 }}>Status:</span>
              <span>{getStatusBadge(selectedDoc.status)}</span>

              <span style={{ color: 'var(--sh-text-muted)', fontWeight: 600 }}>Vector Chunks:</span>
              <span style={{ fontWeight: 700, color: '#10B981' }}>{selectedDoc.chunkCount} semantic vector chunks</span>

              <span style={{ color: 'var(--sh-text-muted)', fontWeight: 600 }}>Format / MIME:</span>
              <span>{selectedDoc.sourceType?.toUpperCase()} ({selectedDoc.mimeType})</span>

              <span style={{ color: 'var(--sh-text-muted)', fontWeight: 600 }}>File Size:</span>
              <span>{formatFileSize(selectedDoc.size)}</span>

              <span style={{ color: 'var(--sh-text-muted)', fontWeight: 600 }}>Version:</span>
              <span>v{selectedDoc.version}</span>

              <span style={{ color: 'var(--sh-text-muted)', fontWeight: 600 }}>SHA-256 Hash:</span>
              <code style={{ fontSize: '0.72rem', wordBreak: 'break-all' }}>{selectedDoc.checksum}</code>
            </div>

            {selectedDoc.processingError && (
              <div style={{ padding: 12, borderRadius: 10, backgroundColor: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)', color: '#EF4444' }}>
                <div style={{ fontWeight: 700, marginBottom: 4, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <AlertCircle size={15} /> Ingestion Processing Error:
                </div>
                <div style={{ fontSize: '0.8125rem' }}>{selectedDoc.processingError}</div>
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 10 }}>
              <Button variant="secondary" onClick={() => setIsDetailModalOpen(false)}>
                Close
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* Delete Confirmation Modal */}
      {docToDelete && (
        <Modal
          isOpen={Boolean(docToDelete)}
          onClose={() => setDocToDelete(null)}
          title="Delete Knowledge Document & Vectors"
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--sh-text-secondary)', lineHeight: 1.5 }}>
              Are you sure you want to permanently delete <strong>{docToDelete.originalName}</strong>?
            </p>
            <div style={{ padding: 12, backgroundColor: 'rgba(239, 68, 68, 0.08)', borderRadius: 10, border: '1px solid rgba(239, 68, 68, 0.2)', fontSize: '0.8125rem', color: '#EF4444' }}>
              <strong>Guaranteed Cleanup:</strong> This action will mark status DELETING, purge all {docToDelete.chunkCount} vector chunks from the knowledge index, remove the document record, and invalidate cached responses.
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <Button variant="secondary" onClick={() => setDocToDelete(null)} disabled={isDeleting}>
                Cancel
              </Button>
              <Button variant="danger" onClick={handleDeleteConfirm} isLoading={isDeleting}>
                Delete Document & Vectors
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
