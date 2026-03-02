import useToastStore from '../store/toastStore';

const Toast = () => {
  const { toasts, removeToast } = useToastStore();

  const getToastStyles = (type) => {
    const styles = {
      success: 'alert-success',
      error: 'alert-error',
      warning: 'alert-warning',
      info: 'alert-info',
    };
    return styles[type] || 'alert-info';
  };

  const getIcon = (type) => {
    const icons = {
      success: '✓',
      error: '✕',
      warning: '⚠',
      info: 'ℹ',
    };
    return icons[type] || 'ℹ';
  };

  return (
    <div className="fixed top-4 right-4 z-50 space-y-2">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`alert ${getToastStyles(toast.type)} shadow-lg min-w-[300px] max-w-md animate-slide-down`}
        >
          <div className="flex items-start gap-3">
            <span className="text-lg font-bold">{getIcon(toast.type)}</span>
            <div className="flex-1">
              {toast.title && (
                <h4 className="font-semibold">{toast.title}</h4>
              )}
              <p className="text-sm">{toast.message}</p>
            </div>
            <button
              onClick={() => removeToast(toast.id)}
              className="text-lg hover:opacity-70 transition-opacity"
            >
              ×
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};

export default Toast;
