'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Calendar as CalendarIcon,
  Clock,
  MapPin,
  X,
  Edit,
  Trash2,
  Users,
} from 'lucide-react';
import {
  initGoogleCalendar,
  fetchCalendarEvents,
  type LocalEvent,
} from '@/lib/googleCalendar';
import { apiClient } from '@/lib/api';

type ViewMode = 'month' | 'week' | 'day';

export default function CalendarView() {
  const { data: session, status } = useSession();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<ViewMode>('month');
  const [events, setEvents] = useState<LocalEvent[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<LocalEvent | null>(null);
  const [loading, setLoading] = useState(false);
  const [isGoogleInitialized, setIsGoogleInitialized] = useState(false);
  const [showAddEventModal, setShowAddEventModal] = useState(false);
  const [showEditEventModal, setShowEditEventModal] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);

  // Initialize Google Calendar API with Google access token from session
  useEffect(() => {
    const init = async () => {
      if (status === 'authenticated' && session?.googleAccessToken) {
        try {
          await initGoogleCalendar();
          
          // Set the Google access token for Calendar API calls
          if (window.gapi?.client) {
            window.gapi.client.setToken({
              access_token: session.googleAccessToken as string,
            });
            console.log('✅ Google Calendar API initialized with Google access token');
            setIsGoogleInitialized(true);
          } else {
            console.error('❌ gapi.client not available');
          }
        } catch (error) {
          console.error('Error initializing Google Calendar:', error);
        }
      }
    };

    init();
  }, [status, session?.googleAccessToken]);

  // Load events from Google Calendar
  const loadEvents = async () => {
    if (!session?.googleAccessToken) {
      console.warn('No Google access token available');
      return;
    }
    
    try {
      setLoading(true);
      
      // Ensure Google token is set before fetching
      if (window.gapi?.client) {
        window.gapi.client.setToken({
          access_token: session.googleAccessToken as string,
        });
      }
      
      const startOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
      const endOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
      const calendarEvents = await fetchCalendarEvents(startOfMonth, endOfMonth);
      setEvents(calendarEvents);
    } catch (error: any) {
      console.error('Error loading events:', error);
      console.error('Error details:', error.result || error.message || error);
    } finally {
      setLoading(false);
    }
  };

  // Reload events when date changes
  useEffect(() => {
    if (isGoogleInitialized && session?.accessToken) {
      loadEvents();
    }
  }, [currentDate, isGoogleInitialized, session]);

  // Navigation functions
  const goToPrevious = () => {
    const newDate = new Date(currentDate);
    if (viewMode === 'month') {
      newDate.setMonth(newDate.getMonth() - 1);
    } else if (viewMode === 'week') {
      newDate.setDate(newDate.getDate() - 7);
    } else {
      newDate.setDate(newDate.getDate() - 1);
    }
    setCurrentDate(newDate);
  };

  const goToNext = () => {
    const newDate = new Date(currentDate);
    if (viewMode === 'month') {
      newDate.setMonth(newDate.getMonth() + 1);
    } else if (viewMode === 'week') {
      newDate.setDate(newDate.getDate() + 7);
    } else {
      newDate.setDate(newDate.getDate() + 1);
    }
    setCurrentDate(newDate);
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  // Get calendar title based on view mode
  const getCalendarTitle = () => {
    const monthNames = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];

    if (viewMode === 'month') {
      return `${monthNames[currentDate.getMonth()]} ${currentDate.getFullYear()}`;
    } else if (viewMode === 'week') {
      const startOfWeek = new Date(currentDate);
      startOfWeek.setDate(currentDate.getDate() - currentDate.getDay());
      const endOfWeek = new Date(startOfWeek);
      endOfWeek.setDate(startOfWeek.getDate() + 6);
      return `${monthNames[startOfWeek.getMonth()]} ${startOfWeek.getDate()} - ${monthNames[endOfWeek.getMonth()]} ${endOfWeek.getDate()}, ${currentDate.getFullYear()}`;
    } else {
      return `${monthNames[currentDate.getMonth()]} ${currentDate.getDate()}, ${currentDate.getFullYear()}`;
    }
  };

  // Get events for a specific date
  const getEventsForDate = (date: Date): LocalEvent[] => {
    return events.filter(event => {
      const eventDate = new Date(event.start);
      return eventDate.toDateString() === date.toDateString();
    });
  };

  // Render month view
  const renderMonthView = () => {
    const firstDay = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
    const lastDay = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days = [];
    const today = new Date();

    // Previous month's days
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(<div key={`empty-${i}`} className="h-24 bg-gray-50 border border-gray-200" />);
    }

    // Current month's days
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
      const isToday = date.toDateString() === today.toDateString();
      const dayEvents = getEventsForDate(date);

      days.push(
        <div
          key={day}
          className={`h-24 border border-gray-200 p-2 overflow-hidden hover:bg-gray-50 transition-colors ${
            isToday ? 'bg-blue-50 border-blue-300' : 'bg-white'
          }`}
        >
          <div className={`text-sm font-semibold mb-1 ${isToday ? 'text-blue-600' : 'text-gray-700'}`}>
            {day}
          </div>
          <div className="space-y-1">
            {dayEvents.slice(0, 2).map(event => (
              <button
                key={event.id}
                onClick={() => setSelectedEvent(event)}
                className="w-full text-left text-xs px-2 py-1 rounded truncate transition-all hover:shadow-md"
                style={{ backgroundColor: event.color || '#3b82f6', color: 'white' }}
              >
                {event.title}
              </button>
            ))}
            {dayEvents.length > 2 && (
              <div className="text-xs text-gray-500 px-2">
                +{dayEvents.length - 2} more
              </div>
            )}
          </div>
        </div>
      );
    }

    return (
      <div className="grid grid-cols-7 gap-0">
        {/* Day headers */}
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
          <div key={day} className="bg-gray-100 border border-gray-300 p-2 text-center font-semibold text-sm text-gray-700">
            {day}
          </div>
        ))}
        {/* Calendar days */}
        {days}
      </div>
    );
  };

  // Render week view
  const renderWeekView = () => {
    const startOfWeek = new Date(currentDate);
    startOfWeek.setDate(currentDate.getDate() - currentDate.getDay());

    const weekDays = [];
    const today = new Date();

    for (let i = 0; i < 7; i++) {
      const date = new Date(startOfWeek);
      date.setDate(startOfWeek.getDate() + i);
      const isToday = date.toDateString() === today.toDateString();
      const dayEvents = getEventsForDate(date);

      weekDays.push(
        <div key={i} className={`flex-1 border-r border-gray-200 last:border-r-0 ${isToday ? 'bg-blue-50' : ''}`}>
          <div className={`p-3 border-b border-gray-200 text-center ${isToday ? 'bg-blue-100' : 'bg-gray-50'}`}>
            <div className="text-xs text-gray-600">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][i]}
            </div>
            <div className={`text-lg font-bold ${isToday ? 'text-blue-600' : 'text-gray-900'}`}>
              {date.getDate()}
            </div>
          </div>
          <div className="p-2 space-y-2 min-h-[400px]">
            {dayEvents.map(event => (
              <button
                key={event.id}
                onClick={() => setSelectedEvent(event)}
                className="w-full text-left p-2 rounded-lg shadow-sm hover:shadow-md transition-all"
                style={{ backgroundColor: event.color || '#3b82f6', color: 'white' }}
              >
                <div className="font-semibold text-sm">{event.title}</div>
                <div className="text-xs opacity-90">
                  {event.start.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                </div>
              </button>
            ))}
          </div>
        </div>
      );
    }

    return <div className="flex border-t border-gray-200">{weekDays}</div>;
  };

  // Render day view
  const renderDayView = () => {
    const dayEvents = getEventsForDate(currentDate);
    const today = new Date();
    const isToday = currentDate.toDateString() === today.toDateString();

    return (
      <div className="border-t border-gray-200">
        <div className={`p-4 border-b border-gray-200 ${isToday ? 'bg-blue-50' : 'bg-gray-50'}`}>
          <h3 className={`text-xl font-bold ${isToday ? 'text-blue-600' : 'text-gray-900'}`}>
            {currentDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
          </h3>
        </div>
        <div className="p-4 space-y-3">
          {dayEvents.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <CalendarIcon size={48} className="mx-auto mb-3 text-gray-300" />
              <p>No events scheduled for this day</p>
            </div>
          ) : (
            dayEvents.map(event => (
              <button
                key={event.id}
                onClick={() => setSelectedEvent(event)}
                className="w-full text-left p-4 rounded-xl shadow-sm hover:shadow-md transition-all border border-gray-200"
                style={{ borderLeftWidth: '4px', borderLeftColor: event.color || '#3b82f6' }}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="font-semibold text-gray-900">{event.title}</h4>
                    {event.description && (
                      <p className="text-sm text-gray-600 mt-1">{event.description}</p>
                    )}
                    <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                      <div className="flex items-center gap-1">
                        <Clock size={14} />
                        {event.start.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                        {' - '}
                        {event.end.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                      </div>
                      {event.location && (
                        <div className="flex items-center gap-1">
                          <MapPin size={14} />
                          {event.location}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </button>
            ))
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-200">
      {/* Header */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-4">
            <h2 className="text-2xl font-bold text-gray-900">{getCalendarTitle()}</h2>
            {loading && (
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-blue-500 border-t-transparent" />
                Loading...
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between flex-wrap gap-4">
          {/* Navigation */}
          <div className="flex items-center gap-2">
            <button
              onClick={goToPrevious}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ChevronLeft size={20} />
            </button>
            <div className="relative">
              <button
                onClick={() => setShowDatePicker(!showDatePicker)}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium text-sm flex items-center gap-2"
              >
                <CalendarIcon size={16} />
                Today
              </button>
              
              {/* Date Picker Popup */}
              {showDatePicker && (
                <>
                  <div 
                    className="fixed inset-0 z-40" 
                    onClick={() => setShowDatePicker(false)}
                  />
                  <div className="absolute left-0 top-full mt-2 bg-white rounded-xl shadow-2xl border border-gray-200 z-50 p-4 w-72">
                    <DatePickerCalendar 
                      selectedDate={currentDate}
                      onSelectDate={(date) => {
                        setCurrentDate(date);
                        setShowDatePicker(false);
                      }}
                    />
                  </div>
                </>
              )}
            </div>
            <button
              onClick={goToNext}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ChevronRight size={20} />
            </button>
          </div>

          {/* View Mode Selector */}
          <div className="flex bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setViewMode('month')}
              className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
                viewMode === 'month' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Month
            </button>
            <button
              onClick={() => setViewMode('week')}
              className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
                viewMode === 'week' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Week
            </button>
            <button
              onClick={() => setViewMode('day')}
              className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
                viewMode === 'day' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Day
            </button>
          </div>

          {/* Add Event Button */}
          {isGoogleInitialized && session?.accessToken && (
            <button
              onClick={() => setShowAddEventModal(true)}
              className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg hover:shadow-lg transition-all text-sm font-medium"
            >
              <Plus size={18} />
              Add Event
            </button>
          )}
        </div>
      </div>

      {/* Calendar Content */}
      <div className="p-6">
        {status === 'loading' ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent mx-auto mb-4" />
            <p className="text-gray-600">Loading session...</p>
          </div>
        ) : status === 'unauthenticated' ? (
          <div className="text-center py-12">
            <CalendarIcon size={64} className="mx-auto mb-4 text-gray-300" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Sign in Required</h3>
            <p className="text-gray-600 mb-6">Please sign in to view your Google Calendar events</p>
            <a
              href="/auth/signin"
              className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:shadow-lg transition-all font-medium"
            >
              Sign in
            </a>
          </div>
        ) : !session?.accessToken ? (
          <div className="text-center py-12">
            <CalendarIcon size={64} className="mx-auto mb-4 text-orange-300" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Calendar Permission Required</h3>
            <p className="text-gray-600 mb-4">
              Please sign out and sign in again to grant Google Calendar permissions.
            </p>
            <p className="text-sm text-gray-500 mb-6">
              We recently updated the app to integrate with Google Calendar. 
              You need to re-authenticate to allow calendar access.
            </p>
            <Link
              href="/api/auth/signout"
              className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-orange-600 to-red-600 text-white rounded-lg hover:shadow-lg transition-all font-medium"
            >
              Sign Out & Re-authenticate
            </Link>
          </div>
        ) : !isGoogleInitialized ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent mx-auto mb-4" />
            <p className="text-gray-600">Initializing Google Calendar...</p>
            <p className="text-sm text-gray-400 mt-2">This may take a few seconds</p>
          </div>
        ) : (
          <>
            {viewMode === 'month' && renderMonthView()}
            {viewMode === 'week' && renderWeekView()}
            {viewMode === 'day' && renderDayView()}
          </>
        )}
      </div>

      {/* Event Detail Modal */}
      {selectedEvent && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg">
            <div 
              className="px-6 py-4 flex items-center justify-between rounded-t-2xl"
              style={{ backgroundColor: selectedEvent.color || '#3b82f6' }}
            >
              <h3 className="text-xl font-bold text-white">{selectedEvent.title}</h3>
              <button
                onClick={() => setSelectedEvent(null)}
                className="text-white/80 hover:text-white hover:bg-white/20 rounded-lg p-2 transition-all"
              >
                <X size={20} />
              </button>
            </div>
            <div className="p-6 space-y-4">
              {selectedEvent.description && (
                <div>
                  <h4 className="text-sm font-semibold text-gray-700 mb-1">Description</h4>
                  <p className="text-gray-600">{selectedEvent.description}</p>
                </div>
              )}
              <div>
                <h4 className="text-sm font-semibold text-gray-700 mb-2">Time</h4>
                <div className="flex items-center gap-2 text-gray-600">
                  <Clock size={18} />
                  <span>
                    {selectedEvent.start.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-gray-600 mt-1 ml-6">
                  {selectedEvent.start.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                  {' - '}
                  {selectedEvent.end.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
              {selectedEvent.location && (
                <div>
                  <h4 className="text-sm font-semibold text-gray-700 mb-2">Location</h4>
                  <div className="flex items-center gap-2 text-gray-600">
                    <MapPin size={18} />
                    <span>{selectedEvent.location}</span>
                  </div>
                </div>
              )}
              {selectedEvent.isGoogleEvent && (
                <div className="pt-4 border-t border-gray-200">
                  <p className="text-xs text-gray-500 flex items-center gap-2">
                    <CalendarIcon size={14} />
                    This event is synced with Google Calendar
                  </p>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex gap-3 pt-4 border-t border-gray-200">
                <button
                  onClick={() => {
                    setShowEditEventModal(true);
                  }}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                >
                  <Edit size={18} />
                  Edit Event
                </button>
                <button
                  onClick={() => setSelectedEvent(null)}
                  className="px-4 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Event Modal */}
      {showAddEventModal && (
        <AddEventModal
          onClose={() => setShowAddEventModal(false)}
          onSuccess={() => {
            setShowAddEventModal(false);
            loadEvents();
          }}
          initialDate={currentDate}
        />
      )}

      {/* Edit Event Modal */}
      {showEditEventModal && selectedEvent && (
        <EditEventModal
          event={selectedEvent}
          onClose={() => {
            setShowEditEventModal(false);
          }}
          onSuccess={() => {
            setShowEditEventModal(false);
            setSelectedEvent(null);
            loadEvents();
          }}
        />
      )}
    </div>
  );
}

// Date Picker Calendar Component
interface DatePickerCalendarProps {
  selectedDate: Date;
  onSelectDate: (date: Date) => void;
}

function DatePickerCalendar({ selectedDate, onSelectDate }: DatePickerCalendarProps) {
  const [displayDate, setDisplayDate] = useState(selectedDate);
  
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const firstDay = new Date(displayDate.getFullYear(), displayDate.getMonth(), 1);
  const lastDay = new Date(displayDate.getFullYear(), displayDate.getMonth() + 1, 0);
  const daysInMonth = lastDay.getDate();
  const startingDayOfWeek = firstDay.getDay();

  const days = [];
  const today = new Date();

  // Previous month's days
  for (let i = 0; i < startingDayOfWeek; i++) {
    days.push(<div key={`empty-${i}`} className="w-8 h-8" />);
  }

  // Current month's days
  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(displayDate.getFullYear(), displayDate.getMonth(), day);
    const isToday = date.toDateString() === today.toDateString();
    const isSelected = date.toDateString() === selectedDate.toDateString();

    days.push(
      <button
        key={day}
        onClick={() => onSelectDate(date)}
        className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${
          isSelected
            ? 'bg-blue-600 text-white'
            : isToday
            ? 'bg-blue-100 text-blue-600'
            : 'hover:bg-gray-100 text-gray-700'
        }`}
      >
        {day}
      </button>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <button
          onClick={() => setDisplayDate(new Date(displayDate.getFullYear(), displayDate.getMonth() - 1))}
          className="p-1 hover:bg-gray-100 rounded"
        >
          <ChevronLeft size={16} />
        </button>
        <div className="text-sm font-semibold text-gray-900">
          {monthNames[displayDate.getMonth()]} {displayDate.getFullYear()}
        </div>
        <button
          onClick={() => setDisplayDate(new Date(displayDate.getFullYear(), displayDate.getMonth() + 1))}
          className="p-1 hover:bg-gray-100 rounded"
        >
          <ChevronRight size={16} />
        </button>
      </div>
      <div className="grid grid-cols-7 gap-1 mb-2">
        {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(day => (
          <div key={day} className="w-8 h-6 text-xs font-medium text-gray-500 flex items-center justify-center">
            {day}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {days}
      </div>
    </div>
  );
}

// Add Event Modal Component
interface AddEventModalProps {
  onClose: () => void;
  onSuccess: () => void;
  initialDate: Date;
}

interface Member {
  id: number;
  email: string;
  name: string;
  position?: string;
  department?: string;
}

function AddEventModal({ onClose, onSuccess, initialDate }: AddEventModalProps) {
  const { data: session } = useSession();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [startDate, setStartDate] = useState(initialDate.toISOString().split('T')[0]);
  const [startTime, setStartTime] = useState('09:00');
  const [endDate, setEndDate] = useState(initialDate.toISOString().split('T')[0]);
  const [endTime, setEndTime] = useState('10:00');
  const [allDay, setAllDay] = useState(false);
  const [saving, setSaving] = useState(false);
  const [guests, setGuests] = useState<string[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [showGuestDropdown, setShowGuestDropdown] = useState(false);
  const [guestSearch, setGuestSearch] = useState('');

  useEffect(() => {
    fetchMembers();
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest('.guest-dropdown-container')) {
        setShowGuestDropdown(false);
      }
    };

    if (showGuestDropdown) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [showGuestDropdown]);

  const fetchMembers = async () => {
    try {
      const response = await apiClient.get('/users/?limit=100');
      setMembers(response.data.data || []);
    } catch (error) {
      console.error('Error fetching members:', error);
    }
  };

  const filteredMembers = members.filter(member =>
    !guests.includes(member.email) &&
    (member.name.toLowerCase().includes(guestSearch.toLowerCase()) ||
     member.email.toLowerCase().includes(guestSearch.toLowerCase()))
  );

  const addGuest = (email: string) => {
    if (!guests.includes(email)) {
      setGuests([...guests, email]);
    }
    setGuestSearch('');
    setShowGuestDropdown(false);
  };

  const removeGuest = (email: string) => {
    setGuests(guests.filter(g => g !== email));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!title.trim()) {
      alert('Please enter event title');
      return;
    }

    try {
      setSaving(true);

      // Ensure Google token is set
      if (window.gapi?.client && session?.googleAccessToken) {
        window.gapi.client.setToken({
          access_token: session.googleAccessToken as string,
        });
      }

      const start = allDay 
        ? new Date(startDate)
        : new Date(`${startDate}T${startTime}`);
      
      const end = allDay 
        ? new Date(endDate)
        : new Date(`${endDate}T${endTime}`);

      // Import createCalendarEvent
      const { createCalendarEvent } = await import('@/lib/googleCalendar');
      
      await createCalendarEvent({
        title,
        description,
        location,
        start,
        end,
        allDay,
        attendees: guests.map(email => ({ email })),
      });

      onSuccess();
    } catch (error) {
      console.error('Error creating event:', error);
      alert('Failed to create event. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="bg-gradient-to-r from-green-600 to-emerald-600 px-6 py-4 flex items-center justify-between rounded-t-2xl sticky top-0">
          <h3 className="text-xl font-bold text-white flex items-center gap-2">
            <Plus size={20} />
            Add New Event
          </h3>
          <button
            onClick={onClose}
            className="text-white/80 hover:text-white hover:bg-white/20 rounded-lg p-2 transition-all"
          >
            <X size={20} />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Title */}
          <div>
            <label className="text-sm font-medium text-gray-700 mb-1.5 block">
              Event Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter event title"
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all"
              required
            />
          </div>

          {/* All Day Toggle */}
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="allDay"
              checked={allDay}
              onChange={(e) => setAllDay(e.target.checked)}
              className="w-4 h-4 text-green-600 rounded focus:ring-green-500"
            />
            <label htmlFor="allDay" className="text-sm font-medium text-gray-700 cursor-pointer">
              All day event
            </label>
          </div>

          {/* Date and Time */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1.5 block">
                Start Date
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all"
                required
              />
            </div>
            {!allDay && (
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1.5 block">
                  Start Time
                </label>
                <input
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all"
                  required
                />
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1.5 block">
                End Date
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all"
                required
              />
            </div>
            {!allDay && (
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1.5 block">
                  End Time
                </label>
                <input
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all"
                  required
                />
              </div>
            )}
          </div>

          {/* Location */}
          <div>
            <label className="text-sm font-medium text-gray-700 mb-1.5 block">
              Location
            </label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Add location (optional)"
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all"
            />
          </div>

          {/* Description */}
          <div>
            <label className="text-sm font-medium text-gray-700 mb-1.5 block">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add description (optional)"
              rows={3}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all resize-none"
            />
          </div>

          {/* Add Guests */}
          <div>
            <label className="text-sm font-medium text-gray-700 mb-1.5 block flex items-center gap-2">
              <Users size={16} />
              Add Guests
            </label>
            <div className="relative guest-dropdown-container">
              <input
                type="text"
                value={guestSearch}
                onChange={(e) => {
                  setGuestSearch(e.target.value);
                  setShowGuestDropdown(true);
                }}
                onFocus={() => setShowGuestDropdown(true)}
                placeholder="Search members by name or email..."
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all"
              />
              
              {/* Guest Dropdown */}
              {showGuestDropdown && guestSearch && filteredMembers.length > 0 && (
                <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                  {filteredMembers.slice(0, 5).map((member) => (
                    <button
                      key={member.id}
                      type="button"
                      onClick={() => addGuest(member.email)}
                      className="w-full px-4 py-3 text-left hover:bg-gray-50 border-b border-gray-100 last:border-b-0 transition-colors"
                    >
                      <div className="font-medium text-gray-900">{member.name}</div>
                      <div className="text-sm text-gray-600">{member.email}</div>
                      {member.position && (
                        <div className="text-xs text-gray-500 mt-0.5">{member.position}</div>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Selected Guests */}
            {guests.length > 0 && (
              <div className="mt-3 space-y-2">
                <div className="text-xs font-medium text-gray-600 uppercase">
                  {guests.length} Guest{guests.length > 1 ? 's' : ''} Added
                </div>
                <div className="flex flex-wrap gap-2">
                  {guests.map((email) => {
                    const member = members.find(m => m.email === email);
                    return (
                      <div
                        key={email}
                        className="inline-flex items-center gap-2 px-3 py-1.5 bg-green-50 text-green-700 rounded-full text-sm"
                      >
                        <span className="font-medium">
                          {member?.name || email}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeGuest(email)}
                          className="hover:bg-green-100 rounded-full p-0.5 transition-colors"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium transition-all disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 px-4 py-2.5 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg hover:shadow-lg font-medium transition-all disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {saving ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                  Creating...
                </>
              ) : (
                'Create Event'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// Edit Event Modal Component
interface EditEventModalProps {
  event: LocalEvent;
  onClose: () => void;
  onSuccess: () => void;
}

function EditEventModal({ event, onClose, onSuccess }: EditEventModalProps) {
  const { data: session } = useSession();
  const [title, setTitle] = useState(event.title || '');
  const [description, setDescription] = useState(event.description || '');
  const [location, setLocation] = useState(event.location || '');
  const [startDate, setStartDate] = useState(
    event.start.toISOString().split('T')[0]
  );
  const [startTime, setStartTime] = useState(
    event.start.toTimeString().slice(0, 5)
  );
  const [endDate, setEndDate] = useState(
    event.end.toISOString().split('T')[0]
  );
  const [endTime, setEndTime] = useState(
    event.end.toTimeString().slice(0, 5)
  );
  const [allDay, setAllDay] = useState(event.allDay || false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!title.trim()) {
      alert('Please enter event title');
      return;
    }

    try {
      setSaving(true);

      // Ensure Google token is set
      if (window.gapi?.client && session?.googleAccessToken) {
        window.gapi.client.setToken({
          access_token: session.googleAccessToken as string,
        });
      }

      const start = allDay 
        ? new Date(startDate)
        : new Date(`${startDate}T${startTime}`);
      
      const end = allDay 
        ? new Date(endDate)
        : new Date(`${endDate}T${endTime}`);

      // Import updateCalendarEvent
      const { updateCalendarEvent } = await import('@/lib/googleCalendar');
      
      await updateCalendarEvent(
        event.googleEventId || event.id,
        {
          title,
          description,
          location,
          start,
          end,
          allDay,
        }
      );

      onSuccess();
    } catch (error) {
      console.error('Error updating event:', error);
      alert('Failed to update event. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this event?')) {
      return;
    }

    try {
      setDeleting(true);

      // Ensure Google token is set
      if (window.gapi?.client && session?.googleAccessToken) {
        window.gapi.client.setToken({
          access_token: session.googleAccessToken as string,
        });
      }

      // Import deleteCalendarEvent
      const { deleteCalendarEvent } = await import('@/lib/googleCalendar');
      
      await deleteCalendarEvent(event.googleEventId || event.id);

      onSuccess();
    } catch (error) {
      console.error('Error deleting event:', error);
      alert('Failed to delete event. Please try again.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="bg-gradient-to-r from-blue-600 to-sky-600 px-6 py-4 flex items-center justify-between rounded-t-2xl sticky top-0">
          <h3 className="text-xl font-bold text-white flex items-center gap-2">
            <Edit size={20} />
            Edit Event
          </h3>
          <button
            onClick={onClose}
            className="text-white/80 hover:text-white hover:bg-white/20 rounded-lg p-2 transition-all"
          >
            <X size={20} />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Title */}
          <div>
            <label className="text-sm font-medium text-gray-700 mb-1.5 block">
              Event Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter event title"
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
              required
            />
          </div>

          {/* All Day Toggle */}
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="editAllDay"
              checked={allDay}
              onChange={(e) => setAllDay(e.target.checked)}
              className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
            />
            <label htmlFor="editAllDay" className="text-sm font-medium text-gray-700 cursor-pointer">
              All day event
            </label>
          </div>

          {/* Date and Time */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1.5 block">
                Start Date
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                required
              />
            </div>
            {!allDay && (
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1.5 block">
                  Start Time
                </label>
                <input
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                  required
                />
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1.5 block">
                End Date
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                required
              />
            </div>
            {!allDay && (
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1.5 block">
                  End Time
                </label>
                <input
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                  required
                />
              </div>
            )}
          </div>

          {/* Location */}
          <div>
            <label className="text-sm font-medium text-gray-700 mb-1.5 block">
              Location
            </label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Add location (optional)"
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
            />
          </div>

          {/* Description */}
          <div>
            <label className="text-sm font-medium text-gray-700 mb-1.5 block">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add description (optional)"
              rows={3}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all resize-none"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={handleDelete}
              disabled={saving || deleting}
              className="px-4 py-2.5 bg-red-600 text-white rounded-lg hover:bg-red-700 font-medium transition-all disabled:opacity-50 flex items-center gap-2"
            >
              {deleting ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                  Deleting...
                </>
              ) : (
                <>
                  <Trash2 size={16} />
                  Delete
                </>
              )}
            </button>
            <div className="flex-1 flex gap-3">
              <button
                type="button"
                onClick={onClose}
                disabled={saving || deleting}
                className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium transition-all disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving || deleting}
                className="flex-1 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-sky-600 text-white rounded-lg hover:shadow-lg font-medium transition-all disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {saving ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                    Updating...
                  </>
                ) : (
                  'Update Event'
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
