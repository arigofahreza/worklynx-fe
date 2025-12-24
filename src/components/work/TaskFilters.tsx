'use client';

import { useState, useEffect } from 'react';
import { apiClient } from '@/lib/api';
import { Search } from 'lucide-react';
import Dropdown from '@/components/ui/Dropdown';

interface Project {
  id: number;
  name: string;
}

interface Props {
  onFilterChange: (filters: any) => void;
}

export default function TaskFilters({ onFilterChange }: Props) {
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('');
  const [project, setProject] = useState('');
  const [search, setSearch] = useState('');
  const [projects, setProjects] = useState<Project[]>([]);

  useEffect(() => {
    fetchProjects();
  }, []);

  useEffect(() => {
    // Debounce search
    const timer = setTimeout(() => {
      onFilterChange({ status, priority, project, search });
    }, 500);

    return () => clearTimeout(timer);
  }, [status, priority, project, search]);

  const fetchProjects = async () => {
    try {
      const response = await apiClient.get('/projects/?limit=100');
      setProjects(response.data.data || []);
    } catch (error) {
      console.error('Error fetching projects:', error);
    }
  };

  const handleReset = () => {
    setStatus('');
    setPriority('');
    setProject('');
    setSearch('');
  };

  return (
    <div className="card">
      <div className="flex flex-wrap gap-4">
        {/* Search */}
        <div className="flex-1 min-w-[200px]">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search tasks..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input pl-10"
            />
          </div>
        </div>

        {/* Status Filter */}
        <Dropdown
          value={status}
          onChange={(value) => setStatus(value as string)}
          options={[
            { value: '', label: 'All Status' },
            { value: 'todo', label: 'To Do', icon: '📝' },
            { value: 'in-progress', label: 'In Progress', icon: '⚡' },
            { value: 'review', label: 'Review', icon: '👀' },
            { value: 'done', label: 'Done', icon: '✅' },
            { value: 'blocked', label: 'Blocked', icon: '🚫' },
          ]}
          placeholder="All Status"
          className="w-48"
        />

        {/* Priority Filter */}
        <Dropdown
          value={priority}
          onChange={(value) => setPriority(value as string)}
          options={[
            { value: '', label: 'All Priority' },
            { value: 'urgent', label: 'Urgent', icon: '🔴' },
            { value: 'high', label: 'High', icon: '🟠' },
            { value: 'medium', label: 'Medium', icon: '🟡' },
            { value: 'low', label: 'Low', icon: '🟢' },
          ]}
          placeholder="All Priority"
          className="w-48"
        />

        {/* Project Filter */}
        <Dropdown
          value={project}
          onChange={(value) => setProject(value as string)}
          options={[
            { value: '', label: 'All Projects' },
            ...projects.map((proj) => ({
              value: proj.id.toString(),
              label: proj.name,
            })),
          ]}
          placeholder="All Projects"
          className="w-48"
        />

        {/* Reset Button */}
        {(status || priority || project || search) && (
          <button
            onClick={handleReset}
            className="px-4 py-2 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
          >
            Reset Filters
          </button>
        )}
      </div>
    </div>
  );
}
