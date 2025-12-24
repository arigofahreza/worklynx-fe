'use client';

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

const data = [
  { month: 'Jan', tasks: 12, hours: 45 },
  { month: 'Feb', tasks: 19, hours: 52 },
  { month: 'Mar', tasks: 15, hours: 48 },
  { month: 'Apr', tasks: 22, hours: 58 },
  { month: 'May', tasks: 28, hours: 65 },
  { month: 'Jun', tasks: 24, hours: 60 },
];

export default function ProductivityTrendChart() {
  return (
    <div className="card">
      <h2 className="text-xl font-bold text-gray-900 mb-4">Productivity Trend</h2>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="month" />
          <YAxis yAxisId="left" />
          <YAxis yAxisId="right" orientation="right" />
          <Tooltip />
          <Legend />
          <Line
            yAxisId="left"
            type="monotone"
            dataKey="tasks"
            stroke="#3b82f6"
            strokeWidth={2}
            name="Tasks Completed"
          />
          <Line
            yAxisId="right"
            type="monotone"
            dataKey="hours"
            stroke="#10b981"
            strokeWidth={2}
            name="Hours Worked"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
