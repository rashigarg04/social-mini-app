import TrendingUpRoundedIcon from '@mui/icons-material/TrendingUpRounded';
import TipsAndUpdatesOutlinedIcon from '@mui/icons-material/TipsAndUpdatesOutlined';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function RightPanel({ totalPosts = 0 }) {
  const { isAuthenticated, stats } = useAuth();

  return (
    <aside className="right-panel" aria-label="Community overview">
      <div className="card panel-card">
        <div className="panel-title">
          <TrendingUpRoundedIcon fontSize="small" color="primary" />
          <span>{isAuthenticated ? 'Your Activity' : 'Community Pulse'}</span>
        </div>
        <div className="panel-list">
          <div className="panel-stat-row">
            <span className="panel-stat-label">Feed Posts</span>
            <span className="panel-stat-value">{totalPosts}</span>
          </div>
          {isAuthenticated && (
            <>
              <div className="panel-stat-row">
                <span className="panel-stat-label">Your Posts</span>
                <span className="panel-stat-value">{stats.postsCount}</span>
              </div>
              <div className="panel-stat-row">
                <span className="panel-stat-label">Likes Received</span>
                <span className="panel-stat-value">{stats.totalLikesReceived}</span>
              </div>
            </>
          )}
        </div>
      </div>

      <div className="card panel-card">
        <div className="panel-title">
          <TipsAndUpdatesOutlinedIcon fontSize="small" sx={{ color: '#7c3aed' }} />
          <span>Sharing Tips</span>
        </div>
        <div className="panel-list">
          <p className="panel-tip">
            <span className="panel-tip-dot" />
            <span>Share text updates, photos, or both — either one is enough to post.</span>
          </p>
          <p className="panel-tip">
            <span className="panel-tip-dot" />
            <span>Supported images: JPG, PNG, WebP, or GIF up to 5 MB via Cloudinary.</span>
          </p>
          <p className="panel-tip">
            <span className="panel-tip-dot" />
            <span>Like posts and join conversations in real time with persistent storage.</span>
          </p>
        </div>
        {!isAuthenticated && (
          <Link to="/signup" className="btn btn-primary btn-sm btn-block" style={{ marginTop: 14 }}>
            Join PulseSocial
          </Link>
        )}
      </div>
    </aside>
  );
}

export default RightPanel;
