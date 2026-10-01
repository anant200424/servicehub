import React from 'react';
import { LogOut } from 'lucide-react';
import { Modal } from '../../common/Modal.js';
import { Button } from '../../common/Button.js';

export interface CustomerLogoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: string;
  onConfirmLogout: () => void;
}

export const CustomerLogoutModal: React.FC<CustomerLogoutModalProps> = ({
  isOpen,
  onClose,
  language,
  onConfirmLogout,
}) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={language === 'hi' ? 'क्या आप Logout करना चाहते हैं?' : 'Do you want to logout?'}
      maxWidth="440px"
    >
      <div style={{ padding: '8px 4px', textAlign: 'center' }}>
        <div
          style={{
            width: 56,
            height: 56,
            borderRadius: '50%',
            backgroundColor: '#FFF1F2',
            color: '#E11D48',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 16px auto',
            border: '2px solid rgba(225, 29, 72, 0.2)',
          }}
        >
          <LogOut size={26} />
        </div>
        <p style={{ color: 'var(--sh-text-secondary)', fontSize: '0.9rem', marginBottom: 24, lineHeight: 1.5 }}>
          {language === 'hi'
            ? 'क्या आप वाकई अपने ServiceHub Account से Logout करना चाहते हैं?'
            : 'Are you sure you want to log out of your ServiceHub account?'}
        </p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
          <Button
            variant="outline"
            onClick={onClose}
            style={{ minWidth: 120 }}
          >
            {language === 'hi' ? 'वापस जाएं' : 'Go Back'}
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              onClose();
              onConfirmLogout();
            }}
            style={{ minWidth: 120 }}
          >
            {language === 'hi' ? 'हाँ, Logout करें' : 'Yes, Logout'}
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default CustomerLogoutModal;
