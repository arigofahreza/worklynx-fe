'use client';

import { useState, useEffect } from 'react';
import { apiClient } from '@/lib/api';
import { 
  Circle, 
  Clock, 
  CheckCircle2, 
  AlertCircle,
  User,
  Calendar,
  MoreVertical,
  Edit,
  Trash2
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

interface Props {
  filters?: {
    status?: string;
    priority?: string;
    project?: string;
    search?: string;
  };
  refreshTrigger?: number;
}

const columns = [
  { id: 'todo', title: 'To Do', icon: Circle, color: 'bg-gray-100 text-gray-700' },
  { id: 'in-progress', title: 'In Progress', icon: Clock, color: 'bg-blue-100 text-blue-700' },
  { id: 'review', title: 'Review', icon: AlertCircle, color: 'bg-yellow-100 text-yellow-700' },
  { id: 'done', title: 'Done', icon: CheckCircle2, color: 'bg-green-100 text-green-700' },
];

export default function KanbanBoard({ filters = {}, refreshTrigger = 0 }: Props) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [deleteTaskId, setDeleteTaskId] = useState<number | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [draggedTask, setDraggedTask] = useState<Task | null>(null);
  const [selectedTaskId, setSelectedTaskId] = useState<number | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);

  useEffect(() => {
    fetchTasks();
  }, [filters, refreshTrigger]);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        limit: '100',
        ...(filters.priority && { priority: filters.priority }),
        ...(filters.project && { project_id: filters.project }),
        ...(filters.search && { search: filters.search }),
      });

      const response = await apiClient.get(`/tasks/?${params}`);
      setTasks(response.data.data || []);
    } catch (error) {
      console.error('Error fetching tasks:', error);
    } finally {
      setLoading(false);
    }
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
      const task = tasks.find(t => t.id === selectedTaskId);
      if (task) {
        setShowDetailModal(false);
        handleEdit(task);
      }
    }
  };

  const handleEditSuccess = () => {
    setShowEditModal(false);
    setEditingTask(null);
    fetchTasks();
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
      fetchTasks();
    } catch (error) {
      console.error('Error deleting task:', error);
      alert('Gagal menghapus task');
    } finally {
      setDeleting(false);
    }
  };

  const handleDragStart = (task: Task) => {
    setDraggedTask(task);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = async (newStatus: string) => {
    if (!draggedTask || draggedTask.status === newStatus) {
      setDraggedTask(null);
      return;
    }

    try {
      // Only send the fields that backend accepts (exclude nested objects like assignee)
      const payload = {
        title: draggedTask.title,
        description: draggedTask.description || null,
        status: newStatus,
        priority: draggedTask.priority,
        progress: draggedTask.progress,
        due_date: draggedTask.due_date || null,
        estimated_hours: null,
        project_id: draggedTask.project_id || null,
        assigned_to: draggedTask.assignee?.id || null,
      };

      await apiClient.put(`/tasks/${draggedTask.id}`, payload);
      setDraggedTask(null);
      fetchTasks();
    } catch (error: any) {
      console.error('❌ Error updating task status');
      console.error('Error object:', error);
      console.error('Response data:', error.response?.data);
      console.error('Response status:', error.response?.status);
      setDraggedTask(null); // Reset drag state even on error
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'border-l-4 border-l-red-500';
      case 'high': return 'border-l-4 border-l-orange-500';
      case 'medium': return 'border-l-4 border-l-yellow-500';
      default: return 'border-l-4 border-l-green-500';
    }
  };

  const getTasksByStatus = (status: string) => {
    return tasks.filter(task => task.status === status);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-4 gap-4 h-full">
        {columns.map((column) => {
          const Icon = column.icon;
          const columnTasks = getTasksByStatus(column.id);
          const isDragOver = draggedTask && draggedTask.status !== column.id;
          
          return (
            <div
              key={column.id}
              onDragOver={handleDragOver}
              onDrop={() => handleDrop(column.id)}
              className={`flex flex-col rounded-xl p-4 min-h-0 transition-all ${
                isDragOver 
                  ? 'bg-indigo-50 border-2 border-dashed border-indigo-400 scale-[1.02]' 
                  : 'bg-gray-50 border-2 border-transparent'
              }`}
            >
              {/* Column Header */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Icon size={18} className={column.color.split(' ')[1]} />
                  <h3 className="font-semibold text-gray-900">{column.title}</h3>
                </div>
                <span className="bg-white px-2 py-1 rounded-lg text-sm font-medium text-gray-600 shadow-sm">
                  {columnTasks.length}
                </span>
              </div>

              {/* Tasks */}
              <div className="flex-1 overflow-y-auto space-y-3 min-h-0">
                {columnTasks.map((task) => (
                  <div
                    key={task.id}
                    draggable
                    onDragStart={() => handleDragStart(task)}
                    onClick={() => handleViewDetail(task.id)}
                    className={`bg-white rounded-lg p-4 shadow-sm hover:shadow-md transition-all cursor-pointer group ${getPriorityColor(task.priority)} ${
                      draggedTask?.id === task.id ? 'opacity-50 scale-95' : 'opacity-100 scale-100'
                    }`}
                  >
                    {/* Task Header */}
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <h4 className="font-semibold text-gray-900 text-sm line-clamp-2 flex-1">
                        {task.title}
                      </h4>
                      <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleEdit(task);
                          }}
                          className="p-1 hover:bg-gray-100 rounded transition-colors"
                        >
                          <Edit size={14} className="text-gray-600" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteClick(task.id);
                          }}
                          className="p-1 hover:bg-red-50 rounded transition-colors"
                        >
                          <Trash2 size={14} className="text-red-600" />
                        </button>
                      </div>
                    </div>

                    {/* Task Description */}
                    {task.description && (
                      <p className="text-xs text-gray-600 mb-3 line-clamp-2">
                        {task.description}
                      </p>
                    )}

                    {/* Task Meta */}
                    <div className="space-y-2">
                      {/* Priority Badge */}
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-1 rounded text-xs font-medium ${
                          task.priority === 'urgent' ? 'bg-red-100 text-red-700' :
                          task.priority === 'high' ? 'bg-orange-100 text-orange-700' :
                          task.priority === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                          'bg-green-100 text-green-700'
                        }`}>
                          {task.priority}
                        </span>
                      </div>

                      {/* Progress Bar */}
                      <div>
                        <div className="flex items-center justify-between text-xs text-gray-600 mb-1">
                          <span>Progress</span>
                          <span className="font-medium">{task.progress}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-1.5">
                          <div
                            className="bg-indigo-600 h-1.5 rounded-full transition-all"
                            style={{ width: `${task.progress}%` }}
                          />
                        </div>
                      </div>

                      {/* Footer Info */}
                      <div className="flex items-center justify-between text-xs text-gray-500 pt-2 border-t border-gray-100">
                        {task.assignee && (
                          <div className="flex items-center gap-1">
                            <User size={12} />
                            <span className="truncate max-w-[100px]">{task.assignee.name}</span>
                          </div>
                        )}
                        {task.due_date && (
                          <div className="flex items-center gap-1">
                            <Calendar size={12} />
                            <span>{new Date(task.due_date).toLocaleDateString('id-ID', { month: 'short', day: 'numeric' })}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}

                {columnTasks.length === 0 && (
                  <div className="text-center py-8 text-gray-400">
                    <Icon size={32} className="mx-auto mb-2 opacity-50" />
                    <p className="text-sm">No tasks</p>
                  </div>
                )}
              </div>
            </div>
          );
        })}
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
