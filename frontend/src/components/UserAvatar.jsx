import { getInitials } from '../utils/formatDate';

function UserAvatar({ src, username = 'User', size = 40 }) {
  const fontSize = Math.max(12, Math.round(size * 0.38));

  return (
    <div
      className="user-avatar"
      style={{ width: size, height: size, fontSize }}
      aria-label={username}
    >
      {src ? (
        <img src={src} alt={`${username}'s avatar`} loading="lazy" />
      ) : (
        <span>{getInitials(username)}</span>
      )}
    </div>
  );
}

export default UserAvatar;
