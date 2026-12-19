import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ChatBubbleOutlineRoundedIcon from '@mui/icons-material/ChatBubbleOutlineRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { postService } from '../services/postService';
import {
  formatLikedBySummary,
  formatRelativeTime,
  getErrorMessage,
} from '../utils/formatDate';
import UserAvatar from './UserAvatar';
import LikeButton from './LikeButton';
import CommentSection from './CommentSection';

function PostCard({ post, onUpdatePost, onDeletePost }) {
  const { user, isAuthenticated, refreshUser } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [showComments, setShowComments] = useState(false);
  const [likeBusy, setLikeBusy] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [loadingComments, setLoadingComments] = useState(false);

  const author = post.user || {};
  const isOwner = Boolean(
    isAuthenticated && user?._id && author?._id && user._id === author._id
  );

  const handleToggleLike = async () => {
    if (!isAuthenticated) {
      showToast('Please log in to like posts.', 'info');
      navigate('/login');
      return;
    }
    if (likeBusy) return;

    const prevLiked = Boolean(post.isLikedByCurrentUser);
    const prevLikes = Array.isArray(post.likes) ? post.likes : [];
    const prevCount = post.likesCount ?? prevLikes.length;

    // Optimistic UI update
    const nextLiked = !prevLiked;
    const optimisticLikes = nextLiked
      ? [...prevLikes.filter((l) => l.user !== user._id), { user: user._id, username: user.username }]
      : prevLikes.filter((l) => l.user !== user._id);

    onUpdatePost(post._id, (current) => ({
      ...current,
      isLikedByCurrentUser: nextLiked,
      likes: optimisticLikes,
      likesCount: optimisticLikes.length,
    }));

    setLikeBusy(true);
    try {
      const data = nextLiked
        ? await postService.likePost(post._id)
        : await postService.unlikePost(post._id);

      onUpdatePost(post._id, (current) => ({
        ...current,
        isLikedByCurrentUser: data.isLikedByCurrentUser,
        likes: data.likes,
        likesCount: data.likesCount,
      }));
    } catch (err) {
      // Rollback on failure
      onUpdatePost(post._id, (current) => ({
        ...current,
        isLikedByCurrentUser: prevLiked,
        likes: prevLikes,
        likesCount: prevCount,
      }));
      showToast(getErrorMessage(err, 'Failed to update like status.'), 'error');
    } finally {
      setLikeBusy(false);
    }
  };

  const handleToggleComments = async () => {
    const nextOpen = !showComments;
    setShowComments(nextOpen);

    if (nextOpen && !loadingComments) {
      setLoadingComments(true);
      try {
        const data = await postService.getComments(post._id);
        onUpdatePost(post._id, (current) => ({
          ...current,
          comments: data.comments,
          commentsCount: data.commentsCount,
        }));
      } catch {
        // Keep currently loaded comments on transient error
      } finally {
        setLoadingComments(false);
      }
    }
  };

  const handleCommentsUpdated = (comments, commentsCount) => {
    onUpdatePost(post._id, (current) => ({
      ...current,
      comments,
      commentsCount,
    }));
  };

  const handleDelete = async () => {
    const confirmed = window.confirm('Are you sure you want to delete this post? This cannot be undone.');
    if (!confirmed) return;

    setDeleting(true);
    try {
      await postService.deletePost(post._id);
      showToast('Post deleted.', 'success');
      refreshUser().catch(() => {});
      if (onDeletePost) onDeletePost(post._id);
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to delete post.'), 'error');
      setDeleting(false);
    }
  };

  const likedSummary = formatLikedBySummary(post.likes);

  return (
    <>
      <article className="card post-card">
        <header className="post-header">
          <div className="post-author">
            <UserAvatar src={author.profileImage} username={author.username} size={42} />
            <div className="post-author-info">
              <div className="post-author-name">{author.username || 'Community Member'}</div>
              <time className="post-timestamp" dateTime={post.createdAt}>
                {formatRelativeTime(post.createdAt)}
              </time>
            </div>
          </div>

          {isOwner && (
            <button
              type="button"
              className="btn btn-danger-ghost btn-sm"
              onClick={handleDelete}
              disabled={deleting}
              aria-label="Delete post"
              title="Delete post"
            >
              <DeleteOutlineRoundedIcon fontSize="small" />
            </button>
          )}
        </header>

        {post.content && <p className="post-content">{post.content}</p>}

        {post.imageUrl && (
          <div className="post-image-wrap">
            <img
              src={post.imageUrl}
              alt={post.content ? post.content.slice(0, 80) : `Post by ${author.username}`}
              className="post-image"
              loading="lazy"
              onClick={() => setLightboxOpen(true)}
            />
          </div>
        )}

        {(post.likesCount > 0 || post.commentsCount > 0) && (
          <div className="post-stats-row">
            <span className="post-liked-names" title={likedSummary}>
              {likedSummary}
            </span>
            <span style={{ whiteSpace: 'nowrap' }}>
              {post.commentsCount} {post.commentsCount === 1 ? 'comment' : 'comments'}
            </span>
          </div>
        )}

        <div className="post-actions-bar">
          <LikeButton
            liked={Boolean(post.isLikedByCurrentUser)}
            count={post.likesCount || 0}
            disabled={likeBusy}
            onToggle={handleToggleLike}
          />
          <button
            type="button"
            className={`post-action-btn${showComments ? ' active-comment' : ''}`}
            onClick={handleToggleComments}
            aria-expanded={showComments}
          >
            <ChatBubbleOutlineRoundedIcon fontSize="small" />
            <span>
              {post.commentsCount > 0
                ? `${post.commentsCount} ${post.commentsCount === 1 ? 'Comment' : 'Comments'}`
                : 'Comment'}
            </span>
          </button>
        </div>

        {showComments && (
          <CommentSection
            postId={post._id}
            comments={post.comments || []}
            onCommentsUpdated={handleCommentsUpdated}
          />
        )}
      </article>

      {lightboxOpen && (
        <div
          className="lightbox-backdrop"
          onClick={() => setLightboxOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Full image preview"
        >
          <button
            type="button"
            className="lightbox-close"
            onClick={() => setLightboxOpen(false)}
            aria-label="Close preview"
          >
            <CloseRoundedIcon />
          </button>
          <img
            src={post.imageUrl}
            alt="Expanded post"
            className="lightbox-img"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </>
  );
}

export default PostCard;
