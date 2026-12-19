import { useCallback, useEffect, useState } from 'react';
import { postService } from '../services/postService';
import { getErrorMessage } from '../utils/formatDate';

export function usePosts({ userId = null, limit = 10 } = {}) {
  const [posts, setPosts] = useState([]);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalPosts: 0,
    hasMore: false,
  });
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const fetchPosts = useCallback(
    async ({ page = 1, append = false, isRefresh = false } = {}) => {
      if (append) {
        setLoadingMore(true);
      } else if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError('');

      try {
        const data = await postService.getPosts({
          page,
          limit,
          userId: userId || undefined,
        });
        setPosts((prev) => {
          if (!append) return data.posts;
          const existingIds = new Set(prev.map((p) => p._id));
          const uniqueNext = data.posts.filter((p) => !existingIds.has(p._id));
          return [...prev, ...uniqueNext];
        });
        setPagination(data.pagination);
      } catch (err) {
        setError(getErrorMessage(err, 'Failed to load posts.'));
      } finally {
        setLoading(false);
        setLoadingMore(false);
        setRefreshing(false);
      }
    },
    [limit, userId]
  );

  useEffect(() => {
    fetchPosts({ page: 1, append: false });
  }, [fetchPosts]);

  const refresh = useCallback(() => fetchPosts({ page: 1, isRefresh: true }), [fetchPosts]);

  const loadMore = useCallback(() => {
    if (!pagination.hasMore || loadingMore) return;
    fetchPosts({ page: pagination.currentPage + 1, append: true });
  }, [fetchPosts, loadingMore, pagination]);

  const prependPost = useCallback((newPost) => {
    setPosts((prev) => [newPost, ...prev]);
    setPagination((prev) => ({
      ...prev,
      totalPosts: prev.totalPosts + 1,
    }));
  }, []);

  const replacePost = useCallback((postId, updater) => {
    setPosts((prev) =>
      prev.map((post) => (post._id === postId ? updater(post) : post))
    );
  }, []);

  const removePost = useCallback((postId) => {
    setPosts((prev) => prev.filter((post) => post._id !== postId));
    setPagination((prev) => ({
      ...prev,
      totalPosts: Math.max(prev.totalPosts - 1, 0),
    }));
  }, []);

  return {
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
  };
}
