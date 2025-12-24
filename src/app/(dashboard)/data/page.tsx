import FileExplorer from '@/components/data/FileExplorer';
import { Upload } from 'lucide-react';

export default function DataPage() {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Data Management</h1>
          <p className="text-gray-600 mt-1">Kelola file dan data di NAS</p>
        </div>
        <button className="btn-primary flex items-center gap-2">
          <Upload size={20} />
          <span>Upload File</span>
        </button>
      </div>

      <FileExplorer />
    </div>
  );
}
