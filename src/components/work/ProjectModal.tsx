'use client';

import { useState, useEffect } from 'react';
import { apiClient } from '@/lib/api';
import { X, Folder, Calendar, User } from 'lucide-react';
import Dropdown from '@/components/ui/Dropdown';

interface Project {
  id?: number;
  name: string;
  code?: string;
  description?: string;
  status?: string;
  priority?: string;
  start_date?: string;
  end_date?: string;
  budget?: number;
  spent?: number;
  created_by?: number;
}

interface User {
  id: number;
  name: string;
}

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  project?: Project | null;
}

export default function ProjectModal({ isOpen, onClose, onSuccess, project }: Props) {
  const [formData, setFormData] = useState<Project>({
    name: '',
    code: '',
    description: '',
    status: 'active',
    priority: 'medium',
    start_date: '',
    end_date: '',
    budget: 0,
    spent: 0,
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (isOpen && project) {
      setFormData({
        name: project.name,
        code: project.code || '',
        description: project.description || '',
        status: project.status || 'active',
        priority: project.priority || 'medium',
        start_date: project.start_date || '',
        end_date: project.end_date || '',
        budget: project.budget || 0,
        spent: project.spent || 0,
      });
    }
  }, [isOpen, project]);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.name.trim()) {
      newErrors.name = 'Project name is required';
    }

    if (!formData.code?.trim()) {
      newErrors.code = 'Project code is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validate()) return;

    try {
      setLoading(true);
      
      const payload = {
        ...formData,
        budget: formData.budget || null,
        spent: formData.spent || null,
        start_date: formData.start_date || null,
        end_date: formData.end_date || null,
      };

      if (project?.id) {
        await apiClient.put(`/projects/${project.id}`, payload);
      } else {
        await apiClient.post('/projects/', payload);
      }

      onSuccess();
      handleClose();
    } catch (error: any) {
      console.error('Error saving project:', error);
      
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
        alert('Failed to save project');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setFormData({
      name: '',
      code: '',
      description: '',
      status: 'active',
      priority: 'medium',
      start_date: '',
      end_date: '',
      budget: 0,
      spent: 0,
    });
    setErrors({});
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-sky-500 to-blue-600 px-8 py-6 flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold text-white flex items-center gap-2">
              <Folder size={28} />
              {project ? 'Edit Project' : 'Create New Project'}
            </h2>
            <p className="text-sky-100 text-sm mt-1">
              {project ? 'Update project details' : 'Add a new project to your workspace'}
            </p>
          </div>
          <button
            onClick={handleClose}
            className="p-2 hover:bg-white/20 rounded-lg transition-colors text-white"
          >
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-8">
          <div className="space-y-6">
            {/* Project Name & Code */}
            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Project Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className={`w-full px-4 py-3 border-2 rounded-xl focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-all ${
                    errors.name ? 'border-red-500' : 'border-gray-200'
                  }`}
                  placeholder="e.g., Website Redesign"
                />
                {errors.name && (
                  <p className="text-red-500 text-sm mt-2 flex items-center gap-1">
                    <span className="font-medium">⚠</span> {errors.name}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Project Code <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                  className={`w-full px-4 py-3 border-2 rounded-xl focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-all uppercase ${
                    errors.code ? 'border-red-500' : 'border-gray-200'
                  }`}
                  placeholder="e.g., WEB-2025"
                  disabled={!!project}
                />
                {errors.code && (
                  <p className="text-red-500 text-sm mt-2 flex items-center gap-1">
                    <span className="font-medium">⚠</span> {errors.code}
                  </p>
                )}
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Description
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={4}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-all resize-none"
                placeholder="Describe your project..."
              />
            </div>

            <div className="grid grid-cols-2 gap-6">
              {/* Status */}
              <Dropdown
                label="Status"
                value={formData.status || 'active'}
                onChange={(value) => setFormData({ ...formData, status: value as string })}
                options={[
                  { value: 'active', label: 'Active', icon: '🚀' },
                  { value: 'on-hold', label: 'On Hold', icon: '⏸️' },
                  { value: 'completed', label: 'Completed', icon: '✅' },
                  { value: 'archived', label: 'Archived', icon: '📦' },
                ]}
              />

              {/* Priority */}
              <Dropdown
                label="Priority"
                value={formData.priority || 'medium'}
                onChange={(value) => setFormData({ ...formData, priority: value as string })}
                options={[
                  { value: 'low', label: 'Low', icon: '🟢' },
                  { value: 'medium', label: 'Medium', icon: '🟡' },
                  { value: 'high', label: 'High', icon: '🟠' },
                  { value: 'urgent', label: 'Urgent', icon: '🔴' },
                ]}
              />
            </div>

            <div className="grid grid-cols-2 gap-6">
              {/* Start Date */}
              <div>
                <label className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                  <Calendar size={16} />
                  Start Date
                </label>
                <input
                  type="date"
                  value={formData.start_date}
                  onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-all"
                />
              </div>

              {/* End Date */}
              <div>
                <label className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                  <Calendar size={16} />
                  End Date
                </label>
                <input
                  type="date"
                  value={formData.end_date}
                  onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-all"
                />
              </div>
            </div>

            {/* Budget & Spent */}
            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Budget (IDR)
                </label>
                <input
                  type="number"
                  min="0"
                  value={formData.budget}
                  onChange={(e) => setFormData({ ...formData, budget: Number(e.target.value) })}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-all"
                  placeholder="0"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Spent (IDR)
                </label>
                <input
                  type="number"
                  min="0"
                  value={formData.spent}
                  onChange={(e) => setFormData({ ...formData, spent: Number(e.target.value) })}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-all"
                  placeholder="0"
                />
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="border-t border-gray-200 pt-6 mt-8 flex justify-end gap-3">
            <button
              type="button"
              onClick={handleClose}
              className="px-6 py-2.5 text-gray-700 hover:bg-gray-100 rounded-xl transition-all font-medium"
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-8 py-2.5 bg-gradient-to-r from-sky-500 to-blue-600 text-white rounded-xl hover:shadow-lg hover:scale-105 transition-all font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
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
                project ? '✓ Update Project' : '+ Create Project'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
