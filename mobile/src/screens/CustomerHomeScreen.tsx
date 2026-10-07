import React from 'react';
import { CustomerHomeScreen as CustomerHomeScreenModular } from './customer/CustomerHomeScreen';

interface CustomerHomeScreenProps {
  onNavigate?: (screen: string, params?: any) => void;
  user?: any;
}

export const CustomerHomeScreen: React.FC<CustomerHomeScreenProps> = () => {
  return <CustomerHomeScreenModular />;
};

export default CustomerHomeScreen;
