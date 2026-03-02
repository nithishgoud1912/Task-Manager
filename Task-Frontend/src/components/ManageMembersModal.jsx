import { useState } from 'react';
import api from '../api/axios';
import useToastStore from '../store/toastStore';
import { parseApiError } from '../utils/errorHandler';
import LoadingSpinner from './LoadingSpinner';

const ManageMembersModal = ({ project, permissions, onUpdate }) => {
  const addToast = useToastStore((state) => state.addToast);

  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedRole, setSelectedRole] = useState('member');
  const [isAdding, setIsAdding] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setIsSearching(true);
    try {
      const response = await api.get(`/auth/search-user?search=${searchQuery}`);
      setSearchResults(response.data.data);
    } catch (error) {
      const { message } = parseApiError(error);
      addToast({
        type: 'error',
        message: message,
      });
    } finally {
      setIsSearching(false);
    }
  };

  const handleAddMember = async () => {
    if (!selectedUser) return;

    setIsAdding(true);
    try {
      await api.post(`/projects/${project._id}/members`, {
        userId: selectedUser._id,
        role: selectedRole,
      });
      addToast({
        type: 'success',
        message: 'Member added successfully!',
      });
      setSelectedUser(null);
      setSearchQuery('');
      setSearchResults([]);
      onUpdate();
    } catch (error) {
      const { message } = parseApiError(error);
      addToast({
        type: 'error',
        message: message,
      });
    } finally {
      setIsAdding(false);
    }
  };

  const handleRemoveMember = async (userId) => {
    try {
      await api.post(`/projects/${project._id}/members/remove`, { userId });
      addToast({
        type: 'success',
        message: 'Member removed successfully!',
      });
      onUpdate();
    } catch (error) {
      const { message } = parseApiError(error);
      addToast({
        type: 'error',
        message: message,
      });
    }
  };

  const handleChangeRole = async (userId, newRole) => {
    try {
      await api.patch(`/projects/${project._id}/members`, {
        userId,
        newRole,
      });
      addToast({
        type: 'success',
        message: 'Role changed successfully!',
      });
      onUpdate();
    } catch (error) {
      const { message } = parseApiError(error);
      addToast({
        type: 'error',
        message: message,
      });
    }
  };

  const getRoleBadgeClass = (role) => {
    const classes = {
      admin: 'badge-admin',
      project_admin: 'badge-project-admin',
      member: 'badge-member',
    };
    return classes[role] || 'badge-member';
  };

  const getRoleDisplayName = (role) => {
    const names = {
      admin: 'Admin',
      project_admin: 'Project Admin',
      member: 'Member',
    };
    return names[role] || role;
  };

  return (
    <div className="space-y-6">
      {/* Current Members */}
      <div>
        <h3 className="text-lg font-semibold text-slate-900 mb-3">
          Current Members ({project.members?.length || 0})
        </h3>
        <div className="space-y-2 max-h-64 overflow-y-auto">
          {project.members?.map((member) => (
            <div
              key={member.user._id || member.user}
              className="flex items-center justify-between p-3 bg-slate-50 rounded-lg"
            >
              <div className="flex-1">
                <p className="font-medium text-slate-900">
                  {member.user.fullName || 'Unknown'}
                </p>
                <p className="text-sm text-slate-600">
                  @{member.user.username || 'unknown'}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {permissions.canChangeMemberRoles && member.role !== 'admin' ? (
                  <select
                    value={member.role}
                    onChange={(e) => handleChangeRole(member.user._id || member.user, e.target.value)}
                    className="form-select text-sm py-1"
                  >
                    <option value="project_admin">Project Admin</option>
                    <option value="member">Member</option>
                  </select>
                ) : (
                  <span className={`badge ${getRoleBadgeClass(member.role)}`}>
                    {getRoleDisplayName(member.role)}
                  </span>
                )}
                {permissions.canRemoveMembers && member.role !== 'admin' && (
                  <button
                    onClick={() => handleRemoveMember(member.user._id || member.user)}
                    className="text-danger-600 hover:text-danger-700 text-sm font-medium"
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Add New Member */}
      {permissions.canAddMembers && (
        <div>
          <h3 className="text-lg font-semibold text-slate-900 mb-3">
            Add New Member
          </h3>
          
          <form onSubmit={handleSearch} className="space-y-3">
            <div className="flex gap-2">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by username, email, or name"
                className="form-input flex-1"
              />
              <button
                type="submit"
                disabled={isSearching}
                className="btn btn-secondary"
              >
                {isSearching ? <LoadingSpinner size="sm" /> : 'Search'}
              </button>
            </div>

            {searchResults.length > 0 && (
              <div className="space-y-2">
                {searchResults.map((user) => {
                  const isAlreadyMember = project.members?.some(
                    (m) => (m.user._id || m.user) === user._id
                  );

                  return (
                    <div
                      key={user._id}
                      className={`flex items-center justify-between p-3 rounded-lg ${
                        selectedUser?._id === user._id
                          ? 'bg-primary-50 border-2 border-primary-500'
                          : 'bg-slate-50'
                      }`}
                    >
                      <div>
                        <p className="font-medium text-slate-900">
                          {user.fullName}
                        </p>
                        <p className="text-sm text-slate-600">
                          @{user.username} • {user.email}
                        </p>
                      </div>
                      {isAlreadyMember ? (
                        <span className="text-sm text-slate-500">
                          Already a member
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setSelectedUser(user)}
                          className="btn btn-secondary btn-sm"
                        >
                          {selectedUser?._id === user._id ? 'Selected' : 'Select'}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {selectedUser && (
              <div className="flex gap-3 items-end">
                <div className="flex-1">
                  <label className="form-label">Role</label>
                  <select
                    value={selectedRole}
                    onChange={(e) => setSelectedRole(e.target.value)}
                    className="form-select"
                  >
                    <option value="project_admin">Project Admin</option>
                    <option value="member">Member</option>
                  </select>
                </div>
                <button
                  type="button"
                  onClick={handleAddMember}
                  disabled={isAdding}
                  className="btn btn-primary flex items-center gap-2"
                >
                  {isAdding ? (
                    <>
                      <LoadingSpinner size="sm" />
                      Adding...
                    </>
                  ) : (
                    'Add Member'
                  )}
                </button>
              </div>
            )}
          </form>
        </div>
      )}
    </div>
  );
};

export default ManageMembersModal;
