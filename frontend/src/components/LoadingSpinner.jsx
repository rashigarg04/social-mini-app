function LoadingSpinner({ label = 'Loading...', fullscreen = false, size = 'md' }) {
  return (
    <div className={`spinner-wrapper${fullscreen ? ' fullscreen' : ''}`} role="status" aria-live="polite">
      <div className={`spinner${size === 'sm' ? ' sm' : ''}`} aria-hidden="true" />
      {label && <span>{label}</span>}
    </div>
  );
}

export default LoadingSpinner;
