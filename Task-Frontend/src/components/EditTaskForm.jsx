import { useState, useEffect } from 'react';
import api from '../api/axios';
import useToastStore from '../store/toastStore';
import { parseApiError } from '../utils/errorHandler';
import { validateForm, formatDateForInput, getMinDate } from '../utils/validation';
import LoadingSpinner from './LoadingSpinner';

const EditTaskForm = ({ task, projectId, onSuccess }) => {
  const addToast = useToastStore((state) => state.addToast);

  const [formData, setFormData] = useState({
    title: task.title || '',
    description: task.description || '',
    dueDate: formatDateForInput(task.dueDate) || '',
    status: task.status || 'pending',
    priority: task.priority || 'medium',
    assignedTo: task.assignedTo?.map(u => u._id || u) || [],
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [projectMembers, setProjectMembers] = useState([]);
  const [loadingMembers, setLoadingMembers] = useState(true);

  useEffect(() => {
    fetchProjectMembers();
  }, [projectId]);

  // CRITICAL: Fetch only project members for assignment dropdown
  const fetchProjectMembers = async () => {
    try {
      const response = await api.get(`/projects/${projectId}/members`);
      setProjectMembers(response.data.data);
    } catch (error) {
      const { message } = parseApiError(error);
      addToast({
        type: 'error',
        message: `Failed to load members: ${message}`,
      });
    } finally {
      setLoadingMembers(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleAssigneeChange = (e) => {
    const options = e.target.options;
    const selected = [];
    for (let i = 0; i < options.length; i++) {
      if (options[i].selected) {
        selected.push(options[i].value);
      }
    }
    setFormData((prev) => ({ ...prev, assignedTo: selected }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const validationErrors = validateForm(formData, {
      title: { required: true, label: 'Title' },
      description: { required: true, label: 'Description' },
      dueDate: { required: true, futureDate: true, label: 'Due Date' },
    });

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsLoading(true);
    setErrors({});

    try {
      const payload = {
        title: formData.title,
        description: formData.description,
        dueDate: new Date(formData.dueDate).toISOString(),
        status: formData.status,
        priority: formData.priority,
        assignedTo: formData.assignedTo, // Only project members
      };

      await api.patch(`/tasks/${task._id}`, payload);
      addToast({
        type: 'success',
        message: 'Task updated successfully!',
      });
      onSuccess();
    } catch (error) {
      const { message, fieldErrors } = parseApiError(error);
      setErrors(fieldErrors);
      addToast({
        type: 'error',
        message: message,
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="form-group">
        <label htmlFor="title" className="form-label">
          Task Title *
        </label>
        <input
          type="text"
          id="title"
          name="title"
          value={formData.title}
          onChange={handleChange}
          className={`form-input ${errors.title ? 'form-input-error' : ''}`}
          placeholder="Enter task title"
          disabled={isLoading}
        />
        {errors.title && <p className="form-error">{errors.title}</p>}
      </div>

      <div className="form-group">
        <label htmlFor="description" className="form-label">
          Description *
        </label>
        <textarea
          id="description"
          name="description"
          value={formData.description}
          onChange={handleChange}
          className={`form-textarea ${errors.description ? 'form-input-error' : ''}`}
          placeholder="Describe the task"
          rows="4"
          disabled={isLoading}
        />
        {errors.description && (
          <p className="form-error">{errors.description}</p>
        )}
      </div>

      <div className="form-group">
        <label htmlFor="dueDate" className="form-label">
          Due Date *
        </label>
        <input
          type="date"
          id="dueDate"
          name="dueDate"
          value={formData.dueDate}
          onChange={handleChange}
          min={getMinDate()}
          className={`form-input ${errors.dueDate ? 'form-input-error' : ''}`}
          disabled={isLoading}
        />
        {errors.dueDate && <p className="form-error">{errors.dueDate}</p>}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="form-group">
          <label htmlFor="status" className="form-label">
            Status
          </label>
          <select
            id="status"
            name="status"
            value={formData.status}
            onChange={handleChange}
            className="form-select"
            disabled={isLoading}
          >
            <option value="pending">Pending</option>
            <option value="in-progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="priority" className="form-label">
            Priority
          </label>
          <select
            id="priority"
            name="priority"
            value={formData.priority}
            onChange={handleChange}
            className="form-select"
            disabled={isLoading}
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>
      </div>

      {/* CRITICAL: Multi-select for project members only */}
      <div className="form-group">
        <label htmlFor="assignedTo" className="form-label">
          Assign To (Project Members Only)
        </label>
        {loadingMembers ? (
          <div className="flex items-center gap-2 text-slate-600">
            <LoadingSpinner size="sm" />
            Loading members...
          </div>
        ) : (
          <>
            <select
              id="assignedTo"
              name="assignedTo"
              multiple
              value={formData.assignedTo}
              onChange={handleAssigneeChange}
              className="form-select h-32"
              disabled={isLoading}
            >
              {projectMembers.map((member) => (
                <option key={member.user._id || member.user} value={member.user._id || member.user}>
                  {member.user.fullName || member.user.username} ({member.role})
                </option>
              ))}
            </select>
            <p className="text-xs text-slate-500 mt-1">
              Hold Ctrl/Cmd to select multiple members
            </p>
          </>
        )}
        {errors.assignedTo && <p className="form-error">{errors.assignedTo}</p>}
      </div>

      <div className="flex gap-3 pt-4">
        <button
          type="submit"
          disabled={isLoading || loadingMembers}
          className="btn btn-primary flex-1 flex items-center justify-center gap-2"
        >
          {isLoading ? (
            <>
              <LoadingSpinner size="sm" />
              Updating...
            </>
          ) : (
            'Update Task'
          )}
        </button>
      </div>
    </form>
  );
};

export default EditTaskForm;
