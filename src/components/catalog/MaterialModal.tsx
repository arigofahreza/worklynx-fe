'use client';

import { useState, useEffect } from 'react';
import { X, Package, Tag, DollarSign, Hash } from 'lucide-react';
import { apiClient } from '@/lib/api';

interface Material {
  id?: number;
  kode: string;
  kelompok?: string;
  nama: string;
  bahan_upah_alat_bantu?: string;
  satuan?: string;
  koefisien?: number;
  harga_satuan?: number;
  jumlah_harga?: number;
}

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  material?: Material | null;
}

export default function MaterialModal({ isOpen, onClose, onSuccess, material }: Props) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    kode: '',
    kelompok: 'Bahan',
    nama: '',
    bahan_upah_alat_bantu: '',
    satuan: 'M3',
    koefisien: 1,
    harga_satuan: 0,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (isOpen) {
      if (material) {
        setFormData({
          kode: material.kode || '',
          kelompok: material.kelompok || 'Bahan',
          nama: material.nama || '',
          bahan_upah_alat_bantu: material.bahan_upah_alat_bantu || '',
          satuan: material.satuan || 'M3',
          koefisien: material.koefisien || 1,
          harga_satuan: material.harga_satuan || 0,
        });
      } else {
        setFormData({
          kode: '',
          kelompok: 'Bahan',
          nama: '',
          bahan_upah_alat_bantu: '',
          satuan: 'M3',
          koefisien: 1,
          harga_satuan: 0,
        });
      }
      setErrors({});
    }
  }, [isOpen, material]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    if (!formData.kode.trim() || !formData.nama.trim()) {
      setErrors({
        kode: !formData.kode.trim() ? 'Kode is required' : '',
        nama: !formData.nama.trim() ? 'Nama is required' : '',
      });
      return;
    }

    try {
      setLoading(true);
      const payload = {
        ...formData,
        koefisien: Number(formData.koefisien),
        harga_satuan: Number(formData.harga_satuan),
      };

      if (material?.id) {
        await apiClient.put(`/catalog/materials/${material.id}`, payload);
      } else {
        await apiClient.post('/catalog/materials', payload);
      }

      onSuccess();
      handleClose();
    } catch (error: any) {
      console.error('Error saving material:', error);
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
        alert('Failed to save material');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setFormData({
      kode: '',
      kelompok: 'Bahan',
      nama: '',
      bahan_upah_alat_bantu: '',
      satuan: 'M3',
      koefisien: 1,
      harga_satuan: 0,
    });
    setErrors({});
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden animate-in fade-in zoom-in duration-200">
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
              <Package className="text-white" size={20} />
            </div>
            <h2 className="text-xl font-bold text-white">
              {material ? 'Edit Material' : 'Add New Material'}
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
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all ${
                  errors.kode ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="B.001"
              />
              {errors.kode && <p className="text-xs text-red-600 mt-1">{errors.kode}</p>}
            </div>

            {/* Kelompok */}
            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                <Package size={16} />
                Kelompok
              </label>
              <select
                value={formData.kelompok}
                onChange={(e) => setFormData({ ...formData, kelompok: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
              >
                <option value="Bahan">Bahan</option>
                <option value="Upah">Upah</option>
                <option value="Alat">Alat</option>
              </select>
            </div>

            {/* Nama */}
            <div className="col-span-2">
              <label className="text-sm font-medium text-gray-700 mb-2 block">
                Nama Material *
              </label>
              <input
                type="text"
                value={formData.nama}
                onChange={(e) => setFormData({ ...formData, nama: e.target.value })}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all ${
                  errors.nama ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Tanah Merah"
              />
              {errors.nama && <p className="text-xs text-red-600 mt-1">{errors.nama}</p>}
            </div>

            {/* Bahan/Upah/Alat Bantu */}
            <div className="col-span-2">
              <label className="text-sm font-medium text-gray-700 mb-2 block">
                Bahan/Upah/Alat Bantu
              </label>
              <input
                type="text"
                value={formData.bahan_upah_alat_bantu}
                onChange={(e) => setFormData({ ...formData, bahan_upah_alat_bantu: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                placeholder="Detail material"
              />
            </div>

            {/* Satuan */}
            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">
                Satuan
              </label>
              <select
                value={formData.satuan}
                onChange={(e) => setFormData({ ...formData, satuan: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
              >
                <option value="M3">M3</option>
                <option value="M2">M2</option>
                <option value="M">M</option>
                <option value="Kg">Kg</option>
                <option value="Pcs">Pcs</option>
                <option value="Unit">Unit</option>
                <option value="Hr">Hr</option>
                <option value="Lbr">Lbr</option>
                <option value="Ls">Ls</option>
              </select>
            </div>

            {/* Koefisien */}
            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                <Hash size={16} />
                Koefisien
              </label>
              <input
                type="number"
                step="0.01"
                value={formData.koefisien}
                onChange={(e) => setFormData({ ...formData, koefisien: parseFloat(e.target.value) || 0 })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
              />
            </div>

            {/* Harga Satuan */}
            <div className="col-span-2">
              <label className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                <DollarSign size={16} />
                Harga Satuan (IDR)
              </label>
              <input
                type="number"
                value={formData.harga_satuan}
                onChange={(e) => setFormData({ ...formData, harga_satuan: parseFloat(e.target.value) || 0 })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                placeholder="0"
              />
            </div>

            {/* Jumlah Harga (Calculated) */}
            <div className="col-span-2 p-4 bg-indigo-50 rounded-lg border border-indigo-200">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">Jumlah Harga</span>
                <span className="text-lg font-bold text-indigo-600">
                  {new Intl.NumberFormat('id-ID', {
                    style: 'currency',
                    currency: 'IDR',
                    minimumFractionDigits: 0,
                  }).format((formData.koefisien || 0) * (formData.harga_satuan || 0))}
                </span>
              </div>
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
              className="flex-1 px-4 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:shadow-lg font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Saving...' : material ? 'Update Material' : 'Create Material'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
