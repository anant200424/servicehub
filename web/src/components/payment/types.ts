export interface RazorpayCheckoutBooking {
  id?: string;
  _id?: string;
  bookingNumber?: string;
  price?: number;
  totalAmount?: number;
  serviceName?: string;
  serviceId?: { name?: string; basePrice?: number };
  customerName?: string;
  customerPhone?: string;
  providerName?: string;
  scheduledDate?: string;
  scheduledTimeSlot?: string;
  completionOtp?: string;
}

export interface RazorpayCheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  booking: RazorpayCheckoutBooking | null;
  onPaymentSuccess: (bookingId: string, paymentMethod: string, transactionId: string, receiptData?: any) => void;
  customerPhone?: string;
  customerName?: string;
}

export type PaymentMethodType = 'RECOMMENDED' | 'UPI' | 'CARDS' | 'NETBANKING' | 'WALLET' | 'PAYLATER';
export type ModalStage = 'CHECKOUT' | 'ANIMATING_COIN' | 'RECEIPT';

export interface RazorpayReceiptData {
  receiptNumber: string;
  paymentId: string;
  orderId: string;
  rrn: string;
  amount: number;
  timestamp: string;
  method: string;
  completionOtp: string;
  serviceName: string;
  providerName: string;
  scheduledDate: string;
  scheduledTimeSlot: string;
  rawBase: number;
  platformFee: number;
  gst: number;
}
