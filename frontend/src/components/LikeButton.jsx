import FavoriteRoundedIcon from '@mui/icons-material/FavoriteRounded';
import FavoriteBorderRoundedIcon from '@mui/icons-material/FavoriteBorderRounded';

function LikeButton({ liked, count, disabled, onToggle }) {
  return (
    <button
      type="button"
      className={`post-action-btn${liked ? ' liked' : ''}`}
      onClick={onToggle}
      disabled={disabled}
      aria-pressed={liked}
      aria-label={liked ? 'Unlike post' : 'Like post'}
    >
      {liked ? <FavoriteRoundedIcon fontSize="small" /> : <FavoriteBorderRoundedIcon fontSize="small" />}
      <span>{count > 0 ? `${count} ${count === 1 ? 'Like' : 'Likes'}` : 'Like'}</span>
    </button>
  );
}

export default LikeButton;
