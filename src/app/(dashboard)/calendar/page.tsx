import CalendarView from '@/components/calendar/CalendarView';

export default function CalendarPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Calendar</h1>
        <p className="text-gray-600 mt-1">Jadwal dan event terintegrasi dengan Google Calendar</p>
      </div>

      <CalendarView />
    </div>
  );
}
