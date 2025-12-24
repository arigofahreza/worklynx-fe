'use client';

import { Calendar, MapPin } from 'lucide-react';

const upcomingEvents = [
  {
    id: 1,
    title: 'Team Meeting',
    date: '2025-12-24',
    time: '10:00',
    location: 'Meeting Room A',
  },
  {
    id: 2,
    title: 'Project Review',
    date: '2025-12-25',
    time: '14:00',
    location: 'Virtual',
  },
  {
    id: 3,
    title: 'Client Presentation',
    date: '2025-12-26',
    time: '09:00',
    location: 'Client Office',
  },
];

export default function UpcomingEvents() {
  return (
    <div className="card">
      <h2 className="text-xl font-bold text-gray-900 mb-4">Upcoming Events</h2>
      <div className="space-y-3">
        {upcomingEvents.map((event) => (
          <div
            key={event.id}
            className="p-4 border border-gray-200 rounded-lg hover:border-primary-300 transition-colors cursor-pointer"
          >
            <h3 className="font-medium text-gray-900 mb-2">{event.title}</h3>
            <div className="flex flex-col gap-2 text-sm text-gray-600">
              <div className="flex items-center gap-2">
                <Calendar size={14} />
                <span>{event.date} at {event.time}</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin size={14} />
                <span>{event.location}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
