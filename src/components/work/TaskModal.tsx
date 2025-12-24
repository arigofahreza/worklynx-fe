'use client';

import { useState, useEffect } from 'react';
import { apiClient } from '@/lib/api';
import { X, Calendar, Clock, User, Folder, TrendingUp, Flag, Tag } from 'lucide-react';
import Dropdown from '@/components/ui/Dropdown';

interface Task {
  id?: number;
  title: string;
  description?: string;
  status: string;
  priority: string;
  progress?: number;
  due_date?: string;
  estimated_hours?: number;
  project_id?: number;
  assigned_to?: number;
  tags?: string[];
}

interface Project {
  id: number;
  name: string;
}

interface User {
  id: number;
  name: string;
  email: string;
}

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  task?: Task | null;
  defaultProjectId?: number | null;
}

export default function TaskModal({ isOpen, onClose, onSuccess, task, defaultProjectId }: Props) {
  const [formData, setFormData] = useState<Task>({
    title: '',
    description: '',
    status: 'todo',
    priority: 'medium',
    progress: 0,
    due_date: '',
    estimated_hours: 0,
    project_id: undefined,
    assigned_to: undefined,
    tags: [],
  });
  const [projects, setProjects] = useState<Project[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (isOpen) {
      fetchProjects();
      fetchUsers();
      
      if (task) {
        setFormData({
          title: task.title,
          description: task.description || '',
          status: task.status,
          priority: task.priority,
          progress: task.progress || 0,
          due_date: task.due_date || '',
          estimated_hours: task.estimated_hours || 0,
          project_id: task.project_id,
          assigned_to: task.assigned_to,
          tags: task.tags || [],
        });
      } else if (defaultProjectId) {
        // Set default project_id when creating new task
        setFormData(prev => ({
          ...prev,
          project_id: defaultProjectId,
        }));
      }
    }
  }, [isOpen, task, defaultProjectId]);

  const fetchProjects = async () => {
    try {
      const response = await apiClient.get('/projects/?limit=100');
      setProjects(response.data.data || []);
    } catch (error) {
      console.error('Error fetching projects:', error);
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await apiClient.get('/users/?limit=100');
      setUsers(response.data.data || []);
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.title.trim()) {
      newErrors.title = 'Title is required';
    }
    
    if (formData.progress !== undefined && (formData.progress < 0 || formData.progress > 100)) {
      newErrors.progress = 'Progress must be between 0 and 100';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validate()) return;

    try {
      setLoading(true);
      
      // Prepare payload
      const payload = {
        ...formData,
        progress: formData.progress || 0,
        estimated_hours: formData.estimated_hours || null,
        project_id: formData.project_id || null,
        assigned_to: formData.assigned_to || null,
        due_date: formData.due_date || null,
      };

      if (task?.id) {
        // Update existing task
        await apiClient.put(`/tasks/${task.id}`, payload);
      } else {
        // Create new task
        await apiClient.post('/tasks/', payload);
      }

      onSuccess();
      handleClose();
    } catch (error: any) {
      console.error('Error saving task:', error);
      
      if (error.response?.data?.detail) {
        const detail = error.response.data.detail;
        if (Array.isArray(detail)) {
          const newErrors: Record<string, string> = {};
          detail.forEach((err: any) => {
            const field = err.loc?.[1] || 'general';
            newErrors[field] = err.msg;
          });
          setErrors(newErrors);
        } else {
          alert('Error: ' + detail);
        }
      } else {
        alert('Failed to save task');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setFormData({
      title: '',
      description: '',
      status: 'todo',
      priority: 'medium',
      progress: 0,
      due_date: '',
      estimated_hours: 0,
      project_id: undefined,
      assigned_to: undefined,
      tags: [],
    });
    setErrors({});
    onClose();
  };

  const getPriorityColor = (priority: string) => {
    const colors = {
      urgent: 'bg-red-100 text-red-700 border-red-200',
      high: 'bg-orange-100 text-orange-700 border-orange-200',
      medium: 'bg-yellow-100 text-yellow-700 border-yellow-200',
      low: 'bg-green-100 text-green-700 border-green-200',
    };
    return colors[priority as keyof typeof colors] || colors.medium;
  };

  const getStatusColor = (status: string) => {
    const colors = {
      todo: 'bg-gray-100 text-gray-700',
      'in-progress': 'bg-blue-100 text-blue-700',
      review: 'bg-sky-100 text-sky-700',
      done: 'bg-green-100 text-green-700',
      blocked: 'bg-red-100 text-red-700',
    };
    return colors[status as keyof typeof colors] || colors.todo;
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-5xl w-full max-h-[130vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-primary to-blue-600 px-8 flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold text-white">
              {task ? 'Edit Task' : 'Create New Task'}
            </h2>
            <p className="text-black-100 text-xl font-bold">
              {task ? 'Update task details and track progress' : 'Add a new task to your workflow'}
            </p>
          </div>
          <button
            onClick={handleClose}
            className="p-2 hover:bg-white/20 rounded-lg transition-colors text-white"
          >
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto">
          <div className="grid grid-cols-3 gap-6 p-8">
            {/* Main Content - Left 2 columns */}
            <div className="col-span-2 space-y-6">
              {/* Task Title */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Task Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className={`w-full px-4 py-3 border-2 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary transition-all ${
                    errors.title ? 'border-red-500' : 'border-gray-200'
                  }`}
                  placeholder="e.g., Design landing page mockup"
                />
                {errors.title && (
                  <p className="text-red-500 text-sm mt-2 flex items-center gap-1">
                    <span className="font-medium">⚠</span> {errors.title}
                  </p>
                )}
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Description
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={6}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary transition-all resize-none"
                  placeholder="Describe the task in detail..."
                />
              </div>

              {/* Progress Section */}
              <div className="bg-gradient-to-br from-blue-50 to-sky-50 rounded-xl p-5 border border-blue-100">
                <div className="flex items-center justify-between mb-3">
                  <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                    <TrendingUp size={18} className="text-blue-600" />
                    Progress
                  </label>
                  <span className="text-2xl font-bold text-blue-600">
                    {formData.progress}%
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={formData.progress}
                  onChange={(e) => setFormData({ ...formData, progress: Number(e.target.value) })}
                  className="w-full h-3 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
                  style={{
                    background: `linear-gradient(to right, #0ea5e9 0%, #0ea5e9 ${formData.progress}%, #e5e7eb ${formData.progress}%, #e5e7eb 100%)`
                  }}
                />
                {errors.progress && (
                  <p className="text-red-500 text-sm mt-2">{errors.progress}</p>
                )}
              </div>

              {/* Status & Priority */}
              <div className="grid grid-cols-2 gap-4">
                <Dropdown
                  label="Status"
                  value={formData.status}
                  onChange={(value) => setFormData({ ...formData, status: value as string })}
                  options={[
                    { value: 'todo', label: 'To Do', icon: '📝' },
                    { value: 'in-progress', label: 'In Progress', icon: '⚡' },
                    { value: 'review', label: 'Review', icon: '👀' },
                    { value: 'done', label: 'Done', icon: '✅' },
                    { value: 'blocked', label: 'Blocked', icon: '🚫' },
                  ]}
                />

                <Dropdown
                  label="Priority"
                  icon={<Flag size={16} />}
                  value={formData.priority}
                  onChange={(value) => setFormData({ ...formData, priority: value as string })}
                  options={[
                    { value: 'low', label: 'Low', icon: '🟢' },
                    { value: 'medium', label: 'Medium', icon: '🟡' },
                    { value: 'high', label: 'High', icon: '🟠' },
                    { value: 'urgent', label: 'Urgent', icon: '🔴' },
                  ]}
                />
              </div>
            </div>

            {/* Sidebar - Right column */}
            <div className="space-y-4">
              <div className="bg-gray-50 rounded-xl p-5 space-y-4 border border-gray-200">
                <h3 className="font-semibold text-gray-900 text-sm uppercase tracking-wide">
                  Task Details
                </h3>

                {/* Project */}
                <Dropdown
                  label="Project"
                  icon={<Folder size={14} />}
                  value={formData.project_id || ''}
                  onChange={(value) => setFormData({ ...formData, project_id: value ? Number(value) : undefined })}
                  options={[
                    { value: '', label: 'No Project' },
                    ...projects.map((project) => ({
                      value: project.id,
                      label: project.name,
                    })),
                  ]}
                  disabled={!!defaultProjectId && !task}
                  className="text-xs"
                />

                {/* Assigned To */}
                <Dropdown
                  label="Assigned To"
                  icon={<User size={14} />}
                  value={formData.assigned_to || ''}
                  onChange={(value) => setFormData({ ...formData, assigned_to: value ? Number(value) : undefined })}
                  options={[
                    { value: '', label: 'Unassigned' },
                    ...users.map((user) => ({
                      value: user.id,
                      label: user.email,
                    })),
                  ]}
                  className="text-xs"
                />

                {/* Due Date */}
                <div>
                  <label className="text-xs font-medium text-gray-600 mb-2 flex items-center gap-2">
                    <Calendar size={14} />
                    Due Date
                  </label>
                  <input
                    type="date"
                    value={formData.due_date}
                    onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary transition-all text-sm"
                  />
                </div>

                {/* Estimated Hours */}
                <div>
                  <label className="text-xs font-medium text-gray-600 mb-2 flex items-center gap-2">
                    <Clock size={14} />
                    Estimated Hours
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.5"
                    value={formData.estimated_hours}
                    onChange={(e) => setFormData({ ...formData, estimated_hours: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary transition-all text-sm"
                    placeholder="0.0"
                  />
                </div>

                {/* Current Status Badge */}
                {task && (
                  <div className="pt-4 border-t border-gray-300">
                    <p className="text-xs font-medium text-gray-600 mb-2">Current Status</p>
                    <div className={`px-3 py-2 rounded-lg text-sm font-medium ${getStatusColor(formData.status)}`}>
                      {formData.status.replace('-', ' ').toUpperCase()}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="border-t border-gray-200 px-8 py-5 mt-[15vh] bg-gray-50 flex justify-between items-center">
            <button
              type="button"
              onClick={handleClose}
              className="px-6 py-2.5 text-gray-700 hover:bg-gray-200 rounded-xl transition-all font-medium"
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-8 py-2.5 bg-gradient-to-r from-primary to-blue-600 text-sky-700 rounded-xl hover:shadow-lg hover:scale-105 transition-all font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={loading}
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Saving...
                </span>
              ) : (
                task ? '✓ Update Task' : '+ Create Task'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
