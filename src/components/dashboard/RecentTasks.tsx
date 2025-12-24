'use client';

import { Clock, User } from 'lucide-react';

const recentTasks = [
  {
    id: 1,
    title: 'Design landing page',
    project: 'Website Redesign',
    priority: 'high',
    dueDate: '2025-12-25',
    assignee: 'John Doe',
  },
  {
    id: 2,
    title: 'Update API documentation',
    project: 'Backend API',
    priority: 'medium',
    dueDate: '2025-12-26',
    assignee: 'Jane Smith',
  },
  {
    id: 3,
    title: 'Fix mobile responsive',
    project: 'Mobile App',
    priority: 'urgent',
    dueDate: '2025-12-24',
    assignee: 'Mike Johnson',
  },
];

const priorityColors = {
  urgent: 'bg-red-100 text-red-700',
  high: 'bg-orange-100 text-orange-700',
  medium: 'bg-yellow-100 text-yellow-700',
  low: 'bg-green-100 text-green-700',
};

export default function RecentTasks() {
  return (
    <div className="card">
      <h2 className="text-xl font-bold text-gray-900 mb-4">Recent Tasks</h2>
      <div className="space-y-3">
        {recentTasks.map((task) => (
          <div
            key={task.id}
            className="p-4 border border-gray-200 rounded-lg hover:border-primary-300 transition-colors cursor-pointer"
          >
            <div className="flex items-start justify-between mb-2">
              <h3 className="font-medium text-gray-900">{task.title}</h3>
              <span className={`text-xs px-2 py-1 rounded-full ${priorityColors[task.priority as keyof typeof priorityColors]}`}>
                {task.priority}
              </span>
            </div>
            <p className="text-sm text-gray-600 mb-3">{task.project}</p>
            <div className="flex items-center gap-4 text-sm text-gray-500">
              <div className="flex items-center gap-1">
                <Clock size={14} />
                <span>{task.dueDate}</span>
              </div>
              <div className="flex items-center gap-1">
                <User size={14} />
                <span>{task.assignee}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
