import { useState } from 'react';
import { formatDate } from '../utils/validation';
import Modal from './Modal';
import EditTaskForm from './EditTaskForm';
import api from '../api/axios';
import useToastStore from '../store/toastStore';
import { parseApiError } from '../utils/errorHandler';
import LoadingSpinner from './LoadingSpinner';

const TaskList = ({ tasks, project, onTaskUpdated, permissions }) => {
  const addToast = useToastStore((state) => state.addToast);
  const [selectedTask, setSelectedTask] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const getStatusBadgeClass = (status) => {
    const classes = {
      pending: 'badge-pending',
      'in-progress': 'badge-in-progress',
      completed: 'badge-completed',
    };
    return classes[status] || 'badge-pending';
  };

  const getPriorityBadgeClass = (priority) => {
    const classes = {
      low: 'badge-low',
      medium: 'badge-medium',
      high: 'badge-high',
    };
    return classes[priority] || 'badge-medium';
  };

  const handleEditClick = (task) => {
    setSelectedTask(task);
    setShowEditModal(true);
  };

  const handleDeleteClick = (task) => {
    setTaskToDelete(task);
    setShowDeleteConfirm(true);
  };

  const handleDeleteTask = async () => {
    if (!taskToDelete) return;

    setIsDeleting(true);
    try {
      await api.delete(`/tasks/${taskToDelete._id}`);
      addToast({
        type: 'success',
        message: 'Task deleted successfully',
      });
      setShowDeleteConfirm(false);
      setTaskToDelete(null);
      onTaskUpdated();
    } catch (error) {
      const { message } = parseApiError(error);
      addToast({
        type: 'error',
        message: message,
      });
    } finally {
      setIsDeleting(false);
    }
  };

  if (tasks.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="w-24 h-24 bg-gradient-to-br from-purple-500/20 to-indigo-500/20 rounded-full flex items-center justify-center mx-auto mb-6 animate-pulse-glow">
          <svg className="w-12 h-12 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
        </div>
        <h3 className="text-2xl font-bold text-slate-100 mb-3">
          No Tasks Yet
        </h3>
        <p className="text-slate-300">
          Create your first task to get started with this project
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-4">
        {tasks.map((task) => {
          const canEdit = permissions.canEditSpecificTask(task);

          return (
            <div
              key={task._id}
              className="task-card"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h4 className="text-xl font-bold text-slate-100 mb-2">
                    {task.title}
                  </h4>
                  <p className="text-slate-300 text-sm leading-relaxed">
                    {task.description}
                  </p>
                </div>
                <div className="flex items-center gap-2 ml-4">
                  {canEdit && (
                    <button
                      onClick={() => handleEditClick(task)}
                      className="btn btn-secondary btn-sm flex items-center gap-1"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                      <span>Edit</span>
                    </button>
                  )}
                  {permissions.canDeleteTask && (
                    <button
                      onClick={() => handleDeleteClick(task)}
                      className="btn btn-danger btn-sm flex items-center gap-1"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                      <span>Delete</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 mb-4">
                <span className={`badge ${getStatusBadgeClass(task.status)}`}>
                  {task.status}
                </span>
                <span className={`badge ${getPriorityBadgeClass(task.priority)}`}>
                  {task.priority}
                </span>
              </div>

              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2 text-slate-400">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <span>Due: {formatDate(task.dueDate)}</span>
                </div>
                {task.assignedTo && task.assignedTo.length > 0 && (
                  <div className="flex items-center gap-2">
                    <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                    </svg>
                    <span className="text-slate-400 text-xs">
                      {task.assignedTo.map((user) => user.fullName || user.username).join(', ')}
                    </span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Edit Task Modal */}
      <Modal
        isOpen={showEditModal}
        onClose={() => {
          setShowEditModal(false);
          setSelectedTask(null);
        }}
        title="Edit Task"
      >
        {selectedTask && (
          <EditTaskForm
            task={selectedTask}
            projectId={project._id}
            onSuccess={() => {
              setShowEditModal(false);
              setSelectedTask(null);
              onTaskUpdated();
            }}
          />
        )}
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={showDeleteConfirm}
        onClose={() => {
          setShowDeleteConfirm(false);
          setTaskToDelete(null);
        }}
        title="Delete Task"
        size="sm"
      >
        <div className="space-y-4">
          <div className="alert alert-error">
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            <p className="font-bold">Warning: This action cannot be undone!</p>
          </div>
          <p className="text-slate-200">
            Are you sure you want to delete the task <strong className="text-purple-300">"{taskToDelete?.title}"</strong>? This will permanently remove all task data.
          </p>
          <div className="flex gap-3 pt-4">
            <button
              onClick={() => {
                setShowDeleteConfirm(false);
                setTaskToDelete(null);
              }}
              className="btn btn-secondary flex-1"
              disabled={isDeleting}
            >
              Cancel
            </button>
            <button
              onClick={handleDeleteTask}
              className="btn btn-danger flex-1 flex items-center justify-center gap-2"
              disabled={isDeleting}
            >
              {isDeleting ? (
                <>
                  <LoadingSpinner size="sm" />
                  <span>Deleting...</span>
                </>
              ) : (
                'Delete Task'
              )}
            </button>
          </div>
        </div>
      </Modal>
    </>
  );
};

export default TaskList;
