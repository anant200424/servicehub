import React from 'react';
import { RazorpayCheckoutModal } from './RazorpayCheckoutModal.js';

interface InteractivePaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  booking: any;
  onPaymentSuccess: (bookingId: string, paymentMethod: string, transactionId: string) => void;
}

export const InteractivePaymentModal: React.FC<InteractivePaymentModalProps> = ({
  isOpen,
  onClose,
  booking,
  onPaymentSuccess,
}) => {
  return (
    <RazorpayCheckoutModal
      isOpen={isOpen}
      onClose={onClose}
      booking={booking}
      onPaymentSuccess={(bId, method, txnId) => onPaymentSuccess(bId, method, txnId)}
      customerPhone={booking?.customerPhone || '+91 99394 95269'}
      customerName={booking?.customerName || 'Valued Customer'}
    />
  );
};
