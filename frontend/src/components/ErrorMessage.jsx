import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import RefreshIcon from '@mui/icons-material/Refresh';

function ErrorMessage({ message, onRetry }) {
  if (!message) return null;

  return (
    <div className="alert-banner alert-error" role="alert">
      <div className="alert-content">
        <ErrorOutlineIcon fontSize="small" />
        <span>{message}</span>
      </div>
      {onRetry && (
        <button type="button" className="btn btn-secondary btn-sm" onClick={onRetry}>
          <RefreshIcon fontSize="small" />
          Retry
        </button>
      )}
    </div>
  );
}

export default ErrorMessage;
