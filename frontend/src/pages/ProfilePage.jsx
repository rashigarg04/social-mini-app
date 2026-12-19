import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import EditRoundedIcon from '@mui/icons-material/EditRounded';
import PhotoCameraOutlinedIcon from '@mui/icons-material/PhotoCameraOutlined';
import ArticleOutlinedIcon from '@mui/icons-material/ArticleOutlined';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { usePosts } from '../hooks/usePosts';
import { authService } from '../services/authService';
import { getErrorMessage } from '../utils/formatDate';
import Sidebar from '../components/Sidebar';
import RightPanel from '../components/RightPanel';
import UserAvatar from '../components/UserAvatar';
import PostCard from '../components/PostCard';
import PostSkeleton from '../components/PostSkeleton';
import ErrorMessage from '../components/ErrorMessage';

function ProfilePage() {
  const { user, stats, updateUser, refreshUser } = useAuth();
  const { showToast } = useToast();
  const fileInputRef = useRef(null);

  const {
    posts,
    pagination,
    loading,
    error,
    refresh,
    replacePost,
    removePost,
  } = usePosts({ userId: user?._id, limit: 20 });

  const [editing, setEditing] = useState(false);
  const [username, setUsername] = useState(user?.username || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState('');
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const startEditing = () => {
    setUsername(user?.username || '');
    setBio(user?.bio || '');
    setAvatarFile(null);
    if (avatarPreview) URL.revokeObjectURL(avatarPreview);
    setAvatarPreview('');
    setFormError('');
    setEditing(true);
  };

  const cancelEditing = () => {
    if (avatarPreview) URL.revokeObjectURL(avatarPreview);
    setAvatarPreview('');
    setAvatarFile(null);
    setFormError('');
    setEditing(false);
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setFormError('Please select a valid image file.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setFormError('Profile image must be smaller than 5 MB.');
      return;
    }
    if (avatarPreview) URL.revokeObjectURL(avatarPreview);
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
    setFormError('');
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setFormError('');

    const trimmedName = username.trim();
    if (trimmedName.length < 2) {
      setFormError('Username must be at least 2 characters.');
      return;
    }

    setSaving(true);
    try {
      const data = await authService.updateProfile({
        username: trimmedName,
        bio: bio.trim(),
        profileImageFile: avatarFile,
      });
      updateUser(data.user);
      await refreshUser();
      await refresh();
      setEditing(false);
      if (avatarPreview) URL.revokeObjectURL(avatarPreview);
      setAvatarPreview('');
      setAvatarFile(null);
      showToast('Profile updated!', 'success');
    } catch (err) {
      setFormError(getErrorMessage(err, 'Failed to update profile.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="app-shell">
      <Sidebar />

      <main className="main-column">
        <section className="card profile-hero-card">
          <div className="profile-cover" />
          <div className="profile-body">
            <div className="profile-avatar-row">
              <div className="profile-avatar-ring">
                <UserAvatar
                  src={avatarPreview || user?.profileImage}
                  username={user?.username}
                  size={84}
                />
              </div>
              {!editing && (
                <button type="button" className="btn btn-secondary btn-sm" onClick={startEditing}>
                  <EditRoundedIcon fontSize="small" />
                  <span>Edit Profile</span>
                </button>
              )}
            </div>

            <div className="profile-identity">
              <h1>{user?.username}</h1>
              <p className="profile-email">{user?.email}</p>
            </div>

            {user?.bio ? (
              <p className="profile-bio">{user.bio}</p>
            ) : (
              <p className="profile-email">No bio added yet. Tell the community a bit about yourself!</p>
            )}

            <div className="profile-stats-grid">
              <div className="profile-stat-box">
                <div className="profile-stat-number">{stats.postsCount}</div>
                <div className="profile-stat-label">Posts</div>
              </div>
              <div className="profile-stat-box">
                <div className="profile-stat-number">{stats.totalLikesReceived}</div>
                <div className="profile-stat-label">Likes</div>
              </div>
              <div className="profile-stat-box">
                <div className="profile-stat-number">{stats.totalCommentsReceived}</div>
                <div className="profile-stat-label">Comments</div>
              </div>
            </div>
          </div>
        </section>

        {editing && (
          <form className="card profile-edit-card" onSubmit={handleSaveProfile}>
            <h2 style={{ fontSize: '1.05rem', fontWeight: 700 }}>Edit Profile</h2>

            {formError && <ErrorMessage message={formError} />}

            <div className="form-group">
              <span className="form-label">Profile Photo</span>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={handleAvatarChange}
                className="sr-only"
              />
              <div>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={saving}
                >
                  <PhotoCameraOutlinedIcon fontSize="small" />
                  <span>{avatarFile ? 'Change Photo' : 'Upload Photo'}</span>
                </button>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="profile-username" className="form-label">
                Username
              </label>
              <input
                id="profile-username"
                type="text"
                className="form-input"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                maxLength={40}
                required
                disabled={saving}
              />
            </div>

            <div className="form-group">
              <label htmlFor="profile-bio" className="form-label">
                Bio
              </label>
              <textarea
                id="profile-bio"
                className="form-textarea"
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Write a short bio..."
                maxLength={160}
                disabled={saving}
              />
              <span className="composer-char-count">{bio.length}/160</span>
            </div>

            <div className="profile-edit-actions">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={cancelEditing}
                disabled={saving}
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        )}

        <h2 className="section-heading">Your Posts ({pagination.totalPosts})</h2>

        {error && <ErrorMessage message={error} onRetry={refresh} />}

        {loading ? (
          <PostSkeleton />
        ) : posts.length === 0 ? (
          <section className="card empty-state">
            <div className="empty-state-icon">
              <ArticleOutlinedIcon fontSize="large" />
            </div>
            <h2>You haven&apos;t posted yet</h2>
            <p>Share your first update or image with the PulseSocial community.</p>
            <Link to="/create" className="btn btn-primary btn-sm">
              Create Your First Post
            </Link>
          </section>
        ) : (
          posts.map((post) => (
            <PostCard
              key={post._id}
              post={post}
              onUpdatePost={replacePost}
              onDeletePost={removePost}
            />
          ))
        )}
      </main>

      <RightPanel totalPosts={pagination.totalPosts} />
    </div>
  );
}

export default ProfilePage;
