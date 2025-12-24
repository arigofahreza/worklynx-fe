'use client';

import { useState, useEffect } from 'react';
import { X, Building2, Tag, Mail, Phone, MapPin, User } from 'lucide-react';
import { apiClient } from '@/lib/api';

interface Supplier {
  id?: number;
  kode: string;
  kelompok?: string;
  nama_supplier: string;
  alamat?: string;
  nomor_telepon?: string;
  email?: string;
  pic?: string;
  hp?: string;
}

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  supplier?: Supplier | null;
}

export default function SupplierModal({ isOpen, onClose, onSuccess, supplier }: Props) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    kode: '',
    kelompok: 'MEP',
    nama_supplier: '',
    alamat: '',
    nomor_telepon: '',
    email: '',
    pic: '',
    hp: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (isOpen) {
      if (supplier) {
        setFormData({
          kode: supplier.kode || '',
          kelompok: supplier.kelompok || 'MEP',
          nama_supplier: supplier.nama_supplier || '',
          alamat: supplier.alamat || '',
          nomor_telepon: supplier.nomor_telepon || '',
          email: supplier.email || '',
          pic: supplier.pic || '',
          hp: supplier.hp || '',
        });
      } else {
        setFormData({
          kode: '',
          kelompok: 'MEP',
          nama_supplier: '',
          alamat: '',
          nomor_telepon: '',
          email: '',
          pic: '',
          hp: '',
        });
      }
      setErrors({});
    }
  }, [isOpen, supplier]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    if (!formData.kode.trim() || !formData.nama_supplier.trim()) {
      setErrors({
        kode: !formData.kode.trim() ? 'Kode is required' : '',
        nama_supplier: !formData.nama_supplier.trim() ? 'Nama supplier is required' : '',
      });
      return;
    }

    try {
      setLoading(true);
      const payload = {
        ...formData,
      };

      if (supplier?.id) {
        await apiClient.put(`/catalog/suppliers/${supplier.id}`, payload);
      } else {
        await apiClient.post('/catalog/suppliers', payload);
      }

      onSuccess();
      handleClose();
    } catch (error: any) {
      console.error('Error saving supplier:', error);
      if (error.response?.data?.detail) {
        const detail = error.response.data.detail;
        if (Array.isArray(detail)) {
          const newErrors: Record<string, string> = {};
          detail.forEach((err: any) => {
            const field = err.loc?.[1] || 'general';
            newErrors[field] = err.msg;
          });
          setErrors(newErrors);
        } else {
          alert('Error: ' + detail);
        }
      } else {
        alert('Failed to save supplier');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setFormData({
      kode: '',
      kelompok: 'MEP',
      nama_supplier: '',
      alamat: '',
      nomor_telepon: '',
      email: '',
      pic: '',
      hp: '',
    });
    setErrors({});
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden animate-in fade-in zoom-in duration-200">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-cyan-600 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
              <Building2 className="text-white" size={20} />
            </div>
            <h2 className="text-xl font-bold text-white">
              {supplier ? 'Edit Supplier' : 'Add New Supplier'}
            </h2>
          </div>
          <button
            onClick={handleClose}
            className="text-white/80 hover:text-white hover:bg-white/20 rounded-lg p-2 transition-all"
          >
            <X size={20} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto max-h-[calc(90vh-80px)]">
          <div className="grid grid-cols-2 gap-4">
            {/* Kode */}
            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                <Tag size={16} />
                Kode *
              </label>
              <input
                type="text"
                value={formData.kode}
                onChange={(e) => setFormData({ ...formData, kode: e.target.value.toUpperCase() })}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all ${
                  errors.kode ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="AC.001"
              />
              {errors.kode && <p className="text-xs text-red-600 mt-1">{errors.kode}</p>}
            </div>

            {/* Kelompok */}
            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                <Building2 size={16} />
                Kelompok
              </label>
              <select
                value={formData.kelompok}
                onChange={(e) => setFormData({ ...formData, kelompok: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
              >
                <option value="MEP">MEP</option>
                <option value="STRUKTUR">STRUKTUR</option>
                <option value="ARSITEKTUR">ARSITEKTUR</option>
                <option value="FINISHING">FINISHING</option>
              </select>
            </div>

            {/* Nama Supplier */}
            <div className="col-span-2">
              <label className="text-sm font-medium text-gray-700 mb-2 block">
                Nama Supplier *
              </label>
              <input
                type="text"
                value={formData.nama_supplier}
                onChange={(e) => setFormData({ ...formData, nama_supplier: e.target.value })}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all ${
                  errors.nama_supplier ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="PT. Example Indonesia"
              />
              {errors.nama_supplier && <p className="text-xs text-red-600 mt-1">{errors.nama_supplier}</p>}
            </div>

            {/* Alamat */}
            <div className="col-span-2">
              <label className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                <MapPin size={16} />
                Alamat
              </label>
              <textarea
                value={formData.alamat}
                onChange={(e) => setFormData({ ...formData, alamat: e.target.value })}
                rows={2}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all resize-none"
                placeholder="Jl. Example No. 123, Jakarta"
              />
            </div>

            {/* Email */}
            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                <Mail size={16} />
                Email
              </label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                placeholder="email@example.com"
              />
            </div>

            {/* Nomor Telepon */}
            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                <Phone size={16} />
                Nomor Telepon
              </label>
              <input
                type="text"
                value={formData.nomor_telepon}
                onChange={(e) => setFormData({ ...formData, nomor_telepon: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                placeholder="021-12345678"
              />
            </div>

            {/* PIC */}
            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                <User size={16} />
                PIC (Person in Charge)
              </label>
              <input
                type="text"
                value={formData.pic}
                onChange={(e) => setFormData({ ...formData, pic: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                placeholder="Bpk. John Doe"
              />
            </div>

            {/* HP PIC */}
            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                <Phone size={16} />
                HP (PIC)
              </label>
              <input
                type="text"
                value={formData.hp}
                onChange={(e) => setFormData({ ...formData, hp: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                placeholder="0812-3456-7890"
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 mt-6 pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={handleClose}
              className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-lg hover:shadow-lg font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Saving...' : supplier ? 'Update Supplier' : 'Create Supplier'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
