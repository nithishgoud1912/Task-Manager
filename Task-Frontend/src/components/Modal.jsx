const Modal = ({ isOpen, onClose, title, children, size = 'md' }) => {
  if (!isOpen) return null;

  const sizeClasses = {
    sm: 'max-w-md',
    md: 'max-w-2xl',
    lg: 'max-w-4xl',
    xl: 'max-w-6xl',
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className={`modal-content ${sizeClasses[size]}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="card-header flex items-center justify-between">
          <h2 className="text-2xl font-bold gradient-text">{title}</h2>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-purple-300 text-3xl leading-none transition-colors transform hover:scale-110 hover:rotate-90 duration-300"
            aria-label="Close modal"
          >
            ×
          </button>
        </div>
        <div className="card-body">{children}</div>
      </div>
    </div>
  );
};

export default Modal;
