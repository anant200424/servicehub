import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { useThemeLanguage } from '../../context/ThemeLanguageContext.js';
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

  // Timer countdown for UPI QR (e.g. 11:39)
  const [countdown, setCountdown] = useState(699); // seconds

  useEffect(() => {
    if (!isOpen) {
      setStage('CHECKOUT');
      setAnimationStep(1);
      setAnimationProgress(0);
      setReceiptDetails(null);
      return;
    }
    const timer = setInterval(() => {
      setCountdown((prev) => (prev > 0 ? prev - 1 : 699));
    }, 1000);
    return () => clearInterval(timer);
  }, [isOpen]);

  if (!isOpen) return null;

  // Amount Calculations
  const rawBase = Number(booking?.totalAmount || booking?.price || booking?.serviceId?.basePrice || 1499);
  const platformFee = Math.round(rawBase * 0.05);
  const gst = Math.round((rawBase + platformFee) * 0.18);
  const finalAmount = rawBase + platformFee + gst;

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  // Launch the Flying Golden Coin Animation across panels
  const triggerPaymentFlow = (methodName: string) => {
    setStage('ANIMATING_COIN');
    setAnimationStep(1);
    setAnimationProgress(15);

    // Step 1: Coin flies from left to right panel
    setTimeout(() => {
      setAnimationStep(2);
      setAnimationProgress(50);
    }, 900);

    // Step 2: Bank authorization & Escrow deposit verification
    setTimeout(() => {
      setAnimationStep(3);
      setAnimationProgress(85);
    }, 1800);

    // Step 3: Success state & Receipt generation
    setTimeout(() => {
      const generatedPaymentId = `pay_test_${Date.now().toString(36)}_${Math.random().toString(36).substring(2, 6)}`;
      const generatedOrderId = `order_${Date.now().toString(36)}`;
      const generatedRrn = `${Math.floor(100000000000 + Math.random() * 900000000000)}`;
      const generatedOtp = booking?.completionOtp || `${Math.floor(1000 + Math.random() * 9000)}`;
      const generatedReceipt = `RCPT-2026-${Math.floor(10000 + Math.random() * 90000)}`;

      const details: RazorpayReceiptData = {
        receiptNumber: generatedReceipt,
        paymentId: generatedPaymentId,
        orderId: generatedOrderId,
        rrn: generatedRrn,
        amount: finalAmount,
        timestamp: new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }),
        method: methodName,
        completionOtp: generatedOtp,
        serviceName: booking?.serviceName || booking?.serviceId?.name || 'Verified Doorstep Service',
        providerName: booking?.providerName || 'Certified Specialist',
        scheduledDate: booking?.scheduledDate || new Date().toISOString().split('T')[0],
        scheduledTimeSlot: booking?.scheduledTimeSlot || '11:00 - 13:00',
        rawBase,
        platformFee,
        gst,
      };

      setReceiptDetails(details);
      setStage('RECEIPT');

      // Notify parent component of confirmed payment
      const bookingId = booking?.id || booking?._id || 'BK-LIVE';
      onPaymentSuccess(bookingId, methodName, generatedPaymentId, details);
    }, 2800);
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
