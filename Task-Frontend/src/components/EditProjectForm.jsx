import { useState } from 'react';
import api from '../api/axios';
import useToastStore from '../store/toastStore';
import { parseApiError } from '../utils/errorHandler';
import { validateForm, formatDateForInput, getMinDate } from '../utils/validation';
import LoadingSpinner from './LoadingSpinner';

const EditProjectForm = ({ project, onSuccess }) => {
  const addToast = useToastStore((state) => state.addToast);

  const [formData, setFormData] = useState({
    title: project.title || '',
    description: project.description || '',
    dueDate: formatDateForInput(project.dueDate) || '',
    status: project.status || 'pending',
    priority: project.priority || 'medium',
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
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
        ...formData,
        dueDate: new Date(formData.dueDate).toISOString(),
      };

      await api.patch(`/projects/${project._id}`, payload);
      addToast({
        type: 'success',
        message: 'Project updated successfully!',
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
          Project Title *
        </label>
        <input
          type="text"
          id="title"
          name="title"
          value={formData.title}
          onChange={handleChange}
          className={`form-input ${errors.title ? 'form-input-error' : ''}`}
          placeholder="Enter project title"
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
          placeholder="Describe your project"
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

      <div className="flex gap-3 pt-4">
        <button
          type="submit"
          disabled={isLoading}
          className="btn btn-primary flex-1 flex items-center justify-center gap-2"
        >
          {isLoading ? (
            <>
              <LoadingSpinner size="sm" />
              Updating...
            </>
          ) : (
            'Update Project'
          )}
        </button>
      </div>
    </form>
  );
};

export default EditProjectForm;
