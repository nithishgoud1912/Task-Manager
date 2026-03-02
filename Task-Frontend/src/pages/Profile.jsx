import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuthStore from '../store/authStore';
import useToastStore from '../store/toastStore';
import { parseApiError } from '../utils/errorHandler';
import { validateForm } from '../utils/validation';
import api from '../api/axios';
import LoadingSpinner from '../components/LoadingSpinner';
import Modal from '../components/Modal';

const Profile = () => {
  const navigate = useNavigate();
  const { user, logout, updateUser } = useAuthStore();
  const addToast = useToastStore((state) => state.addToast);

  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const [profileData, setProfileData] = useState({
    fullName: user?.fullName || '',
    email: user?.email || '',
  });

  const [passwordData, setPasswordData] = useState({
    oldPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [errors, setErrors] = useState({});

  const handleProfileChange = (e) => {
    const { name, value } = e.target;
    setProfileData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();

    const validationErrors = validateForm(profileData, {
      fullName: { required: true, minLength: 2, maxLength: 50, label: 'Full Name' },
      email: { required: true, email: true, label: 'Email' },
    });

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsLoading(true);
    setErrors({});

    try {
      const response = await api.patch('/auth/update-profile', profileData);
      updateUser(response.data.data);
      addToast({
        type: 'success',
        message: 'Profile updated successfully!',
      });
      setIsEditingProfile(false);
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

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();

    const validationErrors = validateForm(passwordData, {
      oldPassword: { required: true, label: 'Current Password' },
      newPassword: { required: true, minLength: 8, label: 'New Password' },
      confirmPassword: { required: true, label: 'Confirm Password' },
    });

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      validationErrors.confirmPassword = 'Passwords do not match';
    }

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsLoading(true);
    setErrors({});

    try {
      await api.post('/auth/change-password', {
        oldPassword: passwordData.oldPassword,
        newPassword: passwordData.newPassword,
      });
      addToast({
        type: 'success',
        message: 'Password changed successfully!',
      });
      setIsChangingPassword(false);
      setPasswordData({ oldPassword: '', newPassword: '', confirmPassword: '' });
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

  const handleDeleteAccount = async () => {
    setIsLoading(true);

    try {
      await api.delete('/auth/delete-account');
      addToast({
        type: 'success',
        message: 'Account deleted successfully. Goodbye!',
      });
      await logout();
      navigate('/register');
    } catch (error) {
      const { message } = parseApiError(error);
      addToast({
        type: 'error',
        message: message,
      });
    } finally {
      setIsLoading(false);
      setShowDeleteModal(false);
    }
  };

  const getInitials = (name) => {
    return name
      ?.split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2) || 'U';
  };

  return (
    <div className="min-h-screen relative overflow-hidden py-8 px-4">
      {/* Animated Background Orbs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 right-20 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl animate-float"></div>
        <div className="absolute bottom-20 left-20 w-80 h-80 bg-indigo-500/20 rounded-full blur-3xl animate-float" style={{ animationDelay: '3s' }}></div>
      </div>

      <div className="relative max-w-5xl mx-auto">
        {/* Header */}
        <div className="mb-8 animate-slide-down">
          <button
            onClick={() => navigate('/dashboard')}
            className="text-purple-300 hover:text-purple-200 font-semibold mb-4 flex items-center gap-2 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            <span>Back to Dashboard</span>
          </button>
          <h1 className="text-5xl font-bold gradient-text mb-2">Profile Settings</h1>
          <p className="text-slate-300 text-lg">Manage your account settings and preferences</p>
        </div>

        {/* Profile Header Card */}
        <div className="card-premium mb-6 animate-slide-up">
          <div className="p-8">
            <div className="flex items-center gap-6">
              <div className="avatar avatar-lg animate-pulse-glow">
                {getInitials(user?.fullName)}
              </div>
              <div className="flex-1">
                <h2 className="text-3xl font-bold text-slate-100 mb-1">{user?.fullName}</h2>
                <p className="text-slate-300 mb-2">@{user?.username}</p>
                <div className="flex items-center gap-3">
                  {user?.isEmailVerified ? (
                    <span className="badge badge-completed">
                      <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                      <span>Verified</span>
                    </span>
                  ) : (
                    <span className="badge badge-pending">
                      <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                      </svg>
                      <span>Not Verified</span>
                    </span>
                  )}
                  <span className="badge badge-admin capitalize">{user?.role || 'User'}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Account Information Card */}
          <div className="card-premium animate-slide-up" style={{ animationDelay: '0.1s' }}>
            <div className="card-header">
              <h2 className="text-xl font-bold text-slate-100">Account Information</h2>
            </div>
            <div className="card-body">
              {!isEditingProfile ? (
                <div className="space-y-5">
                  <div>
                    <label className="text-sm font-semibold text-slate-400 uppercase tracking-wide">Full Name</label>
                    <p className="text-lg text-slate-100 mt-1">{user?.fullName}</p>
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-slate-400 uppercase tracking-wide">Email</label>
                    <p className="text-lg text-slate-100 mt-1">{user?.email}</p>
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-slate-400 uppercase tracking-wide">Username</label>
                    <p className="text-lg text-slate-100 mt-1">@{user?.username}</p>
                  </div>
                  <button
                    onClick={() => setIsEditingProfile(true)}
                    className="btn btn-primary w-full flex items-center gap-2 justify-center"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                    <span>Edit Profile</span>
                  </button>
                </div>
              ) : (
                <form onSubmit={handleProfileSubmit} className="space-y-4">
                  <div className="form-group">
                    <label htmlFor="fullName" className="form-label">
                      Full Name
                    </label>
                    <input
                      type="text"
                      id="fullName"
                      name="fullName"
                      value={profileData.fullName}
                      onChange={handleProfileChange}
                      className={`form-input ${errors.fullName ? 'form-input-error' : ''}`}
                      disabled={isLoading}
                    />
                    {errors.fullName && <p className="form-error">{errors.fullName}</p>}
                  </div>

                  <div className="form-group">
                    <label htmlFor="email" className="form-label">
                      Email
                    </label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={profileData.email}
                      onChange={handleProfileChange}
                      className={`form-input ${errors.email ? 'form-input-error' : ''}`}
                      disabled={isLoading}
                    />
                    {errors.email && <p className="form-error">{errors.email}</p>}
                  </div>

                  <div className="flex gap-3">
                    <button
                      type="submit"
                      disabled={isLoading}
                      className="btn btn-primary flex-1 flex items-center gap-2 justify-center"
                    >
                      {isLoading ? (
                        <>
                          <LoadingSpinner size="sm" />
                          <span>Saving...</span>
                        </>
                      ) : (
                        'Save Changes'
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsEditingProfile(false);
                        setProfileData({ fullName: user?.fullName || '', email: user?.email || '' });
                        setErrors({});
                      }}
                      className="btn btn-secondary"
                      disabled={isLoading}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>

          {/* Change Password Card */}
          <div className="card-premium animate-slide-up" style={{ animationDelay: '0.2s' }}>
            <div className="card-header">
              <h2 className="text-xl font-bold text-slate-100">Change Password</h2>
            </div>
            <div className="card-body">
              {!isChangingPassword ? (
                <div className="space-y-4">
                  <p className="text-slate-300 text-sm">
                    Keep your account secure by regularly updating your password
                  </p>
                  <button
                    onClick={() => setIsChangingPassword(true)}
                    className="btn btn-primary w-full flex items-center gap-2 justify-center"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                    </svg>
                    <span>Change Password</span>
                  </button>
                </div>
              ) : (
                <form onSubmit={handlePasswordSubmit} className="space-y-4">
                  <div className="form-group">
                    <label htmlFor="oldPassword" className="form-label">
                      Current Password
                    </label>
                    <input
                      type="password"
                      id="oldPassword"
                      name="oldPassword"
                      value={passwordData.oldPassword}
                      onChange={handlePasswordChange}
                      className={`form-input ${errors.oldPassword ? 'form-input-error' : ''}`}
                      disabled={isLoading}
                    />
                    {errors.oldPassword && <p className="form-error">{errors.oldPassword}</p>}
                  </div>

                  <div className="form-group">
                    <label htmlFor="newPassword" className="form-label">
                      New Password
                    </label>
                    <input
                      type="password"
                      id="newPassword"
                      name="newPassword"
                      value={passwordData.newPassword}
                      onChange={handlePasswordChange}
                      className={`form-input ${errors.newPassword ? 'form-input-error' : ''}`}
                      disabled={isLoading}
                    />
                    {errors.newPassword && <p className="form-error">{errors.newPassword}</p>}
                  </div>

                  <div className="form-group">
                    <label htmlFor="confirmPassword" className="form-label">
                      Confirm New Password
                    </label>
                    <input
                      type="password"
                      id="confirmPassword"
                      name="confirmPassword"
                      value={passwordData.confirmPassword}
                      onChange={handlePasswordChange}
                      className={`form-input ${errors.confirmPassword ? 'form-input-error' : ''}`}
                      disabled={isLoading}
                    />
                    {errors.confirmPassword && <p className="form-error">{errors.confirmPassword}</p>}
                  </div>

                  <div className="flex gap-3">
                    <button
                      type="submit"
                      disabled={isLoading}
                      className="btn btn-primary flex-1 flex items-center gap-2 justify-center"
                    >
                      {isLoading ? (
                        <>
                          <LoadingSpinner size="sm" />
                          <span>Changing...</span>
                        </>
                      ) : (
                        'Change Password'
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsChangingPassword(false);
                        setPasswordData({ oldPassword: '', newPassword: '', confirmPassword: '' });
                        setErrors({});
                      }}
                      className="btn btn-secondary"
                      disabled={isLoading}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* Danger Zone Card */}
        <div className="card-premium mt-6 border-2 border-rose-500/30 animate-slide-up" style={{ animationDelay: '0.3s' }}>
          <div className="card-header bg-gradient-to-r from-rose-900/30 to-red-900/30 border-b border-rose-500/30">
            <h2 className="text-xl font-bold text-rose-300">Danger Zone</h2>
          </div>
          <div className="card-body">
            <div className="space-y-4">
              <div>
                <h3 className="font-bold text-slate-100 mb-2 flex items-center gap-2">
                  <svg className="w-5 h-5 text-rose-400" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  Delete Account
                </h3>
                <p className="text-slate-300 mb-4 text-sm">
                  Once you delete your account, there is no going back. All your projects, tasks, and data will be permanently deleted.
                </p>
                <button
                  onClick={() => setShowDeleteModal(true)}
                  className="btn btn-danger flex items-center gap-2"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                  <span>Delete My Account</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <Modal isOpen={showDeleteModal} onClose={() => setShowDeleteModal(false)} title="Delete Account">
        <div className="space-y-4">
          <div className="alert alert-error">
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            <p className="font-bold">Warning: This action cannot be undone!</p>
          </div>
          <p className="text-slate-200">
            Are you absolutely sure you want to delete your account? This will permanently delete:
          </p>
          <ul className="list-disc list-inside text-slate-300 space-y-1 ml-2">
            <li>Your profile and account information</li>
            <li>All projects you created</li>
            <li>All tasks you created</li>
            <li>Your membership in all projects</li>
          </ul>
          <p className="text-slate-200 font-semibold">
            This action is permanent and cannot be reversed.
          </p>
          <div className="flex gap-3 pt-4">
            <button
              onClick={handleDeleteAccount}
              disabled={isLoading}
              className="btn btn-danger flex-1 flex items-center gap-2 justify-center"
            >
              {isLoading ? (
                <>
                  <LoadingSpinner size="sm" />
                  <span>Deleting...</span>
                </>
              ) : (
                'Yes, Delete My Account'
              )}
            </button>
            <button
              onClick={() => setShowDeleteModal(false)}
              className="btn btn-secondary"
              disabled={isLoading}
            >
              Cancel
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default Profile;
