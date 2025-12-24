export interface Task {
  id: number;
  title: string;
  description?: string;
  status: 'todo' | 'in-progress' | 'review' | 'done';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  dueDate?: string;
  assignedTo?: User;
  project?: Project;
  createdAt: string;
  updatedAt: string;
}

export interface Project {
  id: number;
  name: string;
  description?: string;
  status: 'active' | 'on-hold' | 'completed';
  startDate?: string;
  endDate?: string;
  members?: User[];
  createdAt: string;
  updatedAt: string;
}

export interface User {
  id: number;
  name: string;
  email: string;
  role: 'admin' | 'manager' | 'staff';
  avatar?: string;
}

export interface Material {
  id: number;
  name: string;
  code: string;
  description?: string;
  unit: string;
  price?: number;
  supplier?: Supplier;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Supplier {
  id: number;
  name: string;
  code: string;
  contact?: string;
  email?: string;
  phone?: string;
  address?: string;
  isActive: boolean;
  materials?: Material[];
  createdAt: string;
  updatedAt: string;
}

export interface CalendarEvent {
  id: number;
  title: string;
  description?: string;
  start: Date;
  end: Date;
  allDay?: boolean;
  googleEventId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface FileItem {
  id: number;
  name: string;
  type: 'file' | 'folder';
  size?: number;
  path: string;
  mimeType?: string;
  parentFolder?: number;
  createdAt: string;
  updatedAt: string;
}
