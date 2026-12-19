import { NavLink } from 'react-router-dom';
import HomeRoundedIcon from '@mui/icons-material/HomeRounded';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import PersonOutlineRoundedIcon from '@mui/icons-material/PersonOutlineRounded';
import LoginRoundedIcon from '@mui/icons-material/LoginRounded';
import { useAuth } from '../context/AuthContext';

function BottomNav() {
  const { isAuthenticated } = useAuth();

  return (
    <nav className="bottom-nav" aria-label="Mobile navigation">
      <NavLink to="/" end className={({ isActive }) => `bottom-nav-link${isActive ? ' active' : ''}`}>
        <HomeRoundedIcon fontSize="small" />
        <span>Feed</span>
      </NavLink>

      <NavLink to={isAuthenticated ? '/create' : '/login'} className="bottom-nav-create" aria-label="Create post">
        <AddRoundedIcon />
      </NavLink>

      {isAuthenticated ? (
        <NavLink
          to="/profile"
          className={({ isActive }) => `bottom-nav-link${isActive ? ' active' : ''}`}
        >
          <PersonOutlineRoundedIcon fontSize="small" />
          <span>Profile</span>
        </NavLink>
      ) : (
        <NavLink
          to="/login"
          className={({ isActive }) => `bottom-nav-link${isActive ? ' active' : ''}`}
        >
          <LoginRoundedIcon fontSize="small" />
          <span>Login</span>
        </NavLink>
      )}
    </nav>
  );
}

export default BottomNav;
