'use client';

import { useState, useEffect } from 'react';
import { apiClient } from '@/lib/api';
import TaskList from '@/components/work/TaskList';
import KanbanBoard from '@/components/work/KanbanBoard';
import TaskModal from '@/components/work/TaskModal';
import ProjectModal from '@/components/work/ProjectModal';
import Dropdown from '@/components/ui/Dropdown';
import { 
  Plus, 
  Folder, 
  ChevronDown, 
  ChevronRight,
  FolderOpen,
  Inbox,
  Settings,
  MoreVertical,
  LayoutList,
  LayoutGrid
} from 'lucide-react';

type ViewMode = 'list' | 'kanban';

interface Project {
  id: number;
  name: string;
  code: string;
  status?: string;
  task_count?: number;
}

export default function WorkPage() {
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<number | null>(null);
  const [expandedProjects, setExpandedProjects] = useState<Set<number>>(new Set());
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [filters, setFilters] = useState({
    status: '',
    priority: '',
    search: ''
  });

  useEffect(() => {
    fetchProjects();
  }, [refreshTrigger]);

  const fetchProjects = async () => {
    try {
      const response = await apiClient.get('/projects/?limit=100');
      const projectsList = response.data.data || [];
      setProjects(projectsList);
      
      // Auto-select first project if none selected
      if (!selectedProjectId && projectsList.length > 0) {
        setSelectedProjectId(projectsList[0].id);
      }
    } catch (error) {
      console.error('Error fetching projects:', error);
    }
  };

  const handleTaskCreated = () => {
    setRefreshTrigger(prev => prev + 1);
    setIsTaskModalOpen(false);
  };

  const handleProjectCreated = () => {
    setRefreshTrigger(prev => prev + 1);
    setIsProjectModalOpen(false);
  };

  const toggleProjectExpand = (projectId: number) => {
    const newExpanded = new Set(expandedProjects);
    if (newExpanded.has(projectId)) {
      newExpanded.delete(projectId);
    } else {
      newExpanded.add(projectId);
    }
    setExpandedProjects(newExpanded);
  };

  const getProjectStatusColor = (status?: string) => {
    switch (status) {
      case 'active': return 'bg-green-500';
      case 'on-hold': return 'bg-yellow-500';
      case 'completed': return 'bg-blue-500';
      case 'archived': return 'bg-gray-500';
      default: return 'bg-gray-400';
    }
  };

  const selectedProject = projects.find(p => p.id === selectedProjectId);

  return (
    <div className="flex h-full gap-6">
      {/* Sidebar */}
      <div className="w-80 bg-white rounded-2xl shadow-lg border border-gray-200 flex flex-col h-full overflow-hidden">
        {/* Sidebar Header */}
        <div className="bg-gradient-to-r from-blue-600 to-sky-400 p-6 text-white">
          <h2 className="text-xl font-bold mb-1">Projects</h2>
          <p className="text-blue-100 text-sm">Select to view tasks</p>
        </div>

        {/* New Project Button */}
        <div className="p-4 border-b border-gray-200">
          <button
            onClick={() => setIsProjectModalOpen(true)}
            className="w-full bg-gradient-to-r from-blue-600 to-sky-400 hover:from-blue-800 hover:to-sky-600 text-white px-4 py-3 rounded-xl flex items-center justify-center gap-2 transition-all font-semibold shadow-md hover:shadow-lg"
          >
            <Plus size={20} />
            <span>New Project</span>
          </button>
        </div>

        {/* Project List */}
        <div className="flex-1 overflow-y-auto">
          {/* All Tasks */}
          <div
            onClick={() => setSelectedProjectId(null)}
            className={`px-4 py-3 cursor-pointer transition-all border-b border-gray-100 ${
              selectedProjectId === null
                ? 'bg-blue-50 border-l-4 border-l-sky-600'
                : 'hover:bg-gray-50'
            }`}
          >
            <div className="flex items-center gap-3">
              <Inbox size={20} className={selectedProjectId === null ? 'text-blue-600' : 'text-gray-400'} />
              <div className="flex-1">
                <p className={`font-semibold ${selectedProjectId === null ? 'text-blue-900' : 'text-gray-700'}`}>
                  All Tasks
                </p>
                <p className="text-xs text-gray-500">View all tasks</p>
              </div>
            </div>
          </div>

          {/* Projects */}
          {projects.map((project) => (
            <div key={project.id} className="border-b border-gray-100">
              <div
                onClick={() => setSelectedProjectId(project.id)}
                className={`px-4 py-3 cursor-pointer transition-all ${
                  selectedProjectId === project.id
                    ? 'bg-blue-50 border-l-4 border-l-sky-600'
                    : 'hover:bg-gray-50'
                }`}
              >
                <div className="flex items-center gap-3">
                  {selectedProjectId === project.id ? (
                    <FolderOpen size={20} className="text-blue-600" />
                  ) : (
                    <Folder size={20} className="text-gray-400" />
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className={`font-semibold truncate ${
                        selectedProjectId === project.id ? 'text-blue-900' : 'text-gray-700'
                      }`}>
                        {project.name}
                      </p>
                      <span className={`w-2 h-2 rounded-full flex-shrink-0 ${getProjectStatusColor(project.status)}`} />
                    </div>
                    <div className="flex items-center justify-between mt-1">
                      <p className="text-xs text-gray-500">{project.code}</p>
                      {project.task_count !== undefined && (
                        <span className="text-xs bg-gray-200 text-gray-700 px-2 py-0.5 rounded-full">
                          {project.task_count} tasks
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}

          {projects.length === 0 && (
            <div className="p-8 text-center">
              <Folder size={48} className="mx-auto mb-3 text-gray-300" />
              <p className="text-gray-500 text-sm mb-4">No projects yet</p>
              <button
                onClick={() => setIsProjectModalOpen(true)}
                className="text-blue-600 hover:text-sky-700 text-sm font-medium"
              >
                Create your first project
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        {/* Content Header */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6 mb-6 flex-shrink-0">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                {selectedProject ? selectedProject.name : 'All Tasks'}
              </h1>
              <p className="text-gray-600">
                {selectedProject 
                  ? `${selectedProject.code} • ${selectedProject.status || 'Active'}`
                  : 'View and manage all your tasks'}
              </p>
            </div>
            <div className="flex items-center gap-3">
              {/* View Switcher */}
              <div className="flex bg-gray-100 rounded-lg p-1">
                <button
                  onClick={() => setViewMode('list')}
                  className={`px-4 py-2 rounded-md flex items-center gap-2 transition-all font-medium ${
                    viewMode === 'list'
                      ? 'bg-white text-sky-600 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <LayoutList size={18} />
                  <span>List</span>
                </button>
                <button
                  onClick={() => setViewMode('kanban')}
                  className={`px-4 py-2 rounded-md flex items-center gap-2 transition-all font-medium ${
                    viewMode === 'kanban'
                      ? 'bg-white text-sky-600 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <LayoutGrid size={18} />
                  <span>Kanban</span>
                </button>
              </div>

              <button
                onClick={() => setIsTaskModalOpen(true)}
                className="bg-gradient-to-r from-blue-600 to-sky-400 hover:from-blue-800 hover:to-sky-600 text-white px-6 py-3 rounded-xl flex items-center gap-2 transition-all hover:scale-105 font-semibold shadow-lg"
              >
                <Plus size={20} />
                <span>New Task</span>
              </button>
            </div>
          </div>

          {/* Quick Filters - Only show for list view or if not filtering by status in kanban */}
          {viewMode === 'list' && (
            <div className="flex gap-3">
              <Dropdown
                value={filters.status}
                onChange={(value) => setFilters({ ...filters, status: value as string })}
                options={[
                  { value: '', label: 'All Status' },
                  { value: 'todo', label: 'To Do' },
                  { value: 'in-progress', label: 'In Progress' },
                  { value: 'review', label: 'Review' },
                  { value: 'done', label: 'Done' },
                ]}
                placeholder="All Status"
                className="w-48"
              />

              <Dropdown
                value={filters.priority}
                onChange={(value) => setFilters({ ...filters, priority: value as string })}
                options={[
                  { value: '', label: 'All Priority' },
                  { value: 'urgent', label: 'Urgent' },
                  { value: 'high', label: 'High' },
                  { value: 'medium', label: 'Medium' },
                  { value: 'low', label: 'Low' },
                ]}
                placeholder="All Priority"
                className="w-48"
              />

              <input
                type="text"
                placeholder="Search tasks..."
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
              />
            </div>
          )}

          {/* Kanban Filters */}
          {viewMode === 'kanban' && (
            <div className="flex gap-3">
              <Dropdown
                value={filters.priority}
                onChange={(value) => setFilters({ ...filters, priority: value as string })}
                options={[
                  { value: '', label: 'All Priority' },
                  { value: 'urgent', label: 'Urgent' },
                  { value: 'high', label: 'High' },
                  { value: 'medium', label: 'Medium' },
                  { value: 'low', label: 'Low' },
                ]}
                placeholder="All Priority"
                className="w-48"
              />

              <input
                type="text"
                placeholder="Search tasks..."
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
              />
            </div>
          )}
        </div>

        {/* Task List or Kanban */}
        <div className="flex-1 overflow-hidden bg-white rounded-2xl shadow-lg border border-gray-200 p-6">
          {viewMode === 'list' ? (
            <div className="h-full overflow-y-auto">
              <TaskList
                filters={{
                  ...filters,
                  project: selectedProjectId ? selectedProjectId.toString() : ''
                }}
                refreshTrigger={refreshTrigger}
              />
            </div>
          ) : (
            <div className="h-full">
              <KanbanBoard
                filters={{
                  ...filters,
                  project: selectedProjectId ? selectedProjectId.toString() : ''
                }}
                refreshTrigger={refreshTrigger}
              />
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      <TaskModal
        isOpen={isTaskModalOpen}
        onClose={() => setIsTaskModalOpen(false)}
        onSuccess={handleTaskCreated}
        defaultProjectId={selectedProjectId}
      />

      <ProjectModal
        isOpen={isProjectModalOpen}
        onClose={() => setIsProjectModalOpen(false)}
        onSuccess={handleProjectCreated}
      />
    </div>
  );
}
