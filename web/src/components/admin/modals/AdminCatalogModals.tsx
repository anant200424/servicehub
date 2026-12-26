import React, { useState } from 'react';
import { Modal } from '../../common/Modal';
import { Button } from '../../common/Button';
import { Input } from '../../common/Input';

interface AdminCreateCategoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateCategory: (catData: { name: string; slug: string; description: string; imageUrl: string }) => Promise<void> | void;
}

export const AdminCreateCategoryModal: React.FC<AdminCreateCategoryModalProps> = ({
  isOpen,
  onClose,
  onCreateCategory,
}) => {
  const [catName, setCatName] = useState('');
  const [catSlug, setCatSlug] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [catImage, setCatImage] = useState('https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_400/v1798301801/servicehub/catalog/photo-1581578731548-c64695cc6952.jpg');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await onCreateCategory({
        name: catName.trim(),
        slug: catSlug.trim() || catName.trim().toLowerCase().replace(/\s+/g, '-'),
        description: catDesc.trim(),
        imageUrl: catImage.trim(),
      });
      setCatName('');
      setCatSlug('');
      setCatDesc('');
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Create New Service Category">
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <Input
          label="Category Name"
          value={catName}
          onChange={(e) => setCatName(e.target.value)}
          placeholder="e.g. Carpentry & Woodwork"
          required
        />
        <Input
          label="Slug (optional URL identifier)"
          value={catSlug}
          onChange={(e) => setCatSlug(e.target.value)}
          placeholder="e.g. carpentry-woodwork"
        />
        <Input
          label="Description"
          value={catDesc}
          onChange={(e) => setCatDesc(e.target.value)}
          placeholder="Brief explanation of services in this category"
          required
        />
        <Input
          label="Cover Image URL"
          value={catImage}
          onChange={(e) => setCatImage(e.target.value)}
          required
        />
        <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 12 }}>
          <Button variant="ghost" type="button" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button variant="primary" type="submit" isLoading={isSubmitting}>
            Save Category
          </Button>
        </div>
      </form>
    </Modal>
  );
};

interface AdminCreateServiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  categories: any[];
  onCreateService: (srvData: {
    name: string;
    categoryId: string;
    basePrice: number;
    durationMinutes: number;
    description: string;
    imageUrl: string;
  }) => Promise<void> | void;
}

export const AdminCreateServiceModal: React.FC<AdminCreateServiceModalProps> = ({
  isOpen,
  onClose,
  categories,
  onCreateService,
}) => {
  const [srvName, setSrvName] = useState('');
  const [srvCatId, setSrvCatId] = useState('');
  const [srvPrice, setSrvPrice] = useState(499);
  const [srvDuration, setSrvDuration] = useState(60);
  const [srvDesc, setSrvDesc] = useState('');
  const [srvImage, setSrvImage] = useState('https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_400/v1798301801/servicehub/catalog/photo-1581578731548-c64695cc6952.jpg');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await onCreateService({
        name: srvName.trim(),
        categoryId: srvCatId || (categories[0]?.id || categories[0]?._id),
        basePrice: Number(srvPrice),
        durationMinutes: Number(srvDuration),
        description: srvDesc.trim(),
        imageUrl: srvImage.trim(),
      });
      setSrvName('');
      setSrvDesc('');
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Add New Service to Catalog">
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <Input
          label="Service Name"
          value={srvName}
          onChange={(e) => setSrvName(e.target.value)}
          placeholder="e.g. Premium Beard Styling"
          required
        />
        <div>
          <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: 6, color: '#1E293B' }}>
            Category
          </label>
          <select
            value={srvCatId}
            onChange={(e) => setSrvCatId(e.target.value)}
            className="sh-input"
            style={{ width: '100%', height: 44, borderRadius: 8, border: '1px solid #E2E8F0', padding: '0 12px' }}
            required
          >
            <option value="">Select Category</option>
            {categories.map((c) => (
              <option key={c.id || c._id} value={c.id || c._id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
          <Input
            label="Base Price (₹)"
            type="number"
            value={String(srvPrice)}
            onChange={(e) => setSrvPrice(Number(e.target.value))}
            required
          />
          <Input
            label="Duration (Minutes)"
            type="number"
            value={String(srvDuration)}
            onChange={(e) => setSrvDuration(Number(e.target.value))}
            required
          />
        </div>
        <Input
          label="Description (min 10 chars)"
          value={srvDesc}
          onChange={(e) => setSrvDesc(e.target.value)}
          placeholder="Detailed description of the service deliverables"
          required
        />
        <Input
          label="Image URL"
          value={srvImage}
          onChange={(e) => setSrvImage(e.target.value)}
          required
        />
        <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 12 }}>
          <Button variant="ghost" type="button" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button variant="primary" type="submit" isLoading={isSubmitting}>
            Publish Service
          </Button>
        </div>
      </form>
    </Modal>
  );
};
