import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import useAuthStore from '../store/authStore';
import useToastStore from '../store/toastStore';
import { parseApiError } from '../utils/errorHandler';
import { validateForm } from '../utils/validation';
import LoadingSpinner from '../components/LoadingSpinner';

const Login = () => {
  const navigate = useNavigate();
  const login = useAuthStore((state) => state.login);
  const resendVerificationEmail = useAuthStore((state) => state.resendVerificationEmail);
  const addToast = useToastStore((state) => state.addToast);

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [showResendVerification, setShowResendVerification] = useState(false);
  const [isResendingEmail, setIsResendingEmail] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleResendVerification = async () => {
    if (!formData.email) {
      addToast({
        type: 'error',
        message: 'Please enter your email address first.',
      });
      return;
    }

    setIsResendingEmail(true);
    try {
      await resendVerificationEmail(formData.email);
      addToast({
        type: 'success',
        message: 'Verification email sent! Please check your inbox.',
      });
      setShowResendVerification(false);
    } catch (error) {
      const { message } = parseApiError(error);
      addToast({
        type: 'error',
        message: message,
      });
    } finally {
      setIsResendingEmail(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const validationErrors = validateForm(formData, {
      email: { required: true, email: true, label: 'Email' },
      password: { required: true, label: 'Password' },
    });

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsLoading(true);
    setErrors({});
    setShowResendVerification(false);

    try {
      await login(formData.email, formData.password);
      addToast({
        type: 'success',
        message: 'Login successful! Welcome back.',
      });
      navigate('/dashboard');
    } catch (error) {
      const { message, fieldErrors } = parseApiError(error);
      setErrors(fieldErrors);

      if (message.toLowerCase().includes('verify your email')) {
        setShowResendVerification(true);
      }

      addToast({
        type: 'error',
        message: message,
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Animated Neon Background Orbs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-20 w-96 h-96 bg-purple-500/30 rounded-full blur-3xl animate-float"></div>
        <div className="absolute bottom-20 right-20 w-80 h-80 bg-indigo-500/20 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }}></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-violet-500/20 rounded-full blur-3xl animate-float" style={{ animationDelay: '4s' }}></div>
      </div>

      <div className="relative min-h-screen flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          {/* Header */}
          <div className="text-center mb-8 animate-slide-down">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-purple-600 via-violet-600 to-indigo-600 rounded-2xl mb-6 shadow-2xl shadow-purple-500/50 transform hover:scale-110 transition-all duration-300 animate-pulse-glow">
              <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <h1 className="text-5xl font-bold gradient-text mb-3 animate-glow-pulse">
              Welcome Back
            </h1>
            <p className="text-slate-200 text-lg">Sign in to continue your journey</p>
          </div>

          {/* Glassmorphism Card */}
          <div className="card-premium animate-slide-up">
            <div className="p-8">
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Email Input */}
                <div className="group">
                  <label htmlFor="email" className="form-label group-focus-within:text-purple-400">
                    Email Address
                  </label>
                  <div className="relative">
                    <div className="input-icon">
                      <svg className="h-5 w-5 text-slate-400 group-focus-within:text-purple-400 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207" />
                      </svg>
                    </div>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      className={`form-input form-input-icon ${errors.email ? 'form-input-error' : ''}`}
                      placeholder="you@example.com"
                      disabled={isLoading}
                    />
                  </div>
                  {errors.email && (
                    <p className="form-error animate-shake">
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                      </svg>
                      {errors.email}
                    </p>
                  )}
                </div>

                {/* Password Input */}
                <div className="group">
                  <label htmlFor="password" className="form-label group-focus-within:text-purple-400">
                    Password
                  </label>
                  <div className="relative">
                    <div className="input-icon">
                      <svg className="h-5 w-5 text-slate-400 group-focus-within:text-purple-400 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                      </svg>
                    </div>
                    <input
                      type="password"
                      id="password"
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      className={`form-input form-input-icon ${errors.password ? 'form-input-error' : ''}`}
                      placeholder="••••••••"
                      disabled={isLoading}
                    />
                  </div>
                  {errors.password && (
                    <p className="form-error animate-shake">
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                      </svg>
                      {errors.password}
                    </p>
                  )}
                </div>

                {/* Resend Verification Alert */}
                {showResendVerification && (
                  <div className="alert alert-info animate-slide-down">
                    <div className="flex items-start gap-3">
                      <div className="flex-shrink-0">
                        <svg className="w-5 h-5 text-blue-300 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                        </svg>
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-blue-100 mb-2">
                          Haven't received the verification email?
                        </p>
                        <button
                          type="button"
                          onClick={handleResendVerification}
                          disabled={isResendingEmail}
                          className="text-sm font-semibold text-blue-200 hover:text-blue-100 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 underline"
                        >
                          {isResendingEmail ? (
                            <>
                              <LoadingSpinner size="sm" />
                              <span className="ml-2">Sending...</span>
                            </>
                          ) : (
                            'Resend Verification Email'
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Forgot Password Link */}
                <div className="flex items-center justify-end">
                  <Link
                    to="/forgot-password"
                    className="text-sm font-semibold text-purple-300 hover:text-purple-200 transition-colors duration-200 hover:underline"
                  >
                    Forgot password?
                  </Link>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={isLoading}
                  className="btn btn-primary w-full neon-purple text-lg font-bold"
                >
                  {isLoading ? (
                    <>
                      <LoadingSpinner size="sm" />
                      <span>Signing in...</span>
                    </>
                  ) : (
                    'Sign In'
                  )}
                </button>
              </form>
            </div>

            {/* Footer */}
            <div className="card-footer text-center">
              <p className="text-sm text-slate-400">
                Don't have an account?{' '}
                <Link
                  to="/register"
                  className="font-semibold text-purple-300 hover:text-purple-200 transition-colors duration-200 hover:underline"
                >
                  Sign up for free
                </Link>
              </p>
            </div>
          </div>

          {/* Additional Info */}
          <p className="text-center text-xs text-slate-400 mt-6 animate-fade-in">
            🔒 Secured with end-to-end encryption
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
