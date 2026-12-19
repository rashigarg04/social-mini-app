import { Link, useNavigate } from 'react-router-dom';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import Sidebar from '../components/Sidebar';
import RightPanel from '../components/RightPanel';
import CreatePost from '../components/CreatePost';

function CreatePostPage() {
  const navigate = useNavigate();

  const handleCreated = () => {
    navigate('/');
  };

  return (
    <div className="app-shell">
      <Sidebar />

      <main className="main-column">
        <div className="card feed-header">
          <div className="feed-header-title">
            <h1>Create a Post</h1>
            <p>Share text, an image, or both with everyone</p>
          </div>
          <Link to="/" className="btn btn-secondary btn-sm">
            <ArrowBackRoundedIcon fontSize="small" />
            <span>Back</span>
          </Link>
        </div>

        <CreatePost
          onPostCreated={handleCreated}
          placeholder="Write something inspiring, ask a question, or share a photo..."
        />
      </main>

      <RightPanel />
    </div>
  );
}

export default CreatePostPage;
