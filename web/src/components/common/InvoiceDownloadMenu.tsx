import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Download, FileText, FileSpreadsheet, Code2, Printer, Check, Copy, ChevronDown } from 'lucide-react';
import { useToast } from './ToastContext.js';

export interface InvoiceData {
  invoiceId: string;
  orderId?: string;
  transactionId?: string;
  date: string;
  customerName?: string;
  customerPhone?: string;
  customerEmail?: string;
  serviceName: string;
  providerName?: string;
  amount: number;
  paymentMethod?: string;
  status?: string;
  address?: string;
}

interface InvoiceDownloadMenuProps {
  invoiceData?: InvoiceData;
  booking?: any;
  buttonLabel?: string;
  variant?: 'button' | 'icon' | 'badge' | 'transaction-id';
  align?: 'left' | 'right';
  compact?: boolean;
  isDark?: boolean;
}

export const formatEnterpriseTxId = (rawId?: string): string => {
  if (!rawId) return 'TXN-2026-001';
  // If it's a seed or raw string like tx_order_seed_003_pay_seed_capture_003
  const match = rawId.match(/seed_(\d+)/i) || rawId.match(/_0*(\d+)/);
  if (match) {
    return `TXN-2026-${match[1].padStart(3, '0')}`;
  }
  if (/^[0-9a-fA-F]{24}$/.test(rawId)) {
    return `TXN-${rawId.slice(-6).toUpperCase()}`;
  }
  if (rawId.startsWith('pay_')) {
    return `TXN-${rawId.slice(4, 12).toUpperCase()}`;
  }
  if (rawId.length > 16) {
    return `TXN-${rawId.replace(/[^a-zA-Z0-9]/g, '').slice(-8).toUpperCase()}`;
  }
  return rawId.toUpperCase();
};

export const InvoiceDownloadMenu: React.FC<InvoiceDownloadMenuProps> = ({
  invoiceData: passedInvoiceData,
  booking,
  buttonLabel = 'Invoice',
  variant = 'button',
  align = 'right',
  compact = false,
  isDark = false,
}) => {
  const invoiceData: InvoiceData = passedInvoiceData || {
    invoiceId: `INV-${String(booking?._id || booking?.id || 'TXN-9988').slice(-8).toUpperCase()}`,
    orderId: booking?.bookingNumber || booking?._id || booking?.id || 'ORD-UNKNOWN',
    transactionId: booking?.transactionId || booking?.gatewayPaymentId || booking?._id || booking?.id || 'TXN-UNKNOWN',
    date: booking?.createdAt ? new Date(booking.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Today',
    customerName: booking?.customerId ? `${booking.customerId.firstName || ''} ${booking.customerId.lastName || ''}`.trim() : (booking?.customerName || 'Valued Client'),
    customerEmail: booking?.customerId?.email || '',
    customerPhone: booking?.customerId?.phone || '',
    serviceName: booking?.serviceId?.title || booking?.serviceId?.name || booking?.serviceName || 'Home Doorstep Service',
    providerName: booking?.providerId?.businessName || booking?.providerName || 'Certified Specialist',
    amount: booking?.totalAmount || booking?.totalPrice || booking?.amount || 0,
    paymentMethod: booking?.paymentMethod || 'ONLINE (PREPAID)',
    status: booking?.status || 'PAID',
    address: booking?.address?.street || booking?.location?.address || 'Service Location On File',
  };

  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const triggerRef = useRef<HTMLElement | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const { showToast } = useToast();

  const [menuCoords, setMenuCoords] = useState<{ top: number; left?: number; right?: number; openUpwards: boolean }>({
    top: 0,
    openUpwards: false,
  });

  const updateMenuPosition = () => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const dropdownHeight = 220;
    const spaceBelow = window.innerHeight - rect.bottom;
    const openUpwards = spaceBelow < dropdownHeight && rect.top > dropdownHeight;

    const top = openUpwards
      ? Math.max(8, rect.top - dropdownHeight - 4)
      : Math.min(window.innerHeight - dropdownHeight - 8, rect.bottom + 4);

    if (align === 'right') {
      const right = Math.max(8, window.innerWidth - rect.right);
      setMenuCoords({ top, right, openUpwards });
    } else {
      const left = Math.max(8, rect.left);
      setMenuCoords({ top, left, openUpwards });
    }
  };

  const toggleMenu = (e: React.MouseEvent) => {
    e.stopPropagation();
    updateMenuPosition();
    setIsOpen((prev) => !prev);
  };

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        menuRef.current &&
        !menuRef.current.contains(target) &&
        triggerRef.current &&
        !triggerRef.current.contains(target)
      ) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      updateMenuPosition();
      document.addEventListener('mousedown', handleClickOutside);
      window.addEventListener('scroll', updateMenuPosition, true);
      window.addEventListener('resize', updateMenuPosition);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('scroll', updateMenuPosition, true);
      window.removeEventListener('resize', updateMenuPosition);
    };
  }, [isOpen, align]);

  const handleCopyId = (e: React.MouseEvent) => {
    e.stopPropagation();
    const idToCopy = invoiceData.transactionId || invoiceData.invoiceId || invoiceData.orderId || '';
    if (navigator.clipboard && idToCopy) {
      navigator.clipboard.writeText(idToCopy);
      setCopied(true);
      showToast(`Copied ID: ${idToCopy.slice(0, 14)}...`, 'info');
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const generatePrintableHtml = () => {
    const gstRate = 0.18;
    const baseAmount = Math.round(invoiceData.amount / (1 + gstRate));
    const gstAmount = invoiceData.amount - baseAmount;
    const cgst = (gstAmount / 2).toFixed(2);
    const sgst = (gstAmount / 2).toFixed(2);

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Tax Invoice - ${invoiceData.invoiceId}</title>
        <meta charset="utf-8" />
        <style>
          * { box-sizing: border-box; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; }
          body { padding: 40px; color: #0F172A; max-width: 800px; margin: 0 auto; background: #FFF; }
          .header { display: flex; justify-content: space-between; border-bottom: 2px solid #E11D48; padding-bottom: 20px; margin-bottom: 30px; }
          .brand { font-size: 24px; font-weight: 900; color: #E11D48; letter-spacing: -0.5px; }
          .tagline { font-size: 11px; color: #64748B; margin-top: 4px; }
          .badge { display: inline-block; background: #DCFCE7; color: #15803D; font-size: 11px; font-weight: 800; padding: 4px 10px; border-radius: 999px; text-transform: uppercase; }
          .meta-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin-bottom: 30px; }
          .meta-col h4 { font-size: 11px; text-transform: uppercase; color: #94A3B8; margin: 0 0 6px 0; letter-spacing: 0.05em; }
          .meta-col p { margin: 2px 0; font-size: 13px; color: #1E293B; font-weight: 500; }
          .meta-col strong { color: #0F172A; font-weight: 700; }
          table { width: 100%; border-collapse: collapse; margin-bottom: 30px; }
          th { background: #F8FAFC; padding: 12px 14px; text-align: left; font-size: 12px; font-weight: 700; color: #475569; border-bottom: 1px solid #E2E8F0; }
          td { padding: 14px; font-size: 13px; border-bottom: 1px solid #F1F5F9; color: #1E293B; }
          .totals { margin-left: auto; width: 320px; margin-bottom: 40px; }
          .totals-row { display: flex; justify-content: space-between; padding: 6px 0; font-size: 13px; color: #64748B; }
          .totals-row.grand { border-top: 2px solid #0F172A; margin-top: 8px; padding-top: 12px; font-size: 16px; font-weight: 900; color: #0F172A; }
          .footer { border-top: 1px solid #E2E8F0; padding-top: 20px; font-size: 11px; color: #94A3B8; text-align: center; line-height: 1.6; }
          @media print { body { padding: 0; } }
        </style>
      </head>
      <body>
        <div class="header">
          <div>
            <div class="brand">ServiceHub™ Enterprise</div>
            <div class="tagline">Official Doorstep Services Tax Invoice • GSTIN: 07AAACG1829K1ZT</div>
          </div>
          <div style="text-align: right;">
            <span class="badge">${invoiceData.status || 'PAID'}</span>
            <div style="font-size: 12px; font-weight: 700; color: #1E293B; margin-top: 8px;">Invoice #${invoiceData.invoiceId}</div>
            <div style="font-size: 11px; color: #64748B;">Date: ${invoiceData.date}</div>
          </div>
        </div>

        <div class="meta-grid">
          <div class="meta-col">
            <h4>Billed To (Client):</h4>
            <p><strong>${invoiceData.customerName || 'Alex Johnson'}</strong></p>
            <p>${invoiceData.customerEmail || 'alex@servicehub.com'}</p>
            <p>${invoiceData.customerPhone || '+91 98765 43210'}</p>
            <p>${invoiceData.address || 'Flat 402, Rosewood Apartments, 100ft Road'}</p>
          </div>
          <div class="meta-col">
            <h4>Fulfillment & Specialist:</h4>
            <p><strong>${invoiceData.providerName || 'Certified ServiceHub Specialist'}</strong></p>
            <p>Gateway: <strong>${invoiceData.paymentMethod || 'Razorpay / UPI'}</strong></p>
            <p>Txn Ref: <code style="font-family: monospace; font-size: 11px; background: #F1F5F9; padding: 2px 6px; border-radius: 4px;">${invoiceData.transactionId || invoiceData.invoiceId}</code></p>
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th>Description / Service</th>
              <th style="text-align: center;">Qty</th>
              <th style="text-align: right;">Base Price</th>
              <th style="text-align: right;">Total</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <strong>${invoiceData.serviceName}</strong>
                <div style="font-size: 11px; color: #64748B;">Includes certified technician, doorstep dispatch & warranty guarantee</div>
              </td>
              <td style="text-align: center;">1</td>
              <td style="text-align: right;">₹${baseAmount}</td>
              <td style="text-align: right;">₹${baseAmount}</td>
            </tr>
          </tbody>
        </table>

        <div class="totals">
          <div class="totals-row"><span>Subtotal (Excl. Tax)</span><span>₹${baseAmount}</span></div>
          <div class="totals-row"><span>CGST (9%)</span><span>₹${cgst}</span></div>
          <div class="totals-row"><span>SGST (9%)</span><span>₹${sgst}</span></div>
          <div class="totals-row grand"><span>Total Paid</span><span>₹${invoiceData.amount}</span></div>
        </div>

        <div class="footer">
          This is a computer-generated tax invoice verified by ServiceHub India Automated Settlement Engine.<br/>
          For queries or warranty claims, contact concierge@servicehub.in or call +91-1800-419-7000.
        </div>
      </body>
      </html>
    `;
  };

  const handleDownloadPdf = () => {
    const printWin = window.open('', '_blank');
    if (!printWin) {
      showToast('Popup blocker prevented opening print window. Please allow popups.', 'error');
      return;
    }
    printWin.document.open();
    printWin.document.write(generatePrintableHtml());
    printWin.document.close();
    printWin.focus();
    setTimeout(() => {
      printWin.print();
    }, 400);
    setIsOpen(false);
    showToast('Invoice generated for print / PDF download!', 'success');
  };

  const handleDownloadCsv = () => {
    const headers = ['InvoiceID', 'TransactionID', 'Date', 'Customer', 'Service', 'Provider', 'AmountINR', 'Gateway', 'Status'];
    const row = [
      `"${invoiceData.invoiceId}"`,
      `"${invoiceData.transactionId || ''}"`,
      `"${invoiceData.date}"`,
      `"${invoiceData.customerName || 'Alex Johnson'}"`,
      `"${invoiceData.serviceName}"`,
      `"${invoiceData.providerName || 'Service Specialist'}"`,
      invoiceData.amount,
      `"${invoiceData.paymentMethod || 'Razorpay'}"`,
      `"${invoiceData.status || 'PAID'}"`,
    ];
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), row.join(',')].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Invoice-${invoiceData.invoiceId}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setIsOpen(false);
    showToast('CSV Ledger file downloaded!', 'success');
  };

  const handleDownloadJson = () => {
    const jsonData = {
      compliance: 'ISO-27001 / GST-IN-2026',
      servicehubAuditId: invoiceData.invoiceId,
      transactionId: invoiceData.transactionId || null,
      timestamp: new Date().toISOString(),
      billedDate: invoiceData.date,
      customer: {
        name: invoiceData.customerName || 'Alex Johnson',
        email: invoiceData.customerEmail || 'alex@servicehub.com',
      },
      item: {
        service: invoiceData.serviceName,
        specialist: invoiceData.providerName || 'Service Specialist',
        amount: invoiceData.amount,
        currency: 'INR',
      },
      settlement: {
        method: invoiceData.paymentMethod || 'Razorpay / Card / UPI',
        status: invoiceData.status || 'PAID',
        verified: true,
      },
    };

    const blob = new Blob([JSON.stringify(jsonData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Invoice-${invoiceData.invoiceId}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setIsOpen(false);
    showToast('JSON Audit file downloaded!', 'success');
  };

  const handlePrintSlip = () => {
    handleDownloadPdf();
  };

  // Transaction ID click/hover mode
  // Transaction ID click mode
  if (variant === 'transaction-id') {
    const rawId = invoiceData.transactionId || invoiceData.invoiceId || 'TXN-001';
    const cleanDisplayId = formatEnterpriseTxId(rawId);
    return (
      <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center' }}>
        <button
          ref={triggerRef as any}
          type="button"
          className="sh-txn-format-btn"
          style={{
            fontSize: '0.76rem',
            fontWeight: 700,
            color: isDark ? '#E2E8F0' : '#1E293B',
            fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
            cursor: 'pointer',
            padding: '3px 8px',
            borderRadius: 7,
            backgroundColor: isDark ? 'rgba(255, 255, 255, 0.06)' : '#F1F5F9',
            border: isDark ? '1px solid rgba(255, 255, 255, 0.12)' : '1px solid #E2E8F0',
            transition: 'all 0.15s ease',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            letterSpacing: '0.02em',
            whiteSpace: 'nowrap',
            flexShrink: 0,
          }}
          onClick={toggleMenu}
          title="Click to open receipt formats or copy ID"
        >
          <span>{cleanDisplayId}</span>
          <span
            onClick={handleCopyId}
            title="Click to copy ID"
            style={{ display: 'inline-flex', alignItems: 'center', padding: '1px 2px', borderRadius: 4, cursor: 'pointer' }}
          >
            {copied ? <Check size={12} color="#10B981" /> : <Copy size={11} style={{ opacity: 0.65 }} />}
          </span>
          <ChevronDown size={11} style={{ opacity: 0.6 }} />
        </button>

        {isOpen && typeof document !== 'undefined' && createPortal(
          <div
            ref={menuRef}
            style={{
              position: 'fixed',
              top: menuCoords.top,
              ...(menuCoords.right !== undefined ? { right: menuCoords.right } : { left: menuCoords.left }),
              zIndex: 99999,
              paddingTop: menuCoords.openUpwards ? 0 : 4,
              paddingBottom: menuCoords.openUpwards ? 4 : 0,
            }}
          >
            <div
              style={{
                minWidth: 200,
                backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
                border: isDark ? '1px solid #1E293B' : '1px solid #E2E8F0',
                borderRadius: 12,
                padding: '6px',
                boxShadow: isDark
                  ? '0 10px 25px -5px rgba(0, 0, 0, 0.7), 0 8px 16px -4px rgba(0,0,0,0.5)'
                  : '0 10px 25px -5px rgba(15, 23, 42, 0.16), 0 8px 16px -4px rgba(15, 23, 42, 0.08)',
              }}
            >
              <div
                style={{
                  fontSize: '0.6875rem',
                  fontWeight: 700,
                  color: isDark ? '#94A3B8' : '#64748B',
                  padding: '4px 8px 6px 8px',
                  borderBottom: isDark ? '1px solid #1E293B' : '1px solid #F1F5F9',
                  display: 'flex',
                  justifyContent: 'space-between',
                }}
              >
                <span>RECEIPT FORMATS</span>
                <span style={{ color: '#E11D48', cursor: 'pointer' }} onClick={handleCopyId}>
                  {copied ? '✓ Copied' : 'Copy ID'}
                </span>
              </div>

              <button
                type="button"
                onClick={handleDownloadPdf}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '8px 10px',
                  borderRadius: 8,
                  border: 'none',
                  background: 'transparent',
                  color: isDark ? '#F8FAFC' : '#1E293B',
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = isDark ? '#1E293B' : '#F8FAFC')}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
              >
                <FileText size={14} color="#E11D48" />
                <span>Tax Invoice (PDF)</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadCsv}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '8px 10px',
                  borderRadius: 8,
                  border: 'none',
                  background: 'transparent',
                  color: isDark ? '#F8FAFC' : '#1E293B',
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = isDark ? '#1E293B' : '#F8FAFC')}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
              >
                <FileSpreadsheet size={14} color="#10B981" />
                <span>Excel / CSV Record</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadJson}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '8px 10px',
                  borderRadius: 8,
                  border: 'none',
                  background: 'transparent',
                  color: isDark ? '#F8FAFC' : '#1E293B',
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = isDark ? '#1E293B' : '#F8FAFC')}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
              >
                <Code2 size={14} color="#0284C7" />
                <span>Audit Payload (JSON)</span>
              </button>
            </div>
          </div>,
          document.body
        )}
      </div>
    );
  }

  // Standard Button / Dropdown mode
  return (
    <div style={{ position: 'relative', display: 'inline-block' }}>
      <button
        ref={triggerRef as any}
        type="button"
        onClick={toggleMenu}
        style={{
          padding: compact ? '5px 9px' : '8px 14px',
          borderRadius: compact ? 7 : 10,
          border: isDark ? '1px solid #334155' : '1px solid #CBD5E1',
          backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
          color: isDark ? '#F8FAFC' : '#334155',
          fontWeight: 600,
          fontSize: compact ? '0.75rem' : '0.8125rem',
          cursor: 'pointer',
          display: 'inline-flex',
          alignItems: 'center',
          gap: compact ? 4 : 6,
          transition: 'all 0.15s ease',
          whiteSpace: 'nowrap',
          height: compact ? 28 : undefined,
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.borderColor = '#E11D48';
          e.currentTarget.style.color = '#E11D48';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.borderColor = isDark ? '#334155' : '#CBD5E1';
          e.currentTarget.style.color = isDark ? '#F8FAFC' : '#334155';
        }}
        title="Download Invoice with format options"
      >
        <Download size={14} />
        <span>{buttonLabel}</span>
        <ChevronDown size={12} style={{ opacity: 0.7 }} />
      </button>

      {isOpen && typeof document !== 'undefined' && createPortal(
        <div
          ref={menuRef}
          style={{
            position: 'fixed',
            top: menuCoords.top,
            ...(menuCoords.right !== undefined ? { right: menuCoords.right } : { left: menuCoords.left }),
            zIndex: 99999,
            paddingTop: menuCoords.openUpwards ? 0 : 4,
            paddingBottom: menuCoords.openUpwards ? 4 : 0,
          }}
        >
          <div
            style={{
              minWidth: 210,
              backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
              border: isDark ? '1px solid #1E293B' : '1px solid #E2E8F0',
              borderRadius: 12,
              padding: '6px',
              boxShadow: isDark
                ? '0 10px 25px -5px rgba(0, 0, 0, 0.7)'
                : '0 10px 25px -5px rgba(15, 23, 42, 0.12)',
            }}
          >
          <div
            style={{
              fontSize: '0.6875rem',
              fontWeight: 700,
              color: isDark ? '#94A3B8' : '#64748B',
              padding: '6px 10px 4px 10px',
              textTransform: 'uppercase',
              letterSpacing: '0.04em',
            }}
          >
            Select Format
          </div>

          <button
            type="button"
            onClick={handleDownloadPdf}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '8px 10px',
              borderRadius: 8,
              border: 'none',
              background: 'transparent',
              color: isDark ? '#F8FAFC' : '#1E293B',
              fontSize: '0.8125rem',
              fontWeight: 600,
              cursor: 'pointer',
              textAlign: 'left',
              transition: 'background-color 0.15s ease',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = isDark ? '#1E293B' : '#F8FAFC')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <FileText size={15} color="#E11D48" />
              <span>Tax Invoice</span>
            </div>
            <span style={{ fontSize: '0.6875rem', fontWeight: 700, color: '#E11D48', padding: '1px 5px', borderRadius: 4, background: 'rgba(225,29,72,0.1)' }}>
              PDF
            </span>
          </button>

          <button
            type="button"
            onClick={handleDownloadCsv}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '8px 10px',
              borderRadius: 8,
              border: 'none',
              background: 'transparent',
              color: isDark ? '#F8FAFC' : '#1E293B',
              fontSize: '0.8125rem',
              fontWeight: 600,
              cursor: 'pointer',
              textAlign: 'left',
              transition: 'background-color 0.15s ease',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = isDark ? '#1E293B' : '#F8FAFC')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <FileSpreadsheet size={15} color="#10B981" />
              <span>Spreadsheet</span>
            </div>
            <span style={{ fontSize: '0.6875rem', fontWeight: 700, color: '#10B981', padding: '1px 5px', borderRadius: 4, background: 'rgba(16,185,129,0.1)' }}>
              CSV
            </span>
          </button>

          <button
            type="button"
            onClick={handleDownloadJson}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '8px 10px',
              borderRadius: 8,
              border: 'none',
              background: 'transparent',
              color: isDark ? '#F8FAFC' : '#1E293B',
              fontSize: '0.8125rem',
              fontWeight: 600,
              cursor: 'pointer',
              textAlign: 'left',
              transition: 'background-color 0.15s ease',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = isDark ? '#1E293B' : '#F8FAFC')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Code2 size={15} color="#0284C7" />
              <span>Audit Ledger</span>
            </div>
            <span style={{ fontSize: '0.6875rem', fontWeight: 700, color: '#0284C7', padding: '1px 5px', borderRadius: 4, background: 'rgba(2,132,199,0.1)' }}>
              JSON
            </span>
          </button>

          <div style={{ height: 1, backgroundColor: isDark ? '#1E293B' : '#F1F5F9', margin: '4px 0' }} />

          <button
            type="button"
            onClick={handlePrintSlip}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '8px 10px',
              borderRadius: 8,
              border: 'none',
              background: 'transparent',
              color: isDark ? '#94A3B8' : '#64748B',
              fontSize: '0.78rem',
              fontWeight: 600,
              cursor: 'pointer',
              textAlign: 'left',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = isDark ? '#1E293B' : '#F8FAFC')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
          >
            <Printer size={14} />
            <span>Thermal / Quick Print</span>
          </button>
        </div>
      </div>,
      document.body
    )}
  </div>
);
};
