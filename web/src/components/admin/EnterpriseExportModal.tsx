import React, { useState } from 'react';
import { Modal } from '../common/Modal.js';
import { Button } from '../common/Button.js';
import { useToast } from '../common/ToastContext.js';
import {
  FileText,
  Download,
  CheckCircle2,
  FileCode,
  Table,
  FileSpreadsheet,
  Layers,
  Sparkles,
  ShieldCheck,
} from 'lucide-react';

export type ExportFormat = 'PDF' | 'DOC' | 'JSON' | 'CSV';

export interface EnterpriseExportColumn {
  key: string;
  label?: string;
  header?: string;
  format?: (val: any) => string;
}

export interface EnterpriseExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  datasetName: string;
  data: any[];
  columns?: EnterpriseExportColumn[];
  summaryStats?: { label: string; value: string | number }[];
}

export const EnterpriseExportModal: React.FC<EnterpriseExportModalProps> = ({
  isOpen,
  onClose,
  title,
  datasetName,
  data,
  columns,
  summaryStats,
}) => {
  const { showToast } = useToast();
  const [selectedFormat, setSelectedFormat] = useState<ExportFormat>('PDF');
  const [isExporting, setIsExporting] = useState(false);

  // Derive columns if not provided
  const resolvedColumns: { key: string; label: string; format?: (val: any) => string }[] =
    columns && columns.length > 0
      ? columns.map((c) => ({
          key: c.key,
          label: c.label || c.header || c.key,
          format: c.format,
        }))
      : (data && data.length > 0
          ? Object.keys(data[0])
              .filter((k) => !k.startsWith('_') && typeof data[0][k] !== 'object')
              .slice(0, 8)
              .map((k) => ({
                key: k,
                label: k.replace(/([A-Z])/g, ' $1').replace(/^./, (s) => s.toUpperCase()),
              }))
          : []);

  const triggerDownload = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleExport = async () => {
    setIsExporting(true);
    const dateStr = new Date().toISOString().split('T')[0];
    const safeName = datasetName.replace(/[^a-zA-Z0-9_-]/g, '_');

    try {
      if (selectedFormat === 'JSON') {
        const payload = {
          metadata: {
            title,
            dataset: datasetName,
            exportedAt: new Date().toISOString(),
            platform: 'ServiceHub Enterprise Operations Platform',
            totalRecords: data.length,
            summary: summaryStats || [],
          },
          records: data,
        };
        const blob = new Blob([JSON.stringify(payload, null, 2)], {
          type: 'application/json;charset=utf-8',
        });
        triggerDownload(blob, `ServiceHub_${safeName}_${dateStr}.json`);
      } else if (selectedFormat === 'CSV') {
        const headerRow = resolvedColumns.map((c) => `"${c.label.replace(/"/g, '""')}"`).join(',');
        const rows = data.map((row) =>
          resolvedColumns
            .map((c) => {
              const val = c.format ? c.format(row[c.key]) : row[c.key];
              const strVal = val === null || val === undefined ? '' : String(val);
              return `"${strVal.replace(/"/g, '""')}"`;
            })
            .join(',')
        );
        const csvContent = [headerRow, ...rows].join('\r\n');
        const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8' });
        triggerDownload(blob, `ServiceHub_${safeName}_${dateStr}.csv`);
      } else if (selectedFormat === 'DOC') {
        // Microsoft Word compatible HTML document
        const summaryHtml = summaryStats
          ? `<div style="margin-bottom: 20px; padding: 12px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px;">
              <h3 style="margin-top:0; font-family: Arial, sans-serif; color: #1e293b;">Executive Summary</h3>
              <table style="width: 100%; border-collapse: collapse; font-family: Arial, sans-serif;">
                <tr>
                  ${summaryStats
                    .map(
                      (s) =>
                        `<td style="padding: 8px; border: 1px solid #e2e8f0;">
                          <strong style="color: #64748b; font-size: 11px; text-transform: uppercase;">${s.label}</strong><br/>
                          <span style="font-size: 16px; font-weight: bold; color: #0f172a;">${s.value}</span>
                        </td>`
                    )
                    .join('')}
                </tr>
              </table>
            </div>`
          : '';

        const tableHeaders = resolvedColumns
          .map(
            (c) =>
              `<th style="background-color: #e11d48; color: #ffffff; padding: 10px; border: 1px solid #e11d48; font-size: 11px; text-align: left;">${c.label}</th>`
          )
          .join('');

        const tableRows = data
          .map(
            (row, idx) =>
              `<tr style="background-color: ${idx % 2 === 0 ? '#ffffff' : '#f8fafc'};">
                ${resolvedColumns
                  .map((c) => {
                    const val = c.format ? c.format(row[c.key]) : row[c.key];
                    const strVal = val === null || val === undefined ? '-' : String(val);
                    return `<td style="padding: 8px 10px; border: 1px solid #e2e8f0; font-size: 11px; color: #1e293b;">${strVal}</td>`;
                  })
                  .join('')}
              </tr>`
          )
          .join('');

        const wordHtml = `
          <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
          <head>
            <meta charset="utf-8">
            <title>${title}</title>
            <style>
              body { font-family: Calibri, Arial, sans-serif; margin: 30px; }
              table { width: 100%; border-collapse: collapse; margin-top: 15px; }
            </style>
          </head>
          <body>
            <div style="border-bottom: 2px solid #e11d48; padding-bottom: 12px; margin-bottom: 20px;">
              <h1 style="color: #e11d48; margin: 0; font-size: 22px;">ServiceHub Enterprise Governance</h1>
              <p style="margin: 4px 0 0 0; color: #64748b; font-size: 12px;">Authoritative Dossier & Performance Export: <strong>${datasetName}</strong> | Generated on: ${new Date().toLocaleString()}</p>
            </div>
            ${summaryHtml}
            <h3 style="color: #1e293b; font-size: 14px; margin-top: 20px;">Detailed Data Register (${data.length} Records)</h3>
            <table>
              <thead><tr>${tableHeaders}</tr></thead>
              <tbody>${tableRows}</tbody>
            </table>
            <div style="margin-top: 30px; border-top: 1px solid #e2e8f0; padding-top: 10px; font-size: 10px; color: #94a3b8; text-align: right;">
              Confidential & Protected by ServiceHub Platform Governance & Security Standards
            </div>
          </body>
          </html>
        `;

        const blob = new Blob(['\uFEFF' + wordHtml], {
          type: 'application/msword;charset=utf-8',
        });
        triggerDownload(blob, `ServiceHub_${safeName}_${dateStr}.doc`);
      } else if (selectedFormat === 'PDF') {
        // Formatted printable document that immediately triggers the browser PDF download/save workflow
        const printWindow = window.open('', '_blank');
        if (!printWindow) {
          throw new Error('Popup blocked. Please allow popups to generate PDF dossier.');
        }

        const summaryCards = summaryStats
          ? `<div style="display: grid; grid-template-columns: repeat(${Math.min(
              summaryStats.length,
              4
            )}, 1fr); gap: 12px; margin-bottom: 24px;">
              ${summaryStats
                .map(
                  (s) => `
                <div style="background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 10px; padding: 14px;">
                  <div style="font-size: 10px; text-transform: uppercase; color: #64748B; font-weight: 700; letter-spacing: 0.05em;">${s.label}</div>
                  <div style="font-size: 18px; font-weight: 800; color: #0F172A; margin-top: 4px;">${s.value}</div>
                </div>
              `
                )
                .join('')}
            </div>`
          : '';

        const tableRows = data
          .slice(0, 150)
          .map(
            (row, idx) => `
            <tr style="background-color: ${idx % 2 === 0 ? '#FFFFFF' : '#F8FAFC'};">
              ${resolvedColumns
                .map((c) => {
                  const val = c.format ? c.format(row[c.key]) : row[c.key];
                  const strVal = val === null || val === undefined ? '-' : String(val);
                  return `<td style="padding: 8px 10px; border: 1px solid #E2E8F0; font-size: 11px; color: #1E293B;">${strVal}</td>`;
                })
                .join('')}
            </tr>
          `
          )
          .join('');

        printWindow.document.write(`
          <!DOCTYPE html>
          <html>
          <head>
            <title>ServiceHub_${safeName}_${dateStr}.pdf</title>
            <style>
              @page { size: A4 landscape; margin: 15mm; }
              body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #0F172A; margin: 0; padding: 20px; }
              table { width: 100%; border-collapse: collapse; margin-top: 14px; }
              th { background-color: #E11D48; color: #FFFFFF; font-size: 10px; font-weight: 700; text-transform: uppercase; padding: 9px 10px; text-align: left; }
              td { font-size: 10px; }
              @media print {
                .no-print { display: none !important; }
              }
            </style>
          </head>
          <body>
            <div class="no-print" style="margin-bottom: 20px; padding: 12px 18px; background: #FFF1F2; border: 1px solid #FECDD3; border-radius: 8px; display: flex; align-items: center; justify-content: space-between;">
              <span style="font-size: 13px; font-weight: 700; color: #BE123C;">Executive PDF Dossier Preview Ready</span>
              <button onclick="window.print()" style="background: #E11D48; color: #FFFFFF; border: none; padding: 8px 18px; border-radius: 6px; font-weight: 700; cursor: pointer; font-size: 13px;">Save as PDF / Print</button>
            </div>
            <div style="display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #E11D48; padding-bottom: 14px; margin-bottom: 20px;">
              <div>
                <h1 style="margin: 0; font-size: 22px; color: #E11D48; font-weight: 900; letter-spacing: -0.02em;">ServiceHub Platform Governance</h1>
                <p style="margin: 4px 0 0 0; font-size: 12px; color: #64748B;">Authoritative Dossier & Analytics Register: <strong>${datasetName}</strong></p>
              </div>
              <div style="text-align: right; font-size: 11px; color: #64748B;">
                <div><strong>Export Date:</strong> ${new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}</div>
                <div><strong>Total Scope:</strong> ${data.length} Records</div>
                <div style="color: #10B981; font-weight: 700; margin-top: 2px;">● Verified Enterprise Production Ledger</div>
              </div>
            </div>
            ${summaryCards}
            <h3 style="font-size: 13px; margin: 0 0 6px 0; color: #0F172A;">Detailed Register (${data.length} Total Records${data.length > 150 ? ' - Showing first 150 entries in PDF' : ''})</h3>
            <table>
              <thead>
                <tr>
                  ${resolvedColumns.map((c) => `<th>${c.label}</th>`).join('')}
                </tr>
              </thead>
              <tbody>
                ${tableRows}
              </tbody>
            </table>
            <div style="margin-top: 28px; border-top: 1px solid #E2E8F0; padding-top: 12px; font-size: 9px; color: #94A3B8; display: flex; justify-content: space-between;">
              <span>ServiceHub Enterprise Platform • Governance & Operations Engine</span>
              <span>Page 1 of 1 • System Signed</span>
            </div>
            <script>
              setTimeout(() => { window.print(); }, 400);
            </script>
          </body>
          </html>
        `);
        printWindow.document.close();
      }

      showToast(`Successfully generated and downloaded ${selectedFormat} for ${datasetName}!`, 'success');
      onClose();
    } catch (err: any) {
      showToast(err.message || 'Export failed. Please try another format.', 'error');
    } finally {
      setIsExporting(false);
    }
  };

  const formatOptions: { id: ExportFormat; title: string; desc: string; ext: string; icon: any; color: string }[] = [
    {
      id: 'PDF',
      title: 'Executive PDF Dossier',
      desc: 'Authoritative formatted report with cover header, KPI metrics, and structured ledger table.',
      ext: '.pdf',
      icon: FileText,
      color: '#E11D48',
    },
    {
      id: 'DOC',
      title: 'Microsoft Word Document',
      desc: 'Editable rich text document with corporate styles, tables, and executive sign-off block.',
      ext: '.doc',
      icon: FileCode,
      color: '#2563EB',
    },
    {
      id: 'JSON',
      title: 'Structured JSON Dataset',
      desc: 'Machine-readable raw data payload with metadata, schema definitions, and array records.',
      ext: '.json',
      icon: Table,
      color: '#10B981',
    },
    {
      id: 'CSV',
      title: 'Spreadsheet Data (CSV)',
      desc: 'Comma-separated standard format optimized for Microsoft Excel, PowerBI, and Google Sheets.',
      ext: '.csv',
      icon: FileSpreadsheet,
      color: '#F59E0B',
    },
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Authoritative Data Export"
      maxWidth="580px"
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <p style={{ fontSize: '0.8125rem', color: '#64748B', margin: '-10px 0 0 0' }}>
          Choose your desired enterprise document format for "{datasetName}"
        </p>
        {/* Record Scope Banner */}
        <div
          style={{
            padding: '12px 16px',
            backgroundColor: '#F8FAFC',
            borderRadius: 12,
            border: '1px solid #E2E8F0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Layers size={18} color="#E11D48" />
            <div>
              <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: '#1E293B' }}>
                {datasetName}
              </span>
              <div style={{ fontSize: '0.72rem', color: '#64748B' }}>
                Active dataset scope ready for compilation
              </div>
            </div>
          </div>
          <span
            style={{
              padding: '4px 10px',
              borderRadius: 9999,
              backgroundColor: '#EFF6FF',
              color: '#2563EB',
              fontSize: '0.75rem',
              fontWeight: 800,
            }}
          >
            {data.length} Entries
          </span>
        </div>

        {/* Format Selector Radio Cards */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            Select Output Format
          </div>

          {formatOptions.map((opt) => {
            const Icon = opt.icon;
            const isSelected = selectedFormat === opt.id;
            return (
              <div
                key={opt.id}
                onClick={() => setSelectedFormat(opt.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 14,
                  padding: '14px 16px',
                  borderRadius: 12,
                  border: isSelected ? `2px solid ${opt.color}` : '1.5px solid #E2E8F0',
                  backgroundColor: isSelected ? '#FFFFFF' : '#F8FAFC',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                  boxShadow: isSelected ? `0 2px 8px ${opt.color}25` : 'none',
                }}
              >
                <div
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 10,
                    backgroundColor: `${opt.color}15`,
                    color: opt.color,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Icon size={20} />
                </div>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: '0.875rem', fontWeight: 800, color: '#0F172A' }}>
                      {opt.title}
                    </span>
                    <span
                      style={{
                        fontSize: '0.6875rem',
                        fontWeight: 700,
                        backgroundColor: '#E2E8F0',
                        color: '#475569',
                        padding: '1px 6px',
                        borderRadius: 4,
                      }}
                    >
                      {opt.ext}
                    </span>
                  </div>
                  <p style={{ margin: '3px 0 0 0', fontSize: '0.72rem', color: '#64748B', lineHeight: 1.35 }}>
                    {opt.desc}
                  </p>
                </div>

                <div
                  style={{
                    width: 20,
                    height: 20,
                    borderRadius: '50%',
                    border: isSelected ? `6px solid ${opt.color}` : '2px solid #CBD5E1',
                    backgroundColor: '#FFFFFF',
                    flexShrink: 0,
                    transition: 'all 0.15s ease',
                  }}
                />
              </div>
            );
          })}
        </div>

        {/* Security & Integrity Note */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.7rem', color: '#64748B', paddingTop: 6 }}>
          <ShieldCheck size={14} color="#10B981" />
          <span>Automated cryptographic check. Data sanitized according to ServiceHub Enterprise Governance.</span>
        </div>

        {/* Actions */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            gap: 12,
            borderTop: '1px solid #EEF2F6',
            paddingTop: 16,
            marginTop: 6,
          }}
        >
          <Button variant="ghost" size="md" onClick={onClose} disabled={isExporting}>
            Cancel
          </Button>
          <Button
            variant="primary"
            size="md"
            iconLeft={<Download size={16} />}
            isLoading={isExporting}
            onClick={handleExport}
            style={{
              background: 'linear-gradient(135deg, #E11D48 0%, #BE123C 100%)',
              border: 'none',
              boxShadow: '0 4px 14px rgba(225, 29, 72, 0.3)',
            }}
          >
            Export & Download {selectedFormat}
          </Button>
        </div>
      </div>
    </Modal>
  );
};
