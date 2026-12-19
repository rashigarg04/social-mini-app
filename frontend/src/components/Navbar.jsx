import { Link, useNavigate } from 'react-router-dom';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import LogoutIcon from '@mui/icons-material/Logout';
import { useAuth } from '../context/AuthContext';
import UserAvatar from './UserAvatar';

function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand-link" aria-label="PulseSocial Home">
          <span className="brand-badge">
            <AutoAwesomeIcon fontSize="small" />
          </span>
          <span>
            Pulse<span className="brand-text-accent">Social</span>
          </span>
        </Link>

        <div className="navbar-actions">
          {isAuthenticated ? (
            <>
              <Link to="/profile" className="navbar-user-chip" title="View profile">
                <UserAvatar
                  src={user.profileImage}
                  username={user.username}
                  size={30}
                />
                <span className="navbar-username">{user.username}</span>
              </Link>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={handleLogout}
                aria-label="Log out"
              >
                <LogoutIcon fontSize="small" />
                <span className="navbar-username">Logout</span>
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost btn-sm">
                Log in
              </Link>
              <Link to="/signup" className="btn btn-primary btn-sm">
                Sign up
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

export default Navbar;
