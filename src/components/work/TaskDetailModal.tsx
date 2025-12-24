'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { apiClient } from '@/lib/api';
import {
  X,
  Calendar,
  Clock,
  User,
  Folder,
  TrendingUp,
  Flag,
  MessageSquare,
  Send,
  Edit2,
  Trash2,
  MoreVertical,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

interface Comment {
  id: number;
  content: string;
  author_id: number;
  author_name: string;
  author_avatar?: string | null;
  task_id: number;
  parent_comment_id?: number | null;
  is_edited: boolean;
  edited_at?: string | null;
  created_at: string;
  updated_at: string;
  replies?: Comment[];
}

interface Task {
  id: number;
  title: string;
  description?: string;
  status: string;
  priority: string;
  progress: number;
  due_date?: string;
  estimated_hours?: number;
  project?: {
    id: number;
    name: string;
  };
  assignee?: {
    id: number;
    name: string;
  };
  created_at?: string;
  updated_at?: string;
}

interface Props {
  isOpen: boolean;
  onClose: () => void;
  taskId: number;
  onEdit?: () => void;
}

export default function TaskDetailModal({ isOpen, onClose, taskId, onEdit }: Props) {
  const { data: session, status } = useSession();
  const [task, setTask] = useState<Task | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [commentText, setCommentText] = useState('');
  const [replyToId, setReplyToId] = useState<number | null>(null);
  const [editingCommentId, setEditingCommentId] = useState<number | null>(null);
  const [editingContent, setEditingContent] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [expandedComments, setExpandedComments] = useState<Set<number>>(new Set());
  const [currentUserId, setCurrentUserId] = useState<number | null>(null);

  useEffect(() => {
    // Wait for session to load before making API calls
    if (isOpen && taskId && status === 'authenticated' && session) {
      console.log('Session loaded:', { status, hasToken: !!session?.accessToken });
      fetchCurrentUser();
      fetchTaskDetails();
      fetchComments();
    }
  }, [isOpen, taskId, status, session]);

  const fetchCurrentUser = async () => {
    try {
      // Get current user from session email
      if (session?.user?.email && session?.accessToken) {
        console.log('Fetching current user with token:', session.accessToken?.substring(0, 20) + '...');
        const response = await apiClient.get('/users/me', {
          headers: {
            Authorization: `Bearer ${session.accessToken}`
          }
        });
        console.log('Current user response:', response.data);
        setCurrentUserId(response.data.id);
      } else {
        console.warn('No session or accessToken available');
      }
    } catch (error: any) {
      console.error('Error fetching current user:', error.response?.status, error.response?.data);
    }
  };

  const fetchTaskDetails = async () => {
    try {
      setLoading(true);
      const headers = session?.accessToken ? {
        Authorization: `Bearer ${session.accessToken}`
      } : {};
      const response = await apiClient.get(`/tasks/${taskId}`, { headers });
      setTask(response.data);
    } catch (error) {
      console.error('Error fetching task details:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchComments = async () => {
    try {
      const headers = session?.accessToken ? {
        Authorization: `Bearer ${session.accessToken}`
      } : {};
      const response = await apiClient.get(`/comments/task/${taskId}`, { headers });
      // API returns array directly, not wrapped in data object
      const allComments = Array.isArray(response.data) ? response.data : (response.data.data || []);
      
      console.log('Fetched comments:', allComments); // Debug log
      
      // Organize comments into tree structure
      const commentMap = new Map<number, Comment>();
      const rootComments: Comment[] = [];

      // First pass: create map of all comments
      allComments.forEach((comment: Comment) => {
        commentMap.set(comment.id, { ...comment, replies: [] });
      });

      // Second pass: organize into tree
      allComments.forEach((comment: Comment) => {
        const commentWithReplies = commentMap.get(comment.id)!;
        if (comment.parent_comment_id) {
          const parent = commentMap.get(comment.parent_comment_id);
          if (parent) {
            parent.replies!.push(commentWithReplies);
          }
        } else {
          rootComments.push(commentWithReplies);
        }
      });

      setComments(rootComments);
    } catch (error) {
      console.error('Error fetching comments:', error);
    }
  };

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!commentText.trim()) return;

    try {
      setSubmitting(true);
      const headers = session?.accessToken ? {
        Authorization: `Bearer ${session.accessToken}`
      } : {};
      await apiClient.post('/comments/', {
        content: commentText,
        task_id: taskId,
        parent_comment_id: replyToId,
      }, { headers });
      
      setCommentText('');
      setReplyToId(null);
      fetchComments();
    } catch (error) {
      console.error('Error submitting comment:', error);
      alert('Failed to submit comment');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditComment = async (commentId: number) => {
    if (!editingContent.trim()) return;

    try {
      const headers = session?.accessToken ? {
        Authorization: `Bearer ${session.accessToken}`
      } : {};
      await apiClient.put(`/comments/${commentId}`, {
        content: editingContent,
      }, { headers });
      
      setEditingCommentId(null);
      setEditingContent('');
      fetchComments();
    } catch (error) {
      console.error('Error editing comment:', error);
      alert('Failed to edit comment');
    }
  };

  const handleDeleteComment = async (commentId: number) => {
    if (!confirm('Are you sure you want to delete this comment?')) return;

    try {
      const headers = session?.accessToken ? {
        Authorization: `Bearer ${session.accessToken}`
      } : {};
      await apiClient.delete(`/comments/${commentId}`, { headers });
      fetchComments();
    } catch (error) {
      console.error('Error deleting comment:', error);
      alert('Failed to delete comment');
    }
  };

  const startEdit = (comment: Comment) => {
    setEditingCommentId(comment.id);
    setEditingContent(comment.content);
  };

  const toggleReplies = (commentId: number) => {
    const newExpanded = new Set(expandedComments);
    if (newExpanded.has(commentId)) {
      newExpanded.delete(commentId);
    } else {
      newExpanded.add(commentId);
    }
    setExpandedComments(newExpanded);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'done': return 'bg-green-100 text-green-800';
      case 'in-progress': return 'bg-blue-100 text-blue-800';
      case 'review': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'text-red-600';
      case 'medium': return 'text-yellow-600';
      default: return 'text-gray-600';
    }
  };

  const renderComment = (comment: Comment, depth: number = 0) => {
    const isEditing = editingCommentId === comment.id;
    const hasReplies = comment.replies && comment.replies.length > 0;
    const isExpanded = expandedComments.has(comment.id);
    const isAuthor = currentUserId !== null && comment.author_id === currentUserId;

    return (
      <div key={comment.id} className={`${depth > 0 ? 'ml-8 mt-3' : 'mt-4'}`}>
        <div className="bg-gray-50 rounded-lg p-4">
          <div className="flex items-start justify-between mb-2">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-sky-600 rounded-full flex items-center justify-center text-white text-sm font-semibold">
                {comment.author_name?.charAt(0) || 'U'}
              </div>
              <div>
                <p className="font-medium text-sm text-gray-900">
                  {comment.author_name || 'Unknown User'}
                </p>
                <p className="text-xs text-gray-500">
                  {new Date(comment.created_at).toLocaleString('id-ID')}
                  {comment.is_edited && ' (edited)'}
                </p>
              </div>
            </div>
            
            {isAuthor && !isEditing && (
              <div className="relative group">
                <button className="p-1 hover:bg-gray-200 rounded transition-colors">
                  <MoreVertical size={16} className="text-gray-500" />
                </button>
                <div className="absolute right-0 top-full mt-1 bg-white rounded-lg shadow-lg border border-gray-200 py-1 hidden group-hover:block z-10 min-w-[120px]">
                  <button
                    onClick={() => startEdit(comment)}
                    className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 flex items-center gap-2"
                  >
                    <Edit2 size={14} />
                    Edit
                  </button>
                  <button
                    onClick={() => handleDeleteComment(comment.id)}
                    className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 flex items-center gap-2 text-red-600"
                  >
                    <Trash2 size={14} />
                    Delete
                  </button>
                </div>
              </div>
            )}
          </div>

          {isEditing ? (
            <div className="mt-2">
              <textarea
                value={editingContent}
                onChange={(e) => setEditingContent(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
                rows={3}
              />
              <div className="flex gap-2 mt-2">
                <button
                  onClick={() => handleEditComment(comment.id)}
                  className="px-3 py-1 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm"
                >
                  Save
                </button>
                <button
                  onClick={() => {
                    setEditingCommentId(null);
                    setEditingContent('');
                  }}
                  className="px-3 py-1 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 text-sm"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <>
              <p className="text-gray-700 text-sm whitespace-pre-wrap">{comment.content}</p>
              <div className="flex gap-3 mt-2">
                <button
                  onClick={() => setReplyToId(comment.id)}
                  className="text-xs text-blue-600 hover:text-blue-700 font-medium"
                >
                  Reply
                </button>
                {hasReplies && (
                  <button
                    onClick={() => toggleReplies(comment.id)}
                    className="text-xs text-gray-600 hover:text-gray-700 font-medium flex items-center gap-1"
                  >
                    {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                    {comment.replies!.length} {comment.replies!.length === 1 ? 'Reply' : 'Replies'}
                  </button>
                )}
              </div>
            </>
          )}
        </div>

        {/* Render replies */}
        {hasReplies && isExpanded && (
          <div className="mt-2">
            {comment.replies!.map((reply) => renderComment(reply, depth + 1))}
          </div>
        )}

        {/* Reply form */}
        {replyToId === comment.id && (
          <div className="ml-8 mt-3">
            <form onSubmit={handleSubmitComment} className="bg-blue-50 rounded-lg p-3">
              <p className="text-xs text-gray-600 mb-2">
                Replying to {comment.author_name}
              </p>
              <textarea
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Write a reply..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none text-sm"
                rows={2}
                autoFocus
              />
              <div className="flex gap-2 mt-2">
                <button
                  type="submit"
                  disabled={submitting || !commentText.trim()}
                  className="px-3 py-1 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 text-sm flex items-center gap-1"
                >
                  <Send size={14} />
                  Reply
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setReplyToId(null);
                    setCommentText('');
                  }}
                  className="px-3 py-1 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 text-sm"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    );
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-sky-600 px-6 py-4 flex items-center justify-between">
          <h3 className="text-xl font-bold text-white">Task Details</h3>
          <button
            onClick={onClose}
            className="text-white/80 hover:text-white hover:bg-white/20 rounded-lg p-2 transition-all"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-4 border-blue-600 border-t-transparent"></div>
            </div>
          ) : task ? (
            <div className="p-6">
              {/* Task Info */}
              <div className="mb-6">
                <div className="flex items-start justify-between mb-4">
                  <h2 className="text-2xl font-bold text-gray-900">{task.title}</h2>
                  {onEdit && (
                    <button
                      onClick={onEdit}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
                    >
                      <Edit2 size={16} />
                      Edit
                    </button>
                  )}
                </div>

                {task.description && (
                  <p className="text-gray-700 mb-4 whitespace-pre-wrap">{task.description}</p>
                )}

                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  <div className="flex items-center gap-2 text-sm">
                    <Flag className={getPriorityColor(task.priority)} size={16} />
                    <span className="text-gray-600">Priority:</span>
                    <span className={`font-medium capitalize ${getPriorityColor(task.priority)}`}>
                      {task.priority}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-sm">
                    <div>
                      <span className="text-gray-600">Status:</span>
                      <span className={`ml-2 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(task.status)}`}>
                        {task.status}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-sm">
                    <TrendingUp size={16} className="text-gray-500" />
                    <span className="text-gray-600">Progress:</span>
                    <span className="font-medium">{task.progress}%</span>
                  </div>

                  {task.due_date && (
                    <div className="flex items-center gap-2 text-sm">
                      <Calendar size={16} className="text-gray-500" />
                      <span className="text-gray-600">Due:</span>
                      <span className="font-medium">
                        {new Date(task.due_date).toLocaleDateString('id-ID')}
                      </span>
                    </div>
                  )}

                  {task.estimated_hours && (
                    <div className="flex items-center gap-2 text-sm">
                      <Clock size={16} className="text-gray-500" />
                      <span className="text-gray-600">Estimated:</span>
                      <span className="font-medium">{task.estimated_hours}h</span>
                    </div>
                  )}

                  {task.project && (
                    <div className="flex items-center gap-2 text-sm">
                      <Folder size={16} className="text-gray-500" />
                      <span className="text-gray-600">Project:</span>
                      <span className="font-medium">{task.project.name}</span>
                    </div>
                  )}

                  {task.assignee && (
                    <div className="flex items-center gap-2 text-sm">
                      <User size={16} className="text-gray-500" />
                      <span className="text-gray-600">Assignee:</span>
                      <span className="font-medium">{task.assignee.name}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Comments Section */}
              <div className="border-t border-gray-200 pt-6">
                <div className="flex items-center gap-2 mb-4">
                  <MessageSquare size={20} className="text-gray-700" />
                  <h3 className="text-lg font-semibold text-gray-900">
                    Comments ({comments.length})
                  </h3>
                </div>

                {/* Add Comment Form */}
                {!replyToId && (
                  <form onSubmit={handleSubmitComment} className="mb-4">
                    <textarea
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      placeholder="Add a comment..."
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
                      rows={3}
                    />
                    <div className="flex justify-end mt-2">
                      <button
                        type="submit"
                        disabled={submitting || !commentText.trim()}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors flex items-center gap-2"
                      >
                        <Send size={16} />
                        {submitting ? 'Sending...' : 'Comment'}
                      </button>
                    </div>
                  </form>
                )}

                {/* Comments List */}
                <div className="space-y-2">
                  {comments.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      <MessageSquare size={48} className="mx-auto mb-3 opacity-20" />
                      <p>No comments yet. Be the first to comment!</p>
                    </div>
                  ) : (
                    comments.map((comment) => renderComment(comment))
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="p-6 text-center text-gray-500">
              Task not found
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
