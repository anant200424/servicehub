import React from 'react';
import { Modal } from '../common/Modal.js';
import { Input } from '../common/Input.js';
import { Button } from '../common/Button.js';

export interface BookingAddressModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: string;
  newStreet: string;
  setNewStreet: (val: string) => void;
  newLandmark: string;
  setNewLandmark: (val: string) => void;
  newCity: string;
  setNewCity: (val: string) => void;
  newPostalCode: string;
  setNewPostalCode: (val: string) => void;
  handleSaveAddress: (e: React.FormEvent) => void;
}

export const BookingAddressModal: React.FC<BookingAddressModalProps> = ({
  isOpen,
  onClose,
  language,
  newStreet,
  setNewStreet,
  newLandmark,
  setNewLandmark,
  newCity,
  setNewCity,
  newPostalCode,
  setNewPostalCode,
  handleSaveAddress,
}) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={language === 'hi' ? 'नया पता जोड़ें' : 'Add Delivery Address'}
    >
      <form onSubmit={handleSaveAddress}>
        <Input
          label={language === 'hi' ? 'पता / फ्लैट / फ्लोर' : 'Street Address / Flat / Floor'}
          placeholder={language === 'hi' ? 'अपना पूरा पता डालें' : 'Flat 402, Rosewood Apts, 100ft Rd'}
          value={newStreet}
          onChange={(e) => setNewStreet(e.target.value)}
          required
        />
        <Input
          label={language === 'hi' ? 'Landmark (वैकल्पिक)' : 'Landmark (Optional)'}
          placeholder={language === 'hi' ? 'पास की पहचान / लैंडमार्क' : 'Near Metro Station'}
          value={newLandmark}
          onChange={(e) => setNewLandmark(e.target.value)}
        />
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <Input
            label={language === 'hi' ? 'शहर' : 'City'}
            value={newCity}
            onChange={(e) => setNewCity(e.target.value)}
            required
          />
          <Input
            label={language === 'hi' ? 'पिन कोड' : 'Postal Code'}
            placeholder="560038"
            value={newPostalCode}
            onChange={(e) => setNewPostalCode(e.target.value)}
            required
          />
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 20 }}>
          <Button variant="ghost" type="button" onClick={onClose}>
            {language === 'hi' ? 'Cancel करें' : 'Cancel'}
          </Button>
          <Button variant="primary" type="submit">
            {language === 'hi' ? 'पता Save करें' : 'Save Address'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
