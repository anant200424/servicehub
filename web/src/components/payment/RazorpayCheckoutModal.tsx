import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { useThemeLanguage } from '../../context/ThemeLanguageContext.js';
import { apiRequest } from '../../services/apiClient.js';
import {
  RazorpayCheckoutBooking,
  RazorpayCheckoutModalProps,
  PaymentMethodType,
  ModalStage,
  RazorpayReceiptData,
} from './types.js';
import { RazorpayBrandSidebar } from './RazorpayBrandSidebar.js';
import { RazorpayPaymentMethods } from './RazorpayPaymentMethods.js';
import { RazorpayCoinAnimation } from './RazorpayCoinAnimation.js';
import { RazorpayReceiptView } from './RazorpayReceiptView.js';

export type { RazorpayCheckoutBooking, RazorpayCheckoutModalProps };

declare global {
  interface Window {
    Razorpay?: any;
  }
}

let razorpayScriptPromise: Promise<boolean> | null = null;

function loadRazorpayScript(): Promise<boolean> {
  if (typeof window === 'undefined') return Promise.resolve(false);
  if (window.Razorpay) return Promise.resolve(true);
  if (razorpayScriptPromise) return razorpayScriptPromise;

  razorpayScriptPromise = new Promise<boolean>((resolve) => {
    const existing = document.querySelector('script[src="https://checkout.razorpay.com/v1/checkout.js"]') as HTMLScriptElement | null;
    if (existing) {
      if (window.Razorpay) return resolve(true);
      existing.addEventListener('load', () => resolve(Boolean(window.Razorpay)), { once: true });
      existing.addEventListener('error', () => { razorpayScriptPromise = null; resolve(false); }, { once: true });
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(Boolean(window.Razorpay));
    script.onerror = () => { razorpayScriptPromise = null; resolve(false); };
    document.body.appendChild(script);
  });
  return razorpayScriptPromise;
}

export const RazorpayCheckoutModal: React.FC<RazorpayCheckoutModalProps> = ({
  isOpen,
  onClose,
  booking,
  onPaymentSuccess,
  customerPhone = '+91 99394 95269',
  customerName = 'Valued Customer',
}) => {
  const { language } = useThemeLanguage();
  // Modal Stages: 'CHECKOUT' | 'ANIMATING_COIN' | 'RECEIPT'
  const [stage, setStage] = useState<ModalStage>('CHECKOUT');

  // Selected Payment Method
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethodType>('RECOMMENDED');

  // Form Fields
  const [upiId, setUpiId] = useState('');
  const [cardNumber, setCardNumber] = useState('4532 •••• •••• 8921');
  const [cardExpiry, setCardExpiry] = useState('08/29');
  const [cardCvv, setCardCvv] = useState('•••');
  const [cardHolder, setCardHolder] = useState(customerName || 'Anant Kumar');
  const [saveCard, setSaveCard] = useState(true);
  const [selectedBank, setSelectedBank] = useState('HDFC');
  const [selectedWallet, setSelectedWallet] = useState('PAYTM');

  // Animation & Processing State
  const [animationStep, setAnimationStep] = useState(1);
  const [animationProgress, setAnimationProgress] = useState(0);

  // Receipt & Transaction Details
  const [receiptDetails, setReceiptDetails] = useState<RazorpayReceiptData | null>(null);
  // Live Razorpay order + verification state
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [isLaunching, setIsLaunching] = useState(false);

  // Timer countdown for UPI QR (e.g. 11:39)
  const [countdown, setCountdown] = useState(699); // seconds

  useEffect(() => {
    if (!isOpen) {
      setStage('CHECKOUT');
      setAnimationStep(1);
      setAnimationProgress(0);
      setPaymentError(null);
      setIsLaunching(false);
      setReceiptDetails(null);
      return;
    }
    const timer = setInterval(() => {
      setCountdown((prev) => (prev > 0 ? prev - 1 : 699));
    }, 1000);
    return () => clearInterval(timer);
  }, [isOpen]);

  if (!isOpen) return null;

  // Authoritative amount payable (backend booking totalAmount / live Razorpay order)
  const finalAmount = Math.max(1, Number(booking?.totalAmount || booking?.price || booking?.serviceId?.basePrice || 1499));
  // Derive consistent itemized breakdown: total = base + 5% platform fee + 18% GST on (base + fee)
  const rawBase = Math.round(finalAmount / 1.239);
  const platformFee = Math.round(rawBase * 0.05);
  const gst = Math.max(0, finalAmount - rawBase - platformFee);

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  // Launch official Razorpay Checkout using a real backend-created order
  const triggerPaymentFlow = async (methodName: string) => {
    if (isLaunching) return;
    setPaymentError(null);
    const bookingId = booking?.id || booking?._id;
    if (!bookingId) {
      setPaymentError('Booking reference is missing. Please close this window, reopen the booking and try again.');
      return;
    }
    setIsLaunching(true);
    try {
      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded || !window.Razorpay) {
        throw new Error('Unable to load Razorpay Checkout. Check your internet connection and try again.');
      }

      // 1. Backend creates/reuses the real Razorpay order via the Orders API
      const orderRes = await apiRequest<any>('/payments/create-order', {
        method: 'POST',
        body: JSON.stringify({ bookingId }),
      });
      if (!orderRes.success || !orderRes.data?.orderId || !orderRes.data?.keyId) {
        throw new Error(orderRes.error?.message || 'Could not initialize payment order. Please try again.');
      }
      const order = orderRes.data;
      const orderAmountPaise = Number(order.amountInPaise ?? Math.round(Number(order.amount || finalAmount) * 100));

      // 2. Open the official Razorpay Checkout
      await new Promise<void>((resolve, reject) => {
        let settled = false;
        const finish = (fn: () => void) => {
          if (settled) return;
          settled = true;
          fn();
        };

        const rzp = new window.Razorpay({
          key: order.keyId,
          amount: orderAmountPaise,
          currency: order.currency || 'INR',
          order_id: order.orderId,
          name: 'ServiceHub',
          description: `${booking?.serviceName || booking?.serviceId?.name || 'Doorstep Service'} • Booking #${order.bookingNumber || booking?.bookingNumber || ''}`,
          prefill: {
            name: customerName || booking?.customerName || '',
            contact: customerPhone || booking?.customerPhone || '',
          },
          notes: {
            bookingId,
            bookingNumber: order.bookingNumber || booking?.bookingNumber || '',
          },
          theme: { color: '#E11D48' },
          handler: async (response: any) => {
            try {
              // 3. Backend verifies the Razorpay HMAC signature and marks the booking paid
              const verifyRes = await apiRequest<any>('/payments/verify', {
                method: 'POST',
                body: JSON.stringify({
                  bookingId,
                  orderId: order.orderId,
                  paymentId: response.razorpay_payment_id,
                  signature: response.razorpay_signature,
                }),
              });
              if (!verifyRes.success || !verifyRes.data) {
                throw new Error(
                  verifyRes.error?.message ||
                    'Payment verification failed. If money was deducted, Razorpay will auto-refund it.'
                );
              }

              const verified = verifyRes.data;
              const paidAmount = Number(verified.payment?.amount ?? order.amount ?? finalAmount);
              const paidBase = Math.round(paidAmount / 1.239);
              const paidFee = Math.round(paidBase * 0.05);
              const paidGst = Math.max(0, paidAmount - paidBase - paidFee);
              const methodLabel = methodName || 'RAZORPAY';
              const receipt: RazorpayReceiptData = {
                receiptNumber: `RCPT-${new Date().getFullYear()}-${String(Date.now()).slice(-6)}`,
                paymentId: response.razorpay_payment_id,
                orderId: order.orderId,
                rrn: response.razorpay_payment_id,
                amount: paidAmount,
                timestamp: new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }),
                method: methodLabel,
                completionOtp: booking?.completionOtp || '----',
                serviceName: booking?.serviceName || booking?.serviceId?.name || 'Verified Doorstep Service',
                providerName: booking?.providerName || 'Certified Specialist',
                scheduledDate: booking?.scheduledDate || new Date().toISOString().split('T')[0],
                scheduledTimeSlot: booking?.scheduledTimeSlot || '10:00 - 11:00',
                rawBase: paidBase,
                platformFee: paidFee,
                gst: paidGst,
              };

              finish(() => {
                setReceiptDetails(receipt);
                setStage('ANIMATING_COIN');
                setAnimationStep(3);
                setAnimationProgress(100);
                window.setTimeout(() => {
                  setStage('RECEIPT');
                  setIsLaunching(false);
                  onPaymentSuccess(bookingId, methodLabel, response.razorpay_payment_id, receipt);
                }, 1800);
                resolve();
              });
            } catch (err: any) {
              finish(() => reject(err instanceof Error ? err : new Error(String(err))));
            }
          },
          modal: {
            escape: true,
            backdropclose: false,
            confirm_close: true,
            ondismiss: () =>
              finish(() => reject(new Error('Payment cancelled. You can retry whenever you are ready.'))),
          },
        });

        rzp.on('payment.failed', (resp: any) => {
          const desc =
            resp?.error?.description || resp?.error?.reason || 'Payment failed at Razorpay. Please try another method.';
          finish(() => reject(new Error(desc)));
        });

        rzp.open();
      });
    } catch (err: any) {
      setIsLaunching(false);
      const message = err?.message || 'Payment could not be completed. Please try again.';
      if (/cancelled/i.test(message)) {
        setPaymentError('Payment cancelled. No amount was charged - you can retry when ready.');
      } else {
        setPaymentError(message);
        console.error('[RazorpayCheckout] Payment error:', message);
      }
    }
  };

  // Download printable Receipt
  const handleDownloadReceipt = () => {
    if (!receiptDetails) return;
    const content = `
================================================================================
                       SERVICEHUB OFFICIAL PAYMENT RECEIPT
                   Secured by Razorpay Escrow Guarantee
================================================================================

RECEIPT NUMBER   : ${receiptDetails.receiptNumber}
PAYMENT ID       : ${receiptDetails.paymentId}
ORDER ID         : ${receiptDetails.orderId}
BANK RRN REF     : ${receiptDetails.rrn}
DATE & TIME      : ${receiptDetails.timestamp}
PAYMENT STATUS   : PAID & HELD IN ESCROW (100% PROTECTED)
PAYMENT METHOD   : ${receiptDetails.method}

--------------------------------------------------------------------------------
CUSTOMER & SERVICE DETAILS
--------------------------------------------------------------------------------
Customer Name    : ${customerName}
Customer Contact : ${customerPhone}
Service Reserved : ${receiptDetails.serviceName}
Assigned Partner : ${receiptDetails.providerName}
Appointment Date : ${receiptDetails.scheduledDate} (${receiptDetails.scheduledTimeSlot})

DOORSTEP COMPLETION OTP : [ ${receiptDetails.completionOtp} ]
*** IMPORTANT: Provide this 4-digit OTP to your specialist ONLY after
    the service is 100% completed to your full satisfaction. ***

--------------------------------------------------------------------------------
ITEMIZED FINANCIAL LEDGER
--------------------------------------------------------------------------------
Base Service Price                  : ₹${rawBase.toLocaleString('en-IN')}.00
Platform Convenience Fee (5%)       : ₹${platformFee.toLocaleString('en-IN')}.00
Statutory GST (18%)                 : ₹${gst.toLocaleString('en-IN')}.00
--------------------------------------------------------------------------------
TOTAL AMOUNT PAID                   : ₹${receiptDetails.amount.toLocaleString('en-IN')}.00
--------------------------------------------------------------------------------

ESCROW PROTECTION NOTE:
Your funds are protected under the ServiceHub ₹10,000 In-Home Protection Guarantee.
Specialist disbursement occurs only upon successful OTP authorization.

Customer Helpline: 1800-SERVICE-HUB (1800-737-8423) | support@servicehub.com
================================================================================
`;
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ServiceHub_Razorpay_Receipt_${receiptDetails.receiptNumber}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(11, 15, 25, 0.78)',
        backdropFilter: 'blur(8px)',
        zIndex: 99999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        animation: 'shFadeIn 0.25s ease-out',
      }}
    >
      {/* Razorpay Master Window Container */}
      <div
        style={{
          width: '100%',
          maxWidth: stage === 'RECEIPT' ? 620 : 840,
          minHeight: 520,
          backgroundColor: '#FFFFFF',
          borderRadius: 20,
          boxShadow: '0 25px 60px -15px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(255, 255, 255, 0.1)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: stage === 'RECEIPT' ? 'column' : 'row',
          position: 'relative',
          transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        {/* STAGE 1 & 2: TWO-COLUMN CHECKOUT WITH FLYING COIN */}
        {stage !== 'RECEIPT' && (
          <>
            {/* LEFT BLUE BRAND PANEL */}
            <RazorpayBrandSidebar
              language={language}
              finalAmount={finalAmount}
              customerPhone={customerPhone}
              booking={booking}
            />

            {/* RIGHT WHITE CONTENT PANEL */}
            <div
              style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                backgroundColor: '#FFFFFF',
                position: 'relative',
              }}
            >
              {/* Header Bar */}
              <div
                style={{
                  padding: '16px 20px',
                  borderBottom: '1px solid #E2E8F0',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  backgroundColor: '#FFFFFF',
                }}
              >
                <div>
                  <span style={{ fontSize: '0.6875rem', textTransform: 'uppercase', letterSpacing: '0.04em', color: '#64748B', fontWeight: 700 }}>
                    {language === 'hi' ? 'भुगतान विधि चुनें' : 'SELECT PAYMENT OPTION'}
                  </span>
                  <div style={{ fontSize: '0.875rem', fontWeight: 700, color: '#0F172A' }}>
                    {language === 'hi' ? 'त्वरित व सुरक्षित चेकआउट' : 'Instant & Secure Checkout'}
                  </div>
                </div>

                <button
                  onClick={onClose}
                  style={{
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    color: '#64748B',
                    padding: 6,
                    borderRadius: 8,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                  title="Close Razorpay Window"
                >
                  <X size={18} />
                </button>
              </div>

              {paymentError && (
                <div
                  role="alert"
                  style={{
                    margin: '12px 20px 0',
                    padding: '10px 14px',
                    borderRadius: 10,
                    background: '#FEF2F2',
                    border: '1px solid #FECACA',
                    color: '#B91C1C',
                    fontSize: '0.78rem',
                    fontWeight: 600,
                    lineHeight: 1.4,
                  }}
                >
                  {paymentError}
                </div>
              )}


              {/* Normal Checkout Content vs Coin Running Animation */}
              {stage === 'CHECKOUT' ? (
                <RazorpayPaymentMethods
                  language={language}
                  selectedMethod={selectedMethod}
                  setSelectedMethod={setSelectedMethod}
                  upiId={upiId}
                  setUpiId={setUpiId}
                  cardNumber={cardNumber}
                  setCardNumber={setCardNumber}
                  cardExpiry={cardExpiry}
                  setCardExpiry={setCardExpiry}
                  cardCvv={cardCvv}
                  setCardCvv={setCardCvv}
                  cardHolder={cardHolder}
                  setCardHolder={setCardHolder}
                  saveCard={saveCard}
                  setSaveCard={setSaveCard}
                  selectedBank={selectedBank}
                  setSelectedBank={setSelectedBank}
                  selectedWallet={selectedWallet}
                  setSelectedWallet={setSelectedWallet}
                  countdown={countdown}
                  formatTimer={formatTimer}
                  finalAmount={finalAmount}
                  triggerPaymentFlow={triggerPaymentFlow}
                />
              ) : (
                <RazorpayCoinAnimation
                  language={language}
                  animationStep={animationStep}
                  animationProgress={animationProgress}
                />
              )}
            </div>
          </>
        )}

        {/* STAGE 3: OFFICIAL EXECUTIVE PAYMENT RECEIPT */}
        {stage === 'RECEIPT' && receiptDetails && (
          <RazorpayReceiptView
            receiptDetails={receiptDetails}
            language={language}
            onDownloadReceipt={handleDownloadReceipt}
            onClose={onClose}
          />
        )}
      </div>

      {/* Global CSS for Coin Roll Animation & Fade */}
      <style>{`
        @keyframes shFadeIn {
          from { opacity: 0; transform: scale(0.98); }
          to { opacity: 1; transform: scale(1); }
        }
        @keyframes pulseGlow {
          0%, 100% { transform: scale(1); opacity: 0.4; }
          50% { transform: scale(1.25); opacity: 0.8; }
        }
        @keyframes coinRollAcross {
          0% {
            transform: translateX(-40px) rotateY(0deg) scale(0.85);
            box-shadow: -10px 10px 20px rgba(245, 158, 11, 0.4);
          }
          50% {
            transform: translateX(0px) rotateY(180deg) scale(1.1);
            box-shadow: 0 15px 30px rgba(245, 158, 11, 0.6);
          }
          100% {
            transform: translateX(40px) rotateY(360deg) scale(0.85);
            box-shadow: 10px 10px 20px rgba(245, 158, 11, 0.4);
          }
        }
      `}</style>
    </div>
  );
};
