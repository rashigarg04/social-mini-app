import { Link } from 'react-router-dom';
import RefreshRoundedIcon from '@mui/icons-material/RefreshRounded';
import ForumOutlinedIcon from '@mui/icons-material/ForumOutlined';
import ExpandMoreRoundedIcon from '@mui/icons-material/ExpandMoreRounded';
import { useAuth } from '../context/AuthContext';
import { usePosts } from '../hooks/usePosts';
import Sidebar from '../components/Sidebar';
import RightPanel from '../components/RightPanel';
import CreatePost from '../components/CreatePost';
import PostCard from '../components/PostCard';
import PostSkeleton from '../components/PostSkeleton';
import ErrorMessage from '../components/ErrorMessage';

function FeedPage() {
  const { isAuthenticated } = useAuth();
  const {
    posts,
    pagination,
    loading,
    loadingMore,
    refreshing,
    error,
    refresh,
    loadMore,
    prependPost,
    replacePost,
    removePost,
  } = usePosts({ limit: 8 });

  return (
    <div className="app-shell">
      <Sidebar />

      <main className="main-column">
        <div className="card feed-header">
          <div className="feed-header-title">
            <h1>Social Feed</h1>
            <p>Latest posts from the community</p>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={refresh}
            disabled={refreshing || loading}
            aria-label="Refresh feed"
          >
            <RefreshRoundedIcon
              fontSize="small"
              style={{
                animation: refreshing ? 'spin 0.8s linear infinite' : 'none',
              }}
            />
            <span>{refreshing ? 'Refreshing...' : 'Refresh'}</span>
          </button>
        </div>

        {isAuthenticated ? (
          <CreatePost onPostCreated={prependPost} />
        ) : (
          <section className="card guest-cta" aria-label="Account invitation">
            <div>
              <h2>Join the conversation</h2>
              <p>Sign up or log in to create posts, like updates, and leave comments.</p>
            </div>
            <div className="guest-cta-actions">
              <Link to="/login" className="btn btn-secondary btn-sm">
                Log in
              </Link>
              <Link to="/signup" className="btn btn-primary btn-sm">
                Create Account
              </Link>
            </div>
          </section>
        )}

        {error && <ErrorMessage message={error} onRetry={refresh} />}

        {loading ? (
          <>
            <PostSkeleton />
            <PostSkeleton />
          </>
        ) : posts.length === 0 && !error ? (
          <section className="card empty-state">
            <div className="empty-state-icon">
              <ForumOutlinedIcon fontSize="large" />
            </div>
            <h2>No posts yet</h2>
            <p>
              Be the first to share something with the community — post a quick thought, a photo, or
              both!
            </p>
            {!isAuthenticated && (
              <Link to="/signup" className="btn btn-primary btn-sm">
                Get Started
              </Link>
            )}
          </section>
        ) : (
          <>
            {posts.map((post) => (
              <PostCard
                key={post._id}
                post={post}
                onUpdatePost={replacePost}
                onDeletePost={removePost}
              />
            ))}

            {pagination.hasMore && (
              <div className="load-more-wrap">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={loadMore}
                  disabled={loadingMore}
                >
                  {loadingMore ? (
                    <>
                      <span className="spinner sm" />
                      <span>Loading more...</span>
                    </>
                  ) : (
                    <>
                      <ExpandMoreRoundedIcon fontSize="small" />
                      <span>Load More Posts</span>
                    </>
                  )}
                </button>
              </div>
            )}
          </>
        )}
      </main>

      <RightPanel totalPosts={pagination.totalPosts} />
    </div>
  );
}

export default FeedPage;
