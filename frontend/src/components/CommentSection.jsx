import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import SendRoundedIcon from '@mui/icons-material/SendRounded';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { postService } from '../services/postService';
import { formatRelativeTime, getErrorMessage } from '../utils/formatDate';
import UserAvatar from './UserAvatar';
import ErrorMessage from './ErrorMessage';

function CommentSection({ postId, comments = [], onCommentsUpdated }) {
  const { user, isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [text, setText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!isAuthenticated) {
      showToast('Please log in to add a comment.', 'info');
      navigate('/login');
      return;
    }

    const trimmed = text.trim();
    if (!trimmed) {
      setError('Please write a comment before posting.');
      return;
    }

    setSubmitting(true);
    try {
      const data = await postService.addComment(postId, trimmed);
      setText('');
      onCommentsUpdated(data.comments, data.commentsCount);
      showToast('Comment posted!', 'success', 2200);
    } catch (err) {
      const msg = getErrorMessage(err, 'Could not add comment.');
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="comments-section">
      <form className="comment-form" onSubmit={handleSubmit}>
        <UserAvatar
          src={user?.profileImage}
          username={user?.username || 'G'}
          size={34}
        />
        <label htmlFor={`comment-${postId}`} className="sr-only">
          Write a comment
        </label>
        <input
          id={`comment-${postId}`}
          type="text"
          className="comment-input"
          placeholder={isAuthenticated ? 'Write a comment...' : 'Log in to join the conversation...'}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            if (error) setError('');
          }}
          maxLength={1000}
          disabled={submitting}
        />
        <button
          type="submit"
          className="btn btn-primary btn-sm"
          disabled={submitting || !text.trim()}
          aria-label="Send comment"
        >
          <SendRoundedIcon fontSize="small" />
        </button>
      </form>

      {error && <ErrorMessage message={error} />}

      {comments.length === 0 ? (
        <p className="comments-empty">No comments yet. Be the first to share your thoughts!</p>
      ) : (
        <div className="comment-list">
          {comments.map((comment) => (
            <div key={comment._id || `${comment.user}-${comment.createdAt}`} className="comment-item">
              <UserAvatar
                src={comment.profileImage}
                username={comment.username}
                size={32}
              />
              <div className="comment-bubble">
                <div className="comment-meta">
                  <span className="comment-username">{comment.username}</span>
                  <span className="comment-time">{formatRelativeTime(comment.createdAt)}</span>
                </div>
                <p className="comment-text">{comment.text}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default CommentSection;
