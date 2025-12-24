'use client';

export default function ActivitySummary() {
  const activities = [
    { user: 'John Doe', action: 'completed task', item: 'Design landing page', time: '2 hours ago' },
    { user: 'Jane Smith', action: 'created project', item: 'Mobile App Redesign', time: '4 hours ago' },
    { user: 'Mike Johnson', action: 'uploaded file', item: 'Q4 Report.pdf', time: '5 hours ago' },
    { user: 'Sarah Wilson', action: 'commented on', item: 'API Integration', time: '6 hours ago' },
  ];

  return (
    <div className="card">
      <h2 className="text-xl font-bold text-gray-900 mb-4">Recent Activity</h2>
      <div className="space-y-4">
        {activities.map((activity, index) => (
          <div key={index} className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-primary-600 font-medium text-sm flex-shrink-0">
              {activity.user.charAt(0)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm text-gray-900">
                <span className="font-medium">{activity.user}</span>
                {' '}{activity.action}{' '}
                <span className="font-medium">{activity.item}</span>
              </p>
              <p className="text-xs text-gray-500 mt-1">{activity.time}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
