'use client';

export default function KanbanBoard() {
  const columns = ['To Do', 'In Progress', 'Review', 'Done'];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {columns.map((column) => (
        <div key={column} className="card bg-gray-50">
          <h3 className="font-semibold text-gray-900 mb-4">{column}</h3>
          <div className="space-y-3">
            <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
              <p className="text-sm">Sample task - drag & drop akan diimplementasikan</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
