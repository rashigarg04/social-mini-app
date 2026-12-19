import { useRef, useState } from 'react';
import ImageOutlinedIcon from '@mui/icons-material/ImageOutlined';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import SendRoundedIcon from '@mui/icons-material/SendRounded';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { postService } from '../services/postService';
import { getErrorMessage } from '../utils/formatDate';
import UserAvatar from './UserAvatar';
import ErrorMessage from './ErrorMessage';

const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];
const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

function CreatePost({ onPostCreated, placeholder = "What's on your mind? Share an update or photo..." }) {
  const { user, refreshUser } = useAuth();
  const { showToast } = useToast();
  const fileInputRef = useRef(null);

  const [content, setContent] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const clearImage = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setImageFile(null);
    setPreviewUrl('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleFileChange = (e) => {
    setError('');
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      setError('Unsupported file format. Please choose a JPG, PNG, WebP, or GIF image.');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    if (file.size > MAX_SIZE_BYTES) {
      setError('Image is too large. Maximum allowed size is 5 MB.');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const trimmedContent = content.trim();
    if (!trimmedContent && !imageFile) {
      setError('Please write some text or select an image to create a post.');
      return;
    }

    setSubmitting(true);
    try {
      const data = await postService.createPost({
        content: trimmedContent,
        imageFile,
      });
      setContent('');
      clearImage();
      showToast('Post published successfully!', 'success');
      refreshUser().catch(() => {});
      if (onPostCreated) {
        onPostCreated(data.post);
      }
    } catch (err) {
      const msg = getErrorMessage(err, 'Failed to publish post.');
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="card composer-card" onSubmit={handleSubmit} noValidate>
      <div className="composer-top">
        <UserAvatar src={user?.profileImage} username={user?.username} size={42} />
        <div className="composer-input-wrap">
          <label htmlFor="create-post-textarea" className="sr-only">
            Create a post
          </label>
          <textarea
            id="create-post-textarea"
            className="composer-textarea"
            placeholder={placeholder}
            value={content}
            onChange={(e) => {
              setContent(e.target.value);
              if (error) setError('');
            }}
            maxLength={2000}
            disabled={submitting}
          />
          <div className="composer-char-count">{content.length}/2000</div>
        </div>
      </div>

      {previewUrl && (
        <div className="composer-preview">
          <img src={previewUrl} alt="Selected upload preview" />
          <button
            type="button"
            className="composer-remove-img"
            onClick={clearImage}
            disabled={submitting}
            aria-label="Remove selected image"
          >
            <CloseRoundedIcon fontSize="small" />
          </button>
        </div>
      )}

      {error && <ErrorMessage message={error} />}

      <div className="composer-actions">
        <div className="composer-tools">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={handleFileChange}
            className="sr-only"
            id="post-image-input"
            disabled={submitting}
          />
          <button
            type="button"
            className="composer-tool-btn"
            onClick={() => fileInputRef.current?.click()}
            disabled={submitting}
          >
            <ImageOutlinedIcon fontSize="small" />
            <span>{imageFile ? 'Change Image' : 'Add Photo'}</span>
          </button>
        </div>

        <button
          type="submit"
          className="btn btn-primary"
          disabled={submitting || (!content.trim() && !imageFile)}
        >
          {submitting ? (
            <>
              <span className="spinner sm" style={{ borderTopColor: '#fff', borderRightColor: '#fff' }} />
              <span>Publishing...</span>
            </>
          ) : (
            <>
              <SendRoundedIcon fontSize="small" />
              <span>Post</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}

export default CreatePost;
