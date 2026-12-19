import { NavLink } from 'react-router-dom';
import HomeRoundedIcon from '@mui/icons-material/HomeRounded';
import AddCircleOutlineRoundedIcon from '@mui/icons-material/AddCircleOutlineRounded';
import PersonOutlineRoundedIcon from '@mui/icons-material/PersonOutlineRounded';
import LoginRoundedIcon from '@mui/icons-material/LoginRounded';
import { useAuth } from '../context/AuthContext';
import UserAvatar from './UserAvatar';

function Sidebar() {
  const { user, isAuthenticated } = useAuth();

  return (
    <aside className="sidebar" aria-label="Main navigation">
      <nav className="card sidebar-nav">
        <NavLink to="/" end className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}>
          <HomeRoundedIcon />
          <span>Social Feed</span>
        </NavLink>

        {isAuthenticated ? (
          <>
            <NavLink
              to="/create"
              className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}
            >
              <AddCircleOutlineRoundedIcon />
              <span>Create Post</span>
            </NavLink>
            <NavLink
              to="/profile"
              className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}
            >
              <PersonOutlineRoundedIcon />
              <span>Profile</span>
            </NavLink>
          </>
        ) : (
          <NavLink
            to="/login"
            className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}
          >
            <LoginRoundedIcon />
            <span>Log in / Sign up</span>
          </NavLink>
        )}
      </nav>

      {isAuthenticated && user && (
        <div className="card sidebar-profile-card">
          <UserAvatar src={user.profileImage} username={user.username} size={56} />
          <div>
            <div className="sidebar-profile-name">{user.username}</div>
            <div className="sidebar-profile-handle">{user.email}</div>
          </div>
          <NavLink to="/profile" className="btn btn-secondary btn-sm btn-block">
            View Profile
          </NavLink>
        </div>
      )}
    </aside>
  );
}

export default Sidebar;
