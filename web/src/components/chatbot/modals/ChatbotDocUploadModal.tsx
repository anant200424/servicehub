import React from 'react';
import { FileText, X, Upload, RefreshCw } from 'lucide-react';

export interface ChatbotDocUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  isAdmin?: boolean;
  isHindi?: boolean;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  selectedUploadFile: File | null;
  setSelectedUploadFile: (file: File | null) => void;
  uploadCategory: string;
  setUploadCategory: (category: string) => void;
  uploadError: string | null;
  uploadSuccessInfo: { chunkCount?: number } | null;
  isUploadingDoc: boolean;
  onSubmit: (e: React.FormEvent) => void;
}

export const ChatbotDocUploadModal: React.FC<ChatbotDocUploadModalProps> = ({
  isOpen,
  onClose,
  isAdmin = true,
  isHindi = false,
  fileInputRef,
  selectedUploadFile,
  setSelectedUploadFile,
  uploadCategory,
  setUploadCategory,
  uploadError,
  uploadSuccessInfo,
  isUploadingDoc,
  onSubmit,
}) => {
  if (!isOpen) return null;

  return (
    <div
      style={{
        position: 'absolute',
        inset: '54px 0 0 0',
        backgroundColor: 'var(--sh-bg-surface, #FFFFFF)',
        zIndex: 25,
        display: 'flex',
        flexDirection: 'column',
        boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
        padding: 16,
        overflowY: 'auto',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <FileText size={18} color="#E91E63" />
          <h4 style={{ margin: 0, fontSize: '0.9375rem', fontWeight: 800 }}>RAG Document Ingestion</h4>
        </div>
        <button onClick={onClose} style={{ border: 'none', background: 'none', cursor: 'pointer', color: '#64748B' }}>
          <X size={18} />
        </button>
      </div>

      <p style={{ fontSize: '0.75rem', color: '#64748B', marginTop: 0, marginBottom: 14 }}>
        Upload company policies, catalogs, or service guides (PDF, TXT, MD, JSON). The assistant parses and indexes them into the knowledge base for grounded AI answers.
      </p>

      {!isAdmin ? (
        <div style={{ padding: 14, borderRadius: 10, backgroundColor: '#FFF5F8', border: '1px solid #FCE4EC', marginBottom: 14 }}>
          <div style={{ fontWeight: 700, fontSize: '0.8125rem', color: '#E91E63', marginBottom: 4 }}>
            Admin Privileges Notice
          </div>
          <p style={{ fontSize: '0.75rem', color: '#880E4F', margin: '0 0 8px 0' }}>
            Document ingestion into the platform knowledge base requires Administrator privileges.
          </p>
          <div style={{ fontSize: '0.6875rem', color: '#64748B', backgroundColor: '#FFFFFF', padding: '6px 8px', borderRadius: 6, border: '1px solid #F8BBD0' }}>
            <strong>Admin Credentials:</strong> admin@servicehub.com / ServiceHub@2026
          </div>
        </div>
      ) : null}

      <form onSubmit={onSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.txt,.md,.json"
          style={{ display: 'none' }}
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) setSelectedUploadFile(f);
          }}
        />

        <div
          onClick={() => fileInputRef.current?.click()}
          style={{
            border: '2px dashed var(--sh-border, #CBD5E1)',
            borderRadius: 12,
            padding: '20px 14px',
            textAlign: 'center',
            cursor: 'pointer',
            backgroundColor: 'var(--sh-bg-canvas, #F8FAFC)',
            transition: 'all 180ms ease',
          }}
        >
          <Upload size={24} color="#64748B" style={{ margin: '0 auto 6px auto' }} />
          <div style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--sh-text-primary, #0F172A)' }}>
            {selectedUploadFile ? selectedUploadFile.name : 'Click to select PDF or Document'}
          </div>
          <div style={{ fontSize: '0.6875rem', color: '#94A3B8', marginTop: 2 }}>
            {selectedUploadFile ? `${(selectedUploadFile.size / 1024).toFixed(1)} KB` : 'Supports PDF, TXT, Markdown, and JSON (max 10MB)'}
          </div>
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, marginBottom: 4 }}>Document Category</label>
          <select
            value={uploadCategory}
            onChange={(e) => setUploadCategory(e.target.value)}
            style={{
              width: '100%',
              padding: '8px 10px',
              borderRadius: 8,
              border: '1px solid var(--sh-border, #CBD5E1)',
              fontSize: '0.8125rem',
              outline: 'none',
              backgroundColor: 'var(--sh-bg-surface, #FFFFFF)',
            }}
          >
            <option value="KNOWLEDGE_BASE">General Knowledge Base</option>
            <option value="SERVICES">Services & Pricing Catalog</option>
            <option value="POLICIES">Cancellation & Protection Policy</option>
            <option value="PARTNERS">Provider & Vendor Manual</option>
          </select>
        </div>

        {uploadError && (
          <div style={{ padding: '8px 10px', borderRadius: 8, backgroundColor: '#FEF2F2', border: '1px solid #FCA5A5', color: '#DC2626', fontSize: '0.75rem' }}>
            {uploadError}
          </div>
        )}

        {uploadSuccessInfo && (
          <div style={{ padding: '8px 10px', borderRadius: 8, backgroundColor: '#F0FDF4', border: '1px solid #86EFAC', color: '#16A34A', fontSize: '0.75rem' }}>
            ✓ Indexed into Knowledge Base with {uploadSuccessInfo.chunkCount || 1} semantic chunks!
          </div>
        )}

        <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
          <button
            type="button"
            onClick={onClose}
            style={{
              flex: 1,
              padding: '9px 14px',
              borderRadius: 8,
              border: '1px solid var(--sh-border, #CBD5E1)',
              backgroundColor: 'transparent',
              fontSize: '0.8125rem',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!selectedUploadFile || isUploadingDoc}
            style={{
              flex: 1,
              padding: '9px 14px',
              borderRadius: 8,
              border: 'none',
              backgroundColor: !selectedUploadFile || isUploadingDoc ? '#94A3B8' : '#E91E63',
              color: '#FFFFFF',
              fontSize: '0.8125rem',
              fontWeight: 700,
              cursor: !selectedUploadFile || isUploadingDoc ? 'default' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
            }}
          >
            {isUploadingDoc ? <RefreshCw size={14} className="animate-spin" /> : null}
            {isUploadingDoc ? 'Indexing...' : 'Index Document'}
          </button>
        </div>
      </form>
    </div>
  );
};
