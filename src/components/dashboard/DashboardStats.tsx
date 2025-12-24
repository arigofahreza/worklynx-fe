'use client';

import { CheckSquare, Clock, AlertCircle, TrendingUp } from 'lucide-react';

const stats = [
  {
    title: 'Total Tasks',
    value: '24',
    change: '+12%',
    icon: CheckSquare,
    color: 'text-primary-600',
    bg: 'bg-primary-50',
  },
  {
    title: 'In Progress',
    value: '8',
    change: '+5%',
    icon: Clock,
    color: 'text-yellow-600',
    bg: 'bg-yellow-50',
  },
  {
    title: 'Urgent',
    value: '3',
    change: '-2',
    icon: AlertCircle,
    color: 'text-red-600',
    bg: 'bg-red-50',
  },
  {
    title: 'Completed',
    value: '16',
    change: '+8%',
    icon: TrendingUp,
    color: 'text-green-600',
    bg: 'bg-green-50',
  },
];

export default function DashboardStats() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {stats.map((stat) => {
        const Icon = stat.icon;
        return (
          <div key={stat.title} className="card">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">{stat.title}</p>
                <h3 className="text-3xl font-bold text-gray-900">{stat.value}</h3>
                <p className="text-sm text-green-600 mt-2">{stat.change} dari bulan lalu</p>
              </div>
              <div className={`p-3 rounded-lg ${stat.bg}`}>
                <Icon size={24} className={stat.color} />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
