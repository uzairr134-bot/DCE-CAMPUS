function Modal({ children, onClose }) {
  function handleBackdropClick(e) {
    if (e.target === e.currentTarget) onClose()
  }

  return (
    <div
      className="modal-backdrop show"
      onClick={handleBackdropClick}
      style={{ position: 'fixed', inset: 0, zIndex: 1000, padding: 0, overflow: 'auto' }}
    >
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        style={{
          position: 'relative',
          width: '100%',
          minHeight: '100vh',
          maxHeight: 'none',
          margin: 0,
          borderRadius: 0,
          overflow: 'visible',
          padding: 'clamp(24px, 5vw, 64px)',
          paddingTop: '80px'
        }}
      >
        <button className="modal-close" onClick={onClose} aria-label="Close report">✕</button>
        {children}
      </div>
    </div>
  )
}

export default Modal
