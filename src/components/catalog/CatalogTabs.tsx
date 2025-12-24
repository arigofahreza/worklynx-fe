'use client';

import { useState } from 'react';
import { Package, Building2 } from 'lucide-react';
import MaterialsList from './MaterialsList';
import SuppliersList from './SuppliersList';

export default function CatalogTabs() {
  const [activeTab, setActiveTab] = useState<'materials' | 'suppliers'>('materials');

  return (
    <div className="space-y-6">
      {/* Tabs Header */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="flex gap-0 border-b border-gray-200">
          <button
            onClick={() => setActiveTab('materials')}
            className={`flex-1 px-6 py-4 font-semibold transition-all relative flex items-center justify-center gap-2 ${
              activeTab === 'materials'
                ? 'text-blue-600 bg-blue-50'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
            }`}
          >
            <Package size={20} />
            Materials
            {activeTab === 'materials' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-blue-600 to-sky-600"></div>
            )}
          </button>
          <button
            onClick={() => setActiveTab('suppliers')}
            className={`flex-1 px-6 py-4 font-semibold transition-all relative flex items-center justify-center gap-2 ${
              activeTab === 'suppliers'
                ? 'text-blue-600 bg-blue-50'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
            }`}
          >
            <Building2 size={20} />
            Suppliers
            {activeTab === 'suppliers' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-blue-600 to-sky-600"></div>
            )}
          </button>
        </div>
      </div>

      {/* Tab Content */}
      <div>
        {activeTab === 'materials' ? <MaterialsList /> : <SuppliersList />}
      </div>
    </div>
  );
}
