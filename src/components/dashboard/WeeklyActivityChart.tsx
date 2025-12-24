'use client';

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

const data = [
  { name: 'Mon', completed: 4, created: 2 },
  { name: 'Tue', completed: 3, created: 5 },
  { name: 'Wed', completed: 5, created: 3 },
  { name: 'Thu', completed: 2, created: 4 },
  { name: 'Fri', completed: 6, created: 3 },
  { name: 'Sat', completed: 1, created: 1 },
  { name: 'Sun', completed: 0, created: 2 },
];

export default function WeeklyActivityChart() {
  return (
    <div className="card">
      <h2 className="text-xl font-bold text-gray-900 mb-4">Weekly Activity</h2>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Bar dataKey="completed" fill="#10b981" name="Completed" />
          <Bar dataKey="created" fill="#3b82f6" name="Created" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
