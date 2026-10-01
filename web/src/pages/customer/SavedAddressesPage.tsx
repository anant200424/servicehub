import React, { useState, useEffect } from 'react';
import { useToast } from '../../components/common/ToastContext.js';
import { Button } from '../../components/common/Button.js';
import { Modal } from '../../components/common/Modal.js';
import { Input } from '../../components/common/Input.js';
import { Skeleton } from '../../components/common/Skeleton.js';
import { AddressCardSkeleton } from '../../components/common/CardSkeletons.js';
import { EmptyState } from '../../components/common/EmptyState.js';
import { apiRequest } from '../../services/apiClient.js';
import { MapPin, Plus, Trash2, Home, Edit2 } from 'lucide-react';

export const SavedAddressesPage: React.FC = () => {
  const { showToast } = useToast();
  const [addresses, setAddresses] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState<string | null>(null);

  const [label, setLabel] = useState('Home');
  const [street, setStreet] = useState('');
  const [landmark, setNewLandmark] = useState('');
  const [city, setCity] = useState('Bengaluru');
  const [state, setState] = useState('Karnataka');
  const [postalCode, setPostalCode] = useState('560038');
  const [isDefault, setIsDefault] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchAddresses = async () => {
    setIsLoading(true);
    try {
      const res = await apiRequest('/addresses');
      if (res.success && res.data) {
        setAddresses(res.data);
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAddresses();
  }, []);

  const handleOpenEdit = (addr: any) => {
    setEditingAddressId(addr.id || addr._id);
    setLabel(addr.label || 'Home');
    setStreet(addr.street || '');
    setNewLandmark(addr.landmark || '');
    setCity(addr.city || 'Bengaluru');
    setState(addr.state || 'Karnataka');
    setPostalCode(addr.postalCode || '560038');
    setIsDefault(Boolean(addr.isDefault));
    setIsEditModalOpen(true);
  };

  const handleUpdateAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAddressId) return;
    setIsSubmitting(true);
    try {
      const res = await apiRequest(`/addresses/${editingAddressId}`, {
        method: 'PUT',
        body: JSON.stringify({
          label,
          street,
          landmark,
          city,
          state,
          postalCode,
          isDefault,
        }),
      });

      if (res.success) {
        showToast('Address updated successfully', 'success');
        setIsEditModalOpen(false);
        setEditingAddressId(null);
        fetchAddresses();
      } else {
        showToast(res.error?.message || 'Failed to update address', 'error');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const res = await apiRequest('/addresses', {
        method: 'POST',
        body: JSON.stringify({
          label,
          street,
          landmark,
          city,
          state,
          postalCode,
          isDefault,
        }),
      });

      if (res.success) {
        showToast('Address added successfully', 'success');
        setIsModalOpen(false);
        setStreet('');
        setNewLandmark('');
        fetchAddresses();
      } else {
        showToast(res.error?.message || 'Failed to add address', 'error');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteAddress = async (id: string) => {
    if (!confirm('Are you sure you want to remove this address?')) return;
    const res = await apiRequest(`/addresses/${id}`, { method: 'DELETE' });
    if (res.success) {
      showToast('Address removed', 'success');
      setAddresses(addresses.filter((a) => (a.id || a._id) !== id));
    }
  };

  return (
    <div className="sh-container" style={{ paddingTop: 32, paddingBottom: 64, maxWidth: 840 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28 }}>
        <div>
          <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--sh-primary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Account Settings
          </span>
          <h1 style={{ fontSize: '2.25rem', marginTop: 4 }}>Saved Delivery Addresses</h1>
        </div>
        <Button variant="primary" iconLeft={<Plus size={16} />} onClick={() => setIsModalOpen(true)}>
          Add New Address
        </Button>
      </div>

      {isLoading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 14 }}>
          {[1, 2, 3].map((n) => (
            <AddressCardSkeleton key={n} />
          ))}
        </div>
      ) : addresses.length === 0 ? (
        <EmptyState
          icon={<MapPin size={48} color="var(--sh-primary)" />}
          title="No addresses saved yet"
          description="Save your home, office, or apartment address for one-click checkout."
          actionText="Add Address"
          onAction={() => setIsModalOpen(true)}
        />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {addresses.map((a) => (
            <div
              key={a.id || a._id}
              className="sh-card"
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: 20 }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 'var(--sh-radius-md)',
                    backgroundColor: 'var(--sh-primary-light)',
                    color: 'var(--sh-primary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Home size={22} />
                </div>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <h3 style={{ fontSize: '1.0625rem', fontWeight: 700 }}>{a.label}</h3>
                    {a.isDefault && <span className="sh-badge sh-badge-rose" style={{ fontSize: '0.65rem' }}>Default</span>}
                  </div>
                  <p style={{ color: 'var(--sh-text-secondary)', fontSize: '0.875rem', marginTop: 2 }}>
                    {a.street}, {a.landmark ? `${a.landmark}, ` : ''}{a.city}, {a.state} {a.postalCode}
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <button
                  onClick={() => handleOpenEdit(a)}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--sh-text-muted)',
                    cursor: 'pointer',
                    padding: 8,
                    borderRadius: 'var(--sh-radius-sm)',
                  }}
                  aria-label="Edit address"
                >
                  <Edit2 size={18} />
                </button>
                <button
                  onClick={() => handleDeleteAddress(a.id || a._id)}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--sh-danger)',
                    cursor: 'pointer',
                    padding: 8,
                    borderRadius: 'var(--sh-radius-sm)',
                  }}
                  aria-label="Delete address"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Address Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="New Delivery Address">
        <form onSubmit={handleAddAddress}>
          <Input
            label="Address Label"
            placeholder="Home, Office, Apartment"
            value={label}
            maxLength={30}
            onChange={(e) => setLabel(e.target.value.slice(0, 30))}
            required
          />
          <Input
            label="Street Address / Flat No."
            placeholder="Flat 402, Rosewood Apartments, 100ft Road"
            value={street}
            maxLength={120}
            onChange={(e) => setStreet(e.target.value.slice(0, 120))}
            required
          />
          <Input
            label="Landmark (Optional)"
            placeholder="Near Metro Station"
            value={landmark}
            maxLength={60}
            onChange={(e) => setNewLandmark(e.target.value.slice(0, 60))}
          />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Input label="City" value={city} maxLength={40} onChange={(e) => setCity(e.target.value.slice(0, 40))} required />
            <Input label="Postal Code" value={postalCode} maxLength={6} onChange={(e) => setPostalCode(e.target.value.replace(/\D/g, '').slice(0, 6))} required />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '16px 0' }}>
            <input
              type="checkbox"
              id="isDefault"
              checked={isDefault}
              onChange={(e) => setIsDefault(e.target.checked)}
              style={{ accentColor: 'var(--sh-primary)' }}
            />
            <label htmlFor="isDefault" style={{ fontSize: '0.875rem', cursor: 'pointer' }}>
              Set as primary default address
            </label>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <Button variant="ghost" type="button" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" isLoading={isSubmitting}>
              Save Address
            </Button>
          </div>
        </form>
      </Modal>

      {/* Edit Address Modal */}
      <Modal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} title="Edit Delivery Address">
        <form onSubmit={handleUpdateAddress}>
          <Input
            label="Address Label"
            placeholder="Home, Office, Apartment"
            value={label}
            maxLength={30}
            onChange={(e) => setLabel(e.target.value.slice(0, 30))}
            required
          />
          <Input
            label="Street Address / Flat No."
            placeholder="Flat 402, Rosewood Apartments, 100ft Road"
            value={street}
            maxLength={120}
            onChange={(e) => setStreet(e.target.value.slice(0, 120))}
            required
          />
          <Input
            label="Landmark (Optional)"
            placeholder="Near Metro Station"
            value={landmark}
            maxLength={60}
            onChange={(e) => setNewLandmark(e.target.value.slice(0, 60))}
          />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Input label="City" value={city} maxLength={40} onChange={(e) => setCity(e.target.value.slice(0, 40))} required />
            <Input label="Postal Code" value={postalCode} maxLength={6} onChange={(e) => setPostalCode(e.target.value.replace(/\D/g, '').slice(0, 6))} required />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '16px 0' }}>
            <input
              type="checkbox"
              id="editDefault"
              checked={isDefault}
              onChange={(e) => setIsDefault(e.target.checked)}
              style={{ accentColor: 'var(--sh-primary)' }}
            />
            <label htmlFor="editDefault" style={{ fontSize: '0.875rem', cursor: 'pointer' }}>
              Set as primary default address
            </label>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <Button variant="ghost" type="button" onClick={() => setIsEditModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" isLoading={isSubmitting}>
              Update Address
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
