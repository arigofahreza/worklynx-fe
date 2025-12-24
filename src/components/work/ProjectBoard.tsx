'use client';

import { useState, useEffect } from 'react';
import { apiClient } from '@/lib/api';
import { 
  Folder, 
  Plus, 
  CheckCircle2, 
  Circle, 
  Clock, 
  AlertCircle, 
  Trash2, 
  Edit,
  MoreVertical,
  Calendar,
  User
} from 'lucide-react';
import TaskModal from './TaskModal';
import DeleteConfirmModal from './DeleteConfirmModal';
import TaskDetailModal from './TaskDetailModal';

interface Task {
  id: number;
  title: string;
  description?: string;
  status: string;
  priority: string;
  progress: number;
  due_date?: string;
  project_id?: number;
  assignee?: {
    id: number;
    name: string;
  };
}

interface Project {
  id: number;
  name: string;
  description?: string;
  status?: string;
  tasks?: Task[];
  task_count?: number;
}

interface Props {
  filters?: {
    status?: string;
    priority?: string;
    project?: string;
    search?: string;
  };
  refreshTrigger?: number;
  onProjectAdd: () => void;
}

export default function ProjectBoard({ filters = {}, refreshTrigger = 0, onProjectAdd }: Props) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [unassignedTasks, setUnassignedTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [deleteTaskId, setDeleteTaskId] = useState<number | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [expandedProjects, setExpandedProjects] = useState<Set<number>>(new Set());
  const [selectedTaskId, setSelectedTaskId] = useState<number | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);

  useEffect(() => {
    fetchData();
  }, [filters, refreshTrigger]);

  const fetchData = async () => {
    try {
      setLoading(true);
      
      // Fetch all projects
      const projectsResponse = await apiClient.get('/projects/?limit=100');
      const projectsList = projectsResponse.data.data || [];

      // Fetch all tasks
      const params = new URLSearchParams({
        limit: '100',
        ...(filters.status && { status: filters.status }),
        ...(filters.priority && { priority: filters.priority }),
        ...(filters.search && { search: filters.search }),
      });
      const tasksResponse = await apiClient.get(`/tasks/?${params}`);
      const allTasks = tasksResponse.data.data || [];

      // Group tasks by project
      const tasksWithoutProject: Task[] = [];
      const projectsWithTasks = projectsList.map((project: Project) => {
        const projectTasks = allTasks.filter((task: Task) => task.project_id === project.id);
        return {
          ...project,
          tasks: projectTasks,
          task_count: projectTasks.length,
        };
      });

      // Get tasks without project
      allTasks.forEach((task: Task) => {
        if (!task.project_id) {
          tasksWithoutProject.push(task);
        }
      });

      setProjects(projectsWithTasks);
      setUnassignedTasks(tasksWithoutProject);
      
      // Auto-expand all projects initially
      if (expandedProjects.size === 0) {
        setExpandedProjects(new Set(projectsWithTasks.map((p: Project) => p.id)));
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleProject = (projectId: number) => {
    const newExpanded = new Set(expandedProjects);
    if (newExpanded.has(projectId)) {
      newExpanded.delete(projectId);
    } else {
      newExpanded.add(projectId);
    }
    setExpandedProjects(newExpanded);
  };

  const handleEdit = (task: Task) => {
    setEditingTask(task);
    setShowEditModal(true);
  };

  const handleViewDetail = (taskId: number) => {
    setSelectedTaskId(taskId);
    setShowDetailModal(true);
  };

  const handleEditFromDetail = () => {
    if (selectedTaskId) {
      // Find task in all projects or unassigned tasks
      let task: Task | undefined;
      for (const project of projects) {
        task = project.tasks?.find(t => t.id === selectedTaskId);
        if (task) break;
      }
      if (!task) {
        task = unassignedTasks.find(t => t.id === selectedTaskId);
      }
      if (task) {
        setShowDetailModal(false);
        handleEdit(task);
      }
    }
  };

  const handleEditSuccess = () => {
    setShowEditModal(false);
    setEditingTask(null);
    fetchData();
  };

  const handleDeleteClick = (id: number) => {
    setDeleteTaskId(id);
    setShowDeleteModal(true);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTaskId) return;
    
    try {
      setDeleting(true);
      await apiClient.delete(`/tasks/${deleteTaskId}`);
      setShowDeleteModal(false);
      setDeleteTaskId(null);
      fetchData();
    } catch (error) {
      console.error('Error deleting task:', error);
      alert('Gagal menghapus task');
    } finally {
      setDeleting(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'done': return <CheckCircle2 className="text-green-500" size={18} />;
      case 'in-progress': return <Clock className="text-blue-500" size={18} />;
      case 'review': return <AlertCircle className="text-yellow-500" size={18} />;
      default: return <Circle className="text-gray-400" size={18} />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'bg-red-100 text-red-700 border-red-200';
      case 'high': return 'bg-orange-100 text-orange-700 border-orange-200';
      case 'medium': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      default: return 'bg-green-100 text-green-700 border-green-200';
    }
  };

  const getProjectStatusColor = (status?: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-700';
      case 'planning': return 'bg-blue-100 text-blue-700';
      case 'on-hold': return 'bg-yellow-100 text-yellow-700';
      case 'completed': return 'bg-purple-100 text-purple-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const renderTask = (task: Task) => (
    <div 
      key={task.id} 
      onClick={() => handleViewDetail(task.id)}
      className="bg-white rounded-xl p-4 border border-gray-200 hover:shadow-md transition-all group cursor-pointer"
    >      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 flex-1 min-w-0">
          <div className="mt-0.5">
            {getStatusIcon(task.status)}
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="font-semibold text-gray-900 mb-1 line-clamp-2">
              {task.title}
            </h4>
            {task.description && (
              <p className="text-sm text-gray-600 line-clamp-2 mb-2">
                {task.description}
              </p>
            )}
            <div className="flex flex-wrap items-center gap-2 mt-2">
              <span className={`px-2 py-1 rounded-lg text-xs font-medium border ${getPriorityColor(task.priority)}`}>
                {task.priority}
              </span>
              {task.assignee && (
                <span className="text-xs text-gray-600 flex items-center gap-1">
                  <User size={12} />
                  {task.assignee.name}
                </span>
              )}
              {task.due_date && (
                <span className="text-xs text-gray-600 flex items-center gap-1">
                  <Calendar size={12} />
                  {new Date(task.due_date).toLocaleDateString('id-ID')}
                </span>
              )}
            </div>
            {/* Progress bar */}
            <div className="mt-3">
              <div className="flex items-center justify-between text-xs text-gray-600 mb-1">
                <span>Progress</span>
                <span className="font-medium">{task.progress}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-1.5">
                <div
                  className="bg-primary h-1.5 rounded-full transition-all"
                  style={{ width: `${task.progress}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleEdit(task);
            }}
            className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors"
            title="Edit"
          >
            <Edit size={14} className="text-gray-600" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleDeleteClick(task.id);
            }}
            className="p-1.5 hover:bg-red-50 rounded-lg transition-colors"
            title="Delete"
          >
            <Trash2 size={14} className="text-red-600" />
          </button>
        </div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="card">
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="text-gray-500 mt-4">Loading projects...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-6">
        {/* Projects */}
        {projects.map((project) => (
          <div key={project.id} className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
            {/* Project Header */}
            <div 
              className="bg-gradient-to-r from-blue-50 to-indigo-50 px-6 py-4 border-b border-gray-200 cursor-pointer hover:from-blue-100 hover:to-indigo-100 transition-all"
              onClick={() => toggleProject(project.id)}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center">
                    <Folder className="text-white" size={20} />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                      {project.name}
                      {project.status && (
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getProjectStatusColor(project.status)}`}>
                          {project.status}
                        </span>
                      )}
                    </h3>
                    {project.description && (
                      <p className="text-sm text-gray-600 mt-0.5">{project.description}</p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span className="px-3 py-1 bg-white rounded-lg text-sm font-medium text-gray-700 border border-gray-300">
                    {project.task_count || 0} {project.task_count === 1 ? 'task' : 'tasks'}
                  </span>
                  <svg
                    className={`w-5 h-5 text-gray-600 transition-transform ${
                      expandedProjects.has(project.id) ? 'rotate-180' : ''
                    }`}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Project Tasks */}
            {expandedProjects.has(project.id) && (
              <div className="p-6">
                {project.tasks && project.tasks.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {project.tasks.map(renderTask)}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <Circle size={40} className="mx-auto mb-3 opacity-50" />
                    <p>No tasks in this project</p>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}

        {/* Unassigned Tasks */}
        {unassignedTasks.length > 0 && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="bg-gradient-to-r from-gray-50 to-gray-100 px-6 py-4 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gray-400 rounded-xl flex items-center justify-center">
                    <Circle className="text-white" size={20} />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">
                      Unassigned Tasks
                    </h3>
                    <p className="text-sm text-gray-600">Tasks without a project</p>
                  </div>
                </div>
                <span className="px-3 py-1 bg-white rounded-lg text-sm font-medium text-gray-700 border border-gray-300">
                  {unassignedTasks.length} {unassignedTasks.length === 1 ? 'task' : 'tasks'}
                </span>
              </div>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {unassignedTasks.map(renderTask)}
              </div>
            </div>
          </div>
        )}

        {/* Empty State */}
        {projects.length === 0 && unassignedTasks.length === 0 && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-12">
            <div className="text-center">
              <Folder size={64} className="mx-auto mb-4 text-gray-300" />
              <h3 className="text-xl font-bold text-gray-900 mb-2">No Projects Yet</h3>
              <p className="text-gray-600 mb-6">Create your first project to get started</p>
              <button
                onClick={onProjectAdd}
                className="btn-primary inline-flex items-center gap-2"
              >
                <Plus size={20} />
                Create Project
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Edit Modal */}
      {showEditModal && editingTask && (
        <TaskModal
          isOpen={showEditModal}
          onClose={() => {
            setShowEditModal(false);
            setEditingTask(null);
          }}
          onSuccess={handleEditSuccess}
          task={editingTask}
        />
      )}

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={showDeleteModal}
        onClose={() => {
          setShowDeleteModal(false);
          setDeleteTaskId(null);
        }}
        onConfirm={handleDeleteConfirm}
        title="Delete Task"
        message="Are you sure you want to delete this task? This action cannot be undone and all associated data will be permanently removed."
        confirmText="Yes, Delete"
        loading={deleting}
      />

      {/* Task Detail Modal */}
      {showDetailModal && selectedTaskId && (
        <TaskDetailModal
          isOpen={showDetailModal}
          onClose={() => {
            setShowDetailModal(false);
            setSelectedTaskId(null);
          }}
          taskId={selectedTaskId}
          onEdit={handleEditFromDetail}
        />
      )}
    </>
  );
}
