// Google Calendar API utilities

// Types
export interface CalendarEvent {
  id: string;
  summary: string;
  description?: string;
  start: {
    dateTime?: string;
    date?: string;
    timeZone?: string;
  };
  end: {
    dateTime?: string;
    date?: string;
    timeZone?: string;
  };
  location?: string;
  attendees?: Array<{
    email: string;
    displayName?: string;
    responseStatus?: string;
  }>;
  colorId?: string;
  status?: string;
  htmlLink?: string;
}

export interface LocalEvent {
  id: string;
  title: string;
  description?: string;
  start: Date;
  end: Date;
  location?: string;
  color?: string;
  isGoogleEvent?: boolean;
  googleEventId?: string;
  allDay?: boolean;
  attendees?: Array<{
    email: string;
    displayName?: string;
    responseStatus?: string;
  }>;
}

// Constants
const GOOGLE_API_KEY = process.env.NEXT_PUBLIC_GOOGLE_API_KEY;
const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

// Initialize Google API client
export const initGoogleCalendar = () => {
  return new Promise<void>((resolve, reject) => {
    if (typeof window === 'undefined') {
      reject(new Error('Window is not defined'));
      return;
    }

    // Check if already loaded
    if (window.gapi?.client) {
      resolve();
      return;
    }

    // Load Google API script
    const script = document.createElement('script');
    script.src = 'https://apis.google.com/js/api.js';
    script.onload = () => {
      window.gapi.load('client', async () => {
        try {
          await window.gapi.client.init({
            apiKey: GOOGLE_API_KEY,
            clientId: GOOGLE_CLIENT_ID,
            discoveryDocs: ['https://www.googleapis.com/discovery/v1/apis/calendar/v3/rest'],
          });
          resolve();
        } catch (error) {
          reject(error);
        }
      });
    };
    script.onerror = reject;
    document.body.appendChild(script);
  });
};

// Fetch calendar events
export const fetchCalendarEvents = async (
  timeMin: Date,
  timeMax: Date,
  calendarId: string = 'primary'
): Promise<LocalEvent[]> => {
  if (typeof window === 'undefined' || !window.gapi?.client?.calendar) {
    throw new Error('Google Calendar API not initialized');
  }

  try {
    console.log('Fetching calendar events with params:', {
      calendarId,
      timeMin: timeMin.toISOString(),
      timeMax: timeMax.toISOString(),
    });

    const response = await window.gapi.client.calendar.events.list({
      calendarId: calendarId,
      timeMin: timeMin.toISOString(),
      timeMax: timeMax.toISOString(),
      showDeleted: false,
      singleEvents: true,
      orderBy: 'startTime',
    });

    console.log('API Response:', response);
    
    const events = response.result.items || [];
    console.log('Events found:', events.length);
    
    return events.map((event: CalendarEvent) => convertToLocalEvent(event));
  } catch (error: any) {
    console.error('Error fetching calendar events:', {
      message: error.message,
      result: error.result,
      status: error.status,
      statusText: error.statusText,
      body: error.body,
    });
    throw error;
  }
};

// Convert Google Calendar event to local event format
export const convertToLocalEvent = (event: CalendarEvent): LocalEvent => {
  const start = event.start.dateTime 
    ? new Date(event.start.dateTime) 
    : new Date(event.start.date!);
  
  const end = event.end.dateTime 
    ? new Date(event.end.dateTime) 
    : new Date(event.end.date!);

  return {
    id: event.id,
    title: event.summary || 'Untitled Event',
    description: event.description,
    start,
    end,
    location: event.location,
    color: getColorFromColorId(event.colorId),
    isGoogleEvent: true,
    googleEventId: event.id,
    allDay: !event.start.dateTime,
  };
};

// Create calendar event
export const createCalendarEvent = async (
  event: Partial<LocalEvent>,
  calendarId: string = 'primary'
): Promise<CalendarEvent> => {
  if (typeof window === 'undefined' || !window.gapi?.client?.calendar) {
    throw new Error('Google Calendar API not initialized');
  }

  const googleEvent: Partial<CalendarEvent> = {
    summary: event.title,
    description: event.description,
    location: event.location,
    start: event.allDay
      ? { date: event.start?.toISOString().split('T')[0] }
      : { dateTime: event.start?.toISOString(), timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone },
    end: event.allDay
      ? { date: event.end?.toISOString().split('T')[0] }
      : { dateTime: event.end?.toISOString(), timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone },
    attendees: event.attendees || [],
  };

  const response = await window.gapi.client.calendar.events.insert({
    calendarId: calendarId,
    resource: googleEvent,
    sendUpdates: 'all', // Send email invitations to all attendees
  });

  return response.result;
};

// Update calendar event
export const updateCalendarEvent = async (
  eventId: string,
  updates: Partial<LocalEvent>,
  calendarId: string = 'primary'
): Promise<CalendarEvent> => {
  if (typeof window === 'undefined' || !window.gapi?.client?.calendar) {
    throw new Error('Google Calendar API not initialized');
  }

  const googleEvent: Partial<CalendarEvent> = {
    summary: updates.title,
    description: updates.description,
    location: updates.location,
  };

  if (updates.start) {
    googleEvent.start = updates.allDay
      ? { date: updates.start.toISOString().split('T')[0] }
      : { dateTime: updates.start.toISOString(), timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone };
  }

  if (updates.end) {
    googleEvent.end = updates.allDay
      ? { date: updates.end.toISOString().split('T')[0] }
      : { dateTime: updates.end.toISOString(), timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone };
  }

  const response = await window.gapi.client.calendar.events.patch({
    calendarId: calendarId,
    eventId: eventId,
    resource: googleEvent,
  });

  return response.result;
};

// Delete calendar event
export const deleteCalendarEvent = async (
  eventId: string,
  calendarId: string = 'primary'
): Promise<void> => {
  if (typeof window === 'undefined' || !window.gapi?.client?.calendar) {
    throw new Error('Google Calendar API not initialized');
  }

  await window.gapi.client.calendar.events.delete({
    calendarId: calendarId,
    eventId: eventId,
  });
};

// Get color from Google Calendar color ID
const getColorFromColorId = (colorId?: string): string => {
  const colors: Record<string, string> = {
    '1': '#a4bdfc', // Lavender
    '2': '#7ae7bf', // Sage
    '3': '#dbadff', // Grape
    '4': '#ff887c', // Flamingo
    '5': '#fbd75b', // Banana
    '6': '#ffb878', // Tangerine
    '7': '#46d6db', // Peacock
    '8': '#e1e1e1', // Graphite
    '9': '#5484ed', // Blueberry
    '10': '#51b749', // Basil
    '11': '#dc2127', // Tomato
  };
  return colorId ? colors[colorId] || '#3b82f6' : '#3b82f6';
};

// TypeScript declarations for Google API
declare global {
  interface Window {
    gapi: {
      load: (api: string, callback: () => void) => void;
      client: {
        init: (config: any) => Promise<void>;
        setToken: (token: { access_token: string }) => void;
        calendar?: {
          events: {
            list: (params: any) => Promise<any>;
            insert: (params: any) => Promise<any>;
            patch: (params: any) => Promise<any>;
            delete: (params: any) => Promise<any>;
          };
        };
      };
    };
  }
}
