import React, { useState, useEffect } from 'react';
import { apiRequest } from '../../../../services/apiClient';
import { Button } from '../../../common/Button';
import { useToast } from '../../../common/ToastContext';
import {
  Cpu,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Layers,
  RotateCcw,
} from 'lucide-react';

interface BackgroundJobsSectionProps {
  isDark?: boolean;
  language?: string;
}

export const BackgroundJobsSection: React.FC<BackgroundJobsSectionProps> = ({
  isDark = false,
  language = 'en',
}) => {
  const { showToast } = useToast();
  const [overview, setOverview] = useState<any>(null);
  const [jobs, setJobs] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [retryingJobId, setRetryingJobId] = useState<string | null>(null);

  const fetchJobsData = async () => {
    setIsLoading(true);
    try {
      const [ovRes, listRes] = await Promise.all([
        apiRequest('/admin/jobs/overview'),
        apiRequest('/admin/jobs?limit=5'),
      ]);
      if (ovRes.success && ovRes.data) {
        setOverview(ovRes.data);
      }
      if (listRes.success && Array.isArray(listRes.data)) {
        setJobs(listRes.data);
      }
    } catch {
      // Keep state
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchJobsData();
  }, []);

  const handleRetry = async (jobId: string) => {
    setRetryingJobId(jobId);
    try {
      const res = await apiRequest(`/admin/jobs/${jobId}/retry`, { method: 'POST' });
      if (res.success) {
        showToast('Job re-enqueued for worker execution', 'success');
        fetchJobsData();
      }
    } catch {
      showToast('Error re-enqueuing job', 'error');
    } finally {
      setRetryingJobId(null);
    }
  };

  const st = overview?.stats;
  const w = overview?.worker;

  return (
    <div
      className="sh-admin-card"
      style={{
        backgroundColor: isDark ? '#111827' : '#FFFFFF',
        border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #E2E8F0',
        borderRadius: 14,
        padding: '20px 22px',
        boxShadow: isDark ? '0 4px 14px rgba(0,0,0,0.35)' : '0 1px 3px rgba(15, 23, 42, 0.04)',
        display: 'flex',
        flexDirection: 'column',
        gap: 16,
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: 8,
              backgroundColor: isDark ? 'rgba(99, 102, 241, 0.12)' : '#EEF2FF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Cpu size={16} color="#6366F1" />
          </div>
          <h3 style={{ margin: 0, fontSize: '0.9375rem', fontWeight: 700, color: isDark ? '#F8FAFC' : '#0F172A' }}>
            {language === 'hi' ? 'बैकग्राउंड वर्कर और डीएलक्यू' : 'Background Jobs & DLQ Monitor'}
          </h3>
          <span
            style={{
              fontSize: '0.6875rem',
              fontWeight: 700,
              padding: '2px 8px',
              borderRadius: 9999,
              backgroundColor: w?.status === 'HEALTHY' ? (isDark ? 'rgba(16, 185, 129, 0.15)' : '#ECFDF5') : (isDark ? 'rgba(245, 158, 11, 0.15)' : '#FFFBEB'),
              color: w?.status === 'HEALTHY' ? '#059669' : '#D97706',
              border: w?.status === 'HEALTHY' ? '1px solid #A7F3D0' : '1px solid #FDE68A',
              letterSpacing: '0.02em',
            }}
          >
            Worker: {w?.status || 'HEALTHY'}
          </span>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={fetchJobsData}
          disabled={isLoading}
          style={{ fontSize: '0.75rem', padding: '4px 8px' }}
        >
          <RefreshCw size={12} className={isLoading ? 'sh-spin' : ''} />
        </Button>
      </div>

      {/* Mini Stats Bar */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 8 }}>
        <div style={{ padding: '8px 10px', backgroundColor: isDark ? '#0F172A' : '#F8FAFC', borderRadius: 6 }}>
          <span style={{ fontSize: '0.625rem', color: isDark ? '#94A3B8' : '#64748B', display: 'block' }}>PENDING</span>
          <span style={{ fontSize: '0.9375rem', fontWeight: 800, color: '#3B82F6' }}>{st?.pending ?? 0}</span>
        </div>
        <div style={{ padding: '8px 10px', backgroundColor: isDark ? '#0F172A' : '#F8FAFC', borderRadius: 6 }}>
          <span style={{ fontSize: '0.625rem', color: isDark ? '#94A3B8' : '#64748B', display: 'block' }}>ACTIVE</span>
          <span style={{ fontSize: '0.9375rem', fontWeight: 800, color: '#10B981' }}>{st?.processing ?? 0}</span>
        </div>
        <div style={{ padding: '8px 10px', backgroundColor: isDark ? '#0F172A' : '#F8FAFC', borderRadius: 6 }}>
          <span style={{ fontSize: '0.625rem', color: isDark ? '#94A3B8' : '#64748B', display: 'block' }}>COMPLETED</span>
          <span style={{ fontSize: '0.9375rem', fontWeight: 800, color: '#10B981' }}>{st?.completed ?? 0}</span>
        </div>
        <div style={{ padding: '8px 10px', backgroundColor: isDark ? '#0F172A' : '#F8FAFC', borderRadius: 6 }}>
          <span style={{ fontSize: '0.625rem', color: isDark ? '#94A3B8' : '#64748B', display: 'block' }}>FAILED RETRY</span>
          <span style={{ fontSize: '0.9375rem', fontWeight: 800, color: '#F59E0B' }}>{st?.failed ?? 0}</span>
        </div>
        <div
          style={{
            padding: '8px 10px',
            backgroundColor: isDark ? '#0F172A' : (st?.dlq > 0 ? '#FFF1F2' : '#F8FAFC'),
            border: st?.dlq > 0 ? '1px solid #FECDD3' : 'none',
            borderRadius: 6,
          }}
        >
          <span style={{ fontSize: '0.625rem', color: st?.dlq > 0 ? '#BE123C' : isDark ? '#94A3B8' : '#64748B', display: 'block' }}>
            DLQ (EXHAUSTED)
          </span>
          <span style={{ fontSize: '0.9375rem', fontWeight: 800, color: st?.dlq > 0 ? '#E11D48' : isDark ? '#F8FAFC' : '#0F172A' }}>
            {st?.dlq ?? 0}
          </span>
        </div>
      </div>

      {/* Recent Jobs Stream */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {jobs.length === 0 ? (
          <div style={{ padding: '16px', textAlign: 'center', color: '#94A3B8', fontSize: '0.8125rem' }}>
            Worker queues idle. Zero dead-letter jobs.
          </div>
        ) : (
          jobs.map((j) => {
            const isDlq = j.status === 'DLQ';
            return (
              <div
                key={j._id || j.id}
                style={{
                  padding: '10px 14px',
                  backgroundColor: isDark ? '#0F172A' : '#F8FAFC',
                  border: isDark ? '1px solid #334155' : '1px solid #E2E8F0',
                  borderLeft: isDlq ? '3px solid #E11D48' : (j.status === 'FAILED' ? '3px solid #F59E0B' : '1px solid #E2E8F0'),
                  borderRadius: 8,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontSize: '0.8125rem',
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontWeight: 600, color: isDark ? '#F8FAFC' : '#0F172A' }}>
                      {j.name}
                    </span>
                    <span style={{ fontSize: '0.6875rem', color: '#6366F1', fontWeight: 600 }}>
                      [{j.queue}]
                    </span>
                    <span
                      style={{
                        fontSize: '0.6875rem',
                        fontWeight: 700,
                        padding: '1px 6px',
                        borderRadius: 4,
                        backgroundColor: isDlq ? 'rgba(225, 29, 72, 0.1)' : j.status === 'COMPLETED' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(245, 158, 11, 0.1)',
                        color: isDlq ? '#E11D48' : j.status === 'COMPLETED' ? '#059669' : '#D97706',
                        border: isDlq ? '1px solid rgba(225, 29, 72, 0.25)' : j.status === 'COMPLETED' ? '1px solid #A7F3D0' : '1px solid #FDE68A',
                        textTransform: 'uppercase',
                        letterSpacing: '0.02em',
                      }}
                    >
                      {j.status}
                    </span>
                  </div>
                  {j.lastFailureReason && (
                    <div style={{ color: '#E11D48', fontSize: '0.75rem', marginTop: 3 }}>
                      Reason: {j.lastFailureReason} (Retries: {j.retryCount}/{j.maxRetries})
                    </div>
                  )}
                </div>

                {(j.status === 'FAILED' || j.status === 'DLQ') && (
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={retryingJobId === (j._id || j.id)}
                    onClick={() => handleRetry(j._id || j.id)}
                    style={{ fontSize: '0.6875rem', padding: '2px 8px' }}
                  >
                    <RotateCcw size={10} />
                    {retryingJobId === (j._id || j.id) ? 'Retrying...' : 'Retry Job'}
                  </Button>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default BackgroundJobsSection;
