import React from 'react';
import { CustomerBookingsScreen as CustomerBookingsScreenModular } from './customer/CustomerBookingsScreen';

interface CustomerBookingsScreenProps {
  onNavigate?: (screen: string) => void;
}

export const CustomerBookingsScreen: React.FC<CustomerBookingsScreenProps> = () => {
  return <CustomerBookingsScreenModular />;
};

export default CustomerBookingsScreen;
