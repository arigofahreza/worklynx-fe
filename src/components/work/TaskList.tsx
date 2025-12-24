'use client';

import { useState, useEffect } from 'react';
import { apiClient } from '@/lib/api';
import { CheckCircle2, Circle, Clock, AlertCircle, Trash2, Edit, MoreVertical } from 'lucide-react';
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
  project?: {
    id: number;
    name: string;
  };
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

export default function TaskList({ filters = {}, refreshTrigger = 0 }: Props) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [deleteTaskId, setDeleteTaskId] = useState<number | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [selectedTaskId, setSelectedTaskId] = useState<number | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const limit = 10;

  useEffect(() => {
    fetchTasks();
  }, [page, filters, refreshTrigger]);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
        ...(filters.status && { status: filters.status }),
        ...(filters.priority && { priority: filters.priority }),
        ...(filters.project && { project_id: filters.project }),
        ...(filters.search && { search: filters.search }),
      });

      const response = await apiClient.get(`/tasks/?${params}`);
      setTasks(response.data.data || []);
      setTotal(response.data.meta?.total || 0);
    } catch (error) {
      console.error('Error fetching tasks:', error);
    } finally {
      setLoading(false);
    }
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

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'done': return <CheckCircle2 className="text-green-500" size={20} />;
      case 'in-progress': return <Clock className="text-blue-500" size={20} />;
      case 'review': return <AlertCircle className="text-yellow-500" size={20} />;
      default: return <Circle className="text-gray-400" size={20} />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'bg-red-100 text-red-700';
      case 'high': return 'bg-orange-100 text-orange-700';
      case 'medium': return 'bg-yellow-100 text-yellow-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  if (loading) {
    return (
      <div className="card">
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div>
          <p className="text-gray-500 mt-4">Loading tasks...</p>
        </div>
      </div>
    );
  }

  if (tasks.length === 0) {
    return (
      <div className="card">
        <div className="text-center py-12 text-gray-500">
          <Circle size={48} className="mx-auto mb-4 opacity-50" />
          <p className="text-lg">Tidak ada task</p>
          <p className="text-sm mt-2">Buat task baru untuk memulai</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-4">
        {tasks.map((task) => (
          <div 
            key={task.id} 
            onClick={() => handleViewDetail(task.id)}
            className="card hover:shadow-lg transition-shadow cursor-pointer"
          >
            <div className="flex items-start gap-4">
              <div className="mt-1">
                {getStatusIcon(task.status)}
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900 mb-1">
                      {task.title}
                    </h3>
                    {task.description && (
                      <p className="text-gray-600 text-sm line-clamp-2">
                        {task.description}
                      </p>
                    )}
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleEdit(task);
                      }}
                      className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                      title="Edit"
                    >
                      <Edit size={16} className="text-gray-600" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteClick(task.id);
                      }}
                      className="p-2 hover:bg-red-50 rounded-lg transition-colors"
                      title="Delete"
                    >
                      <Trash2 size={16} className="text-red-600" />
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 mt-3">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(task.priority)}`}>
                    {task.priority}
                  </span>
                  
                  <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
                    {task.status}
                  </span>

                  {task.project && (
                    <span className="text-sm text-gray-600">
                      📁 {task.project.name}
                    </span>
                  )}

                  {task.assignee && (
                    <span className="text-sm text-gray-600">
                      👤 {task.assignee.name}
                    </span>
                  )}

                  {task.due_date && (
                    <span className="text-sm text-gray-600">
                      📅 {new Date(task.due_date).toLocaleDateString('id-ID')}
                    </span>
                  )}
                </div>

                {/* Progress bar */}
                <div className="mt-3">
                  <div className="flex items-center justify-between text-xs text-gray-600 mb-1">
                    <span>Progress</span>
                    <span>{task.progress}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-primary-600 h-2 rounded-full transition-all"
                      style={{ width: `${task.progress}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Pagination */}
      {total > limit && (
        <div className="flex justify-center gap-2 mt-6">
          <button
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page === 1}
            className="px-4 py-2 border rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
          >
            Previous
          </button>
          <span className="px-4 py-2">
            Page {page} of {Math.ceil(total / limit)}
          </span>
          <button
            onClick={() => setPage(p => p + 1)}
            disabled={page >= Math.ceil(total / limit)}
            className="px-4 py-2 border rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
          >
            Next
          </button>
        </div>
      )}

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
