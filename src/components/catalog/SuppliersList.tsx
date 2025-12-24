'use client';

import { useState, useEffect } from 'react';
import { apiClient } from '@/lib/api';
import {
  Building2,
  Search,
  Plus,
  Edit,
  Trash2,
  Filter,
  Download,
  ChevronLeft,
  ChevronRight,
  MoreVertical,
  Mail,
  Phone,
  MapPin,
  X
} from 'lucide-react';
import SupplierModal from './SupplierModal';
import DeleteConfirmModal from '../work/DeleteConfirmModal';

interface Supplier {
  id: number;
  kode: string;
  kelompok?: string;
  nama_supplier: string;
  alamat?: string;
  nomor_telepon?: string;
  email?: string;
  pic?: string;
  hp?: string;
  tanggal_update?: string;
  created_at: string;
}

export default function SuppliersList() {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const limit = 10;
  const [showModal, setShowModal] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [filters, setFilters] = useState({ kelompok: '', pic: '' });
  const [tempFilters, setTempFilters] = useState({ kelompok: '', pic: '' });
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
    fetchSuppliers();
  }, [page, debouncedSearch, filters, sortBy, sortOrder]);

  const handleEdit = (supplier: Supplier) => {
    setEditingSupplier(supplier);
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
      await apiClient.delete(`/catalog/suppliers/${deletingId}`);
      setShowDeleteModal(false);
      setDeletingId(null);
      fetchSuppliers();
    } catch (error) {
      console.error('Error deleting supplier:', error);
      alert('Gagal menghapus supplier');
    } finally {
      setDeleting(false);
    }
  };

  const handleModalSuccess = () => {
    setShowModal(false);
    setEditingSupplier(null);
    fetchSuppliers();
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
    const colors: Record<string, string> = {
      'MEP': 'bg-blue-100 text-blue-700',
      'STRUKTUR': 'bg-green-100 text-green-700',
      'ARSITEKTUR': 'bg-purple-100 text-purple-700',
      'FINISHING': 'bg-orange-100 text-orange-700',
    };
    return colors[kelompok?.toUpperCase() || ''] || 'bg-gray-100 text-gray-700';
  };

  const fetchSuppliers = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
        ...(debouncedSearch && { search: debouncedSearch }),
        ...(filters.kelompok && { kelompok: filters.kelompok }),
        ...(filters.pic && { pic: filters.pic }),
        ...(sortBy && { sort_by: sortBy }),
        ...(sortOrder && { sort_order: sortOrder }),
      });

      const response = await apiClient.get(`/catalog/suppliers?${params}`);
      setSuppliers(response.data.data || []);
      setTotal(response.data.meta?.total || 0);
      setTotalPages(response.data.meta?.total_pages || 1);
    } catch (error) {
      console.error('Error fetching suppliers:', error);
    } finally {
      setLoading(false);
    }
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
            placeholder="Search suppliers by name or code..."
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
              {(filters.kelompok || filters.pic) && (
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
                      <Filter size={16} className="text-blue-600" />
                      Filter Suppliers
                    </h3>
                  </div>
                  <div className="p-4 space-y-4">
                    {/* Kelompok Filter */}
                    <div>
                      <label className="text-xs font-medium text-gray-700 mb-1.5 block">
                        Kelompok
                      </label>
                      <select
                        value={tempFilters.kelompok}
                        onChange={(e) => setTempFilters({ ...tempFilters, kelompok: e.target.value })}
                        className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                      >
                        <option value="">All</option>
                        <option value="MEP">MEP</option>
                        <option value="STRUKTUR">STRUKTUR</option>
                        <option value="ARSITEKTUR">ARSITEKTUR</option>
                        <option value="FINISHING">FINISHING</option>
                      </select>
                    </div>

                    {/* PIC Filter */}
                    <div>
                      <label className="text-xs font-medium text-gray-700 mb-1.5 block">
                        PIC (Person In Charge)
                      </label>
                      <input
                        type="text"
                        value={tempFilters.pic}
                        onChange={(e) => setTempFilters({ ...tempFilters, pic: e.target.value })}
                        placeholder="Search by PIC name"
                        className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                      />
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="p-4 border-t border-gray-200 flex gap-2">
                    <button
                      onClick={() => {
                        setTempFilters({ kelompok: '', pic: '' });
                        setFilters({ kelompok: '', pic: '' });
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
                      className="flex-1 px-3 py-2 text-sm bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-lg hover:shadow-lg font-medium transition-all"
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
              setEditingSupplier(null);
              setShowModal(true);
            }}
            className="px-4 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:shadow-lg transition-all flex items-center gap-2 text-sm font-medium"
          >
            <Plus size={18} />
            Add Supplier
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
                  onClick={() => handleSort('nama_supplier')}
                  className="text-left px-6 py-4 text-xs font-semibold text-gray-600 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors"
                >
                  <div className="flex items-center gap-2">
                    Supplier
                    {sortBy === 'nama_supplier' && (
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
                <th className="text-left px-6 py-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Contact
                </th>
                <th className="text-left px-6 py-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  PIC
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
              {suppliers.map((supplier) => (
                <tr key={supplier.id} className="hover:bg-gray-50 transition-colors">
                  {/* Supplier Info */}
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-gradient-to-br from-blue-50 to-cyan-50 flex items-center justify-center">
                        <Building2 size={20} className="text-blue-600" />
                      </div>
                      <div>
                        <div className="font-semibold text-gray-900">{supplier.nama_supplier}</div>
                        <div className="text-xs text-gray-500 font-mono">{supplier.kode}</div>
                      </div>
                    </div>
                  </td>

                  {/* Kelompok */}
                  <td className="px-6 py-4">
                    <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium ${getKelompokColor(supplier.kelompok)}`}>
                      {supplier.kelompok || '-'}
                    </span>
                  </td>

                  {/* Contact */}
                  <td className="px-6 py-4">
                    <div className="space-y-1">
                      {supplier.email && (
                        <div className="flex items-center gap-1.5 text-sm text-gray-700">
                          <Mail size={14} className="text-gray-400" />
                          <span className="truncate max-w-[200px]">{supplier.email}</span>
                        </div>
                      )}
                      {supplier.nomor_telepon && (
                        <div className="flex items-center gap-1.5 text-sm text-gray-700">
                          <Phone size={14} className="text-gray-400" />
                          <span>{supplier.nomor_telepon}</span>
                        </div>
                      )}
                      {!supplier.email && !supplier.nomor_telepon && (
                        <span className="text-sm text-gray-400">-</span>
                      )}
                    </div>
                  </td>

                  {/* PIC */}
                  <td className="px-6 py-4">
                    <div className="space-y-1">
                      {supplier.pic && (
                        <div className="text-sm text-gray-900">{supplier.pic}</div>
                      )}
                      {supplier.hp && (
                        <div className="text-xs text-gray-500">{supplier.hp}</div>
                      )}
                      {!supplier.pic && !supplier.hp && (
                        <span className="text-sm text-gray-400">-</span>
                      )}
                    </div>
                  </td>

                  {/* Last Update */}
                  <td className="px-6 py-4">
                    <div className="text-xs text-gray-600">
                      {supplier.tanggal_update ? new Date(supplier.tanggal_update).toLocaleDateString('id-ID') : '-'}
                    </div>
                  </td>

                  {/* Actions */}
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <button 
                        onClick={() => handleEdit(supplier)}
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                        title="Edit"
                      >
                        <Edit size={16} className="text-gray-600" />
                      </button>
                      <button 
                        onClick={() => handleDeleteClick(supplier.id)}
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

          {suppliers.length === 0 && (
            <div className="text-center py-12">
              <Building2 size={48} className="mx-auto text-gray-300 mb-3" />
              <p className="text-gray-500 font-medium">No suppliers found</p>
              <p className="text-sm text-gray-400 mt-1">Try adjusting your search or add a new supplier</p>
            </div>
          )}
        </div>

        {/* Pagination */}
        {suppliers.length > 0 && (
          <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200 bg-gray-50">
            <div className="text-sm text-gray-600">
              Showing {(page - 1) * limit + 1} to {Math.min(page * limit, total)} of {total} suppliers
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

      {/* Supplier Modal */}
      <SupplierModal
        isOpen={showModal}
        onClose={() => {
          setShowModal(false);
          setEditingSupplier(null);
        }}
        onSuccess={handleModalSuccess}
        supplier={editingSupplier}
      />

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={showDeleteModal}
        onClose={() => {
          setShowDeleteModal(false);
          setDeletingId(null);
        }}
        onConfirm={handleDeleteConfirm}
        title="Delete Supplier"
        message="Are you sure you want to delete this supplier? This action cannot be undone."
        confirmText="Yes, Delete"
        loading={deleting}
      />


    </div>
  );
}
