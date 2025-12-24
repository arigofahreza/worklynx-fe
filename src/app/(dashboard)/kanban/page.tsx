import KanbanBoard from '@/components/kanban/KanbanBoard';

export default function KanbanPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Kanban Board</h1>
        <p className="text-gray-600 mt-1">Visualisasi task dengan drag & drop</p>
      </div>

      <KanbanBoard />
    </div>
  );
}
