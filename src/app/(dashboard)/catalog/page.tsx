import CatalogTabs from '@/components/catalog/CatalogTabs';
import { Plus } from 'lucide-react';

export default function CatalogPage() {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Catalog Management</h1>
          <p className="text-gray-600 mt-1">Kelola material dan supplier</p>
        </div>
      </div>

      <CatalogTabs />
    </div>
  );
}
