'use client';

import { useState, useEffect } from 'react';
import { apiClient } from '@/lib/api';
import {
  Package,
  Search,
  Plus,
  Edit,
  Trash2,
  Filter,
  Download,
  ChevronLeft,
  ChevronRight,
  MoreVertical,
  AlertTriangle,
  X
} from 'lucide-react';
import MaterialModal from './MaterialModal';
import DeleteConfirmModal from '../work/DeleteConfirmModal';

interface Material {
  id: number;
  no?: number;
  kode: string;
  kode_ahs?: string;
  kelompok?: string;
  nama: string;
  bahan_upah_alat_bantu?: string;
  satuan?: string;
  koefisien?: number;
  harga_satuan?: number;
  jumlah_harga?: number;
  tanggal_update?: string;
  created_at: string;
}

export default function MaterialsList() {
  const [materials, setMaterials] = useState<Material[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const limit = 10;
  const [showModal, setShowModal] = useState(false);
  const [editingMaterial, setEditingMaterial] = useState<Material | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [filters, setFilters] = useState({ 
    kelompok: '', 
    satuan: '',
    harga_min: '',
    harga_max: ''
  });
  const [tempFilters, setTempFilters] = useState({ 
    kelompok: '', 
    satuan: '',
    harga_min: '',
    harga_max: ''
  });
  const [sortBy, setSortBy] = useState<string>('');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 500);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    fetchMaterials();
  }, [page, debouncedSearch, filters, sortBy, sortOrder]);

  const fetchMaterials = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
        ...(debouncedSearch && { search: debouncedSearch }),
        ...(filters.kelompok && { kelompok: filters.kelompok }),
        ...(filters.satuan && { satuan: filters.satuan }),
        ...(filters.harga_min && { harga_min: filters.harga_min }),
        ...(filters.harga_max && { harga_max: filters.harga_max }),
        ...(sortBy && { sort_by: sortBy }),
        ...(sortOrder && { sort_order: sortOrder }),
      });

      const response = await apiClient.get(`/catalog/materials?${params}`);
      setMaterials(response.data.data || []);
      setTotal(response.data.meta?.total || 0);
      setTotalPages(response.data.meta?.total_pages || 1);
    } catch (error) {
      console.error('Error fetching materials:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (material: Material) => {
    setEditingMaterial(material);
    setShowModal(true);
  };

  const handleDeleteClick = (id: number) => {
    setDeletingId(id);
    setShowDeleteModal(true);
  };

  const handleDeleteConfirm = async () => {
    if (!deletingId) return;
    
    try {
      setDeleting(true);
      await apiClient.delete(`/catalog/materials/${deletingId}`);
      setShowDeleteModal(false);
      setDeletingId(null);
      fetchMaterials();
    } catch (error) {
      console.error('Error deleting material:', error);
      alert('Gagal menghapus material');
    } finally {
      setDeleting(false);
    }
  };

  const handleModalSuccess = () => {
    setShowModal(false);
    setEditingMaterial(null);
    fetchMaterials();
  };

  const handleSort = (column: string) => {
    if (sortBy === column) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(column);
      setSortOrder('asc');
    }
  };

  const getKelompokColor = (kelompok?: string) => {
    switch (kelompok?.toLowerCase()) {
      case 'bahan': return 'bg-blue-100 text-blue-700';
      case 'upah': return 'bg-green-100 text-green-700';
      case 'alat': return 'bg-orange-100 text-orange-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const formatPrice = (price?: number, currency: string = 'IDR') => {
    if (!price) return '-';
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 0,
    }).format(price);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header Actions */}
      <div className="flex items-center justify-between gap-4">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Search materials by name or code..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
          />
          {search && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400">
              Searching...
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          <div className="relative">
            <button 
              onClick={() => {
                setTempFilters(filters);
                setShowFilterModal(!showFilterModal);
              }}
              className="px-4 py-2.5 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-2 text-sm font-medium text-gray-700"
            >
              <Filter size={18} />
              Filter
              {(filters.kelompok || filters.satuan || filters.harga_min || filters.harga_max) && (
                <span className="ml-1 px-2 py-0.5 bg-indigo-100 text-indigo-600 rounded-full text-xs font-semibold">Active</span>
              )}
            </button>

            {/* Filter Dropdown */}
            {showFilterModal && (
              <>
                <div 
                  className="fixed inset-0 z-40" 
                  onClick={() => setShowFilterModal(false)}
                />
                <div className="absolute right-0 top-full mt-2 w-80 bg-white rounded-xl shadow-2xl border border-gray-200 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                  <div className="p-4 border-b border-gray-200">
                    <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
                      <Filter size={16} className="text-indigo-600" />
                      Filter Materials
                    </h3>
                  </div>
                  <div className="p-4 space-y-4 max-h-[400px] overflow-y-auto">
                    {/* Kelompok Filter */}
                    <div>
                      <label className="text-xs font-medium text-gray-700 mb-1.5 block">
                        Kelompok
                      </label>
                      <select
                        value={tempFilters.kelompok}
                        onChange={(e) => setTempFilters({ ...tempFilters, kelompok: e.target.value })}
                        className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                      >
                        <option value="">All</option>
                        <option value="Bahan">Bahan</option>
                        <option value="Upah">Upah</option>
                        <option value="Alat">Alat</option>
                      </select>
                    </div>

                    {/* Satuan Filter */}
                    <div>
                      <label className="text-xs font-medium text-gray-700 mb-1.5 block">
                        Satuan
                      </label>
                      <input
                        type="text"
                        value={tempFilters.satuan}
                        onChange={(e) => setTempFilters({ ...tempFilters, satuan: e.target.value })}
                        placeholder="e.g., kg, m3, unit"
                        className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                      />
                    </div>

                    {/* Price Range Filter */}
                    <div>
                      <label className="text-xs font-medium text-gray-700 mb-1.5 block">
                        Price Range
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="number"
                          value={tempFilters.harga_min}
                          onChange={(e) => setTempFilters({ ...tempFilters, harga_min: e.target.value })}
                          placeholder="Min"
                          className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                        />
                        <input
                          type="number"
                          value={tempFilters.harga_max}
                          onChange={(e) => setTempFilters({ ...tempFilters, harga_max: e.target.value })}
                          placeholder="Max"
                          className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="p-4 border-t border-gray-200 flex gap-2">
                    <button
                      onClick={() => {
                        setTempFilters({ kelompok: '', satuan: '', harga_min: '', harga_max: '' });
                        setFilters({ kelompok: '', satuan: '', harga_min: '', harga_max: '' });
                        setPage(1);
                        setShowFilterModal(false);
                      }}
                      className="flex-1 px-3 py-2 text-sm border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium transition-all"
                    >
                      Clear All
                    </button>
                    <button
                      onClick={() => {
                        setFilters(tempFilters);
                        setShowFilterModal(false);
                        setPage(1);
                      }}
                      className="flex-1 px-3 py-2 text-sm bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:shadow-lg font-medium transition-all"
                    >
                      Apply
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
          <button className="px-4 py-2.5 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-2 text-sm font-medium text-gray-700">
            <Download size={18} />
            Export
          </button>
          <button 
            onClick={() => {
              setEditingMaterial(null);
              setShowModal(true);
            }}
            className="px-4 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:shadow-lg transition-all flex items-center gap-2 text-sm font-medium"
          >
            <Plus size={18} />
            Add Material
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th 
                  onClick={() => handleSort('nama')}
                  className="text-left px-6 py-4 text-xs font-semibold text-gray-600 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors"
                >
                  <div className="flex items-center gap-2">
                    Material
                    {sortBy === 'nama' && (
                      <span>{sortOrder === 'asc' ? '↑' : '↓'}</span>
                    )}
                  </div>
                </th>
                <th 
                  onClick={() => handleSort('kelompok')}
                  className="text-left px-6 py-4 text-xs font-semibold text-gray-600 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors"
                >
                  <div className="flex items-center gap-2">
                    Kelompok
                    {sortBy === 'kelompok' && (
                      <span>{sortOrder === 'asc' ? '↑' : '↓'}</span>
                    )}
                  </div>
                </th>
                <th 
                  onClick={() => handleSort('koefisien')}
                  className="text-left px-6 py-4 text-xs font-semibold text-gray-600 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors"
                >
                  <div className="flex items-center gap-2">
                    Koefisien
                    {sortBy === 'koefisien' && (
                      <span>{sortOrder === 'asc' ? '↑' : '↓'}</span>
                    )}
                  </div>
                </th>
                <th 
                  onClick={() => handleSort('harga_satuan')}
                  className="text-left px-6 py-4 text-xs font-semibold text-gray-600 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors"
                >
                  <div className="flex items-center gap-2">
                    Harga Satuan
                    {sortBy === 'harga_satuan' && (
                      <span>{sortOrder === 'asc' ? '↑' : '↓'}</span>
                    )}
                  </div>
                </th>
                <th 
                  onClick={() => handleSort('jumlah_harga')}
                  className="text-left px-6 py-4 text-xs font-semibold text-gray-600 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors"
                >
                  <div className="flex items-center gap-2">
                    Jumlah Harga
                    {sortBy === 'jumlah_harga' && (
                      <span>{sortOrder === 'asc' ? '↑' : '↓'}</span>
                    )}
                  </div>
                </th>
                <th 
                  onClick={() => handleSort('tanggal_update')}
                  className="text-left px-6 py-4 text-xs font-semibold text-gray-600 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors"
                >
                  <div className="flex items-center gap-2">
                    Last Update
                    {sortBy === 'tanggal_update' && (
                      <span>{sortOrder === 'asc' ? '↑' : '↓'}</span>
                    )}
                  </div>
                </th>
                <th className="text-right px-6 py-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {materials.map((material) => (
                  <tr key={material.id} className="hover:bg-gray-50 transition-colors">
                    {/* Material Info */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-gradient-to-br from-indigo-50 to-purple-50 flex items-center justify-center">
                          <Package size={20} className="text-indigo-600" />
                        </div>
                        <div>
                          <div className="font-semibold text-gray-900">{material.nama}</div>
                          <div className="text-xs text-gray-500 font-mono">{material.kode}</div>
                        </div>
                      </div>
                    </td>

                    {/* Kelompok */}
                    <td className="px-6 py-4">
                      <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium ${getKelompokColor(material.kelompok)}`}>
                        {material.kelompok || '-'}
                      </span>
                    </td>

                    {/* Koefisien */}
                    <td className="px-6 py-4">
                      <div className="text-sm font-medium text-gray-900">
                        {material.koefisien?.toFixed(2) || '-'}
                      </div>
                    </td>

                    {/* Harga Satuan */}
                    <td className="px-6 py-4">
                      <div>
                        <div className="text-sm font-semibold text-gray-900">
                          {formatPrice(material.harga_satuan, 'IDR')}
                        </div>
                        <div className="text-xs text-gray-500">per {material.satuan || 'unit'}</div>
                      </div>
                    </td>

                    {/* Jumlah Harga */}
                    <td className="px-6 py-4">
                      <div className="text-sm font-semibold text-indigo-600">
                        {formatPrice(material.jumlah_harga, 'IDR')}
                      </div>
                    </td>

                    {/* Last Update */}
                    <td className="px-6 py-4">
                      <div className="text-xs text-gray-600">
                        {material.tanggal_update ? new Date(material.tanggal_update).toLocaleDateString('id-ID') : '-'}
                      </div>
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button 
                          onClick={() => handleEdit(material)}
                          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                          title="Edit"
                        >
                          <Edit size={16} className="text-gray-600" />
                        </button>
                        <button 
                          onClick={() => handleDeleteClick(material.id)}
                          className="p-2 hover:bg-red-50 rounded-lg transition-colors"
                          title="Delete"
                        >
                          <Trash2 size={16} className="text-red-600" />
                        </button>
                      </div>
                    </td>
                  </tr>
              ))}
            </tbody>
          </table>

          {materials.length === 0 && (
            <div className="text-center py-12">
              <Package size={48} className="mx-auto text-gray-300 mb-3" />
              <p className="text-gray-500 font-medium">No materials found</p>
              <p className="text-sm text-gray-400 mt-1">Try adjusting your search or add a new material</p>
            </div>
          )}
        </div>

        {/* Pagination */}
        {materials.length > 0 && (
          <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200 bg-gray-50">
            <div className="text-sm text-gray-600">
              Showing {(page - 1) * limit + 1} to {Math.min(page * limit, total)} of {total} materials
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="p-2 rounded-lg border border-gray-300 hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft size={18} />
              </button>
              <div className="flex items-center gap-1">
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  let pageNum;
                  if (totalPages <= 5) {
                    pageNum = i + 1;
                  } else if (page <= 3) {
                    pageNum = i + 1;
                  } else if (page >= totalPages - 2) {
                    pageNum = totalPages - 4 + i;
                  } else {
                    pageNum = page - 2 + i;
                  }
                  return (
                    <button
                      key={i}
                      onClick={() => setPage(pageNum)}
                      className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                        page === pageNum
                          ? 'bg-indigo-600 text-white'
                          : 'hover:bg-gray-100 text-gray-700'
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
              </div>
              <button
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="p-2 rounded-lg border border-gray-300 hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Material Modal */}
      <MaterialModal
        isOpen={showModal}
        onClose={() => {
          setShowModal(false);
          setEditingMaterial(null);
        }}
        onSuccess={handleModalSuccess}
        material={editingMaterial}
      />

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={showDeleteModal}
        onClose={() => {
          setShowDeleteModal(false);
          setDeletingId(null);
        }}
        onConfirm={handleDeleteConfirm}
        title="Delete Material"
        message="Are you sure you want to delete this material? This action cannot be undone."
        confirmText="Yes, Delete"
        loading={deleting}
      />
    </div>
  );
}
