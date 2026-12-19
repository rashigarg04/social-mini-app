import { Link } from 'react-router-dom';
import HomeRoundedIcon from '@mui/icons-material/HomeRounded';

function NotFoundPage() {
  return (
    <main className="not-found-page">
      <div className="card not-found-card">
        <div className="not-found-code">404</div>
        <h1>Page not found</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.94rem' }}>
          The page you&apos;re looking for doesn&apos;t exist or may have been moved.
        </p>
        <Link to="/" className="btn btn-primary">
          <HomeRoundedIcon fontSize="small" />
          <span>Back to Social Feed</span>
        </Link>
      </div>
    </main>
  );
}

export default NotFoundPage;
