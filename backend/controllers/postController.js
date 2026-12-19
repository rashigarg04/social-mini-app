const mongoose = require('mongoose');
const Post = require('../models/Post');
const {
  storeImage,
  deleteFromCloudinary,
} = require('../config/cloudinary');

/**
 * Formats a post document with consistent counts and current-user like state.
 */
const formatPost = (postDoc, currentUserId = null) => {
  const post = postDoc.toJSON ? postDoc.toJSON() : { ...postDoc };
  const likes = Array.isArray(post.likes) ? post.likes : [];
  const comments = Array.isArray(post.comments) ? post.comments : [];
  const uid = currentUserId ? currentUserId.toString() : null;

  const isLikedByCurrentUser = uid
    ? likes.some((like) => {
        const likeUserId = like && like.user ? like.user.toString() : '';
        return likeUserId === uid;
      })
    : false;

  return {
    _id: post._id,
    user: post.user,
    content: post.content || '',
    imageUrl: post.imageUrl || '',
    likes,
    likesCount: likes.length,
    comments: comments
      .slice()
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
    commentsCount: comments.length,
    isLikedByCurrentUser,
    createdAt: post.createdAt,
    updatedAt: post.updatedAt,
  };
};

/**
 * GET /api/posts
 * Supports ?page=1&limit=10 and optional ?userId=<id>
 */
const getPosts = async (req, res, next) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 50);
    const skip = (page - 1) * limit;

    const filter = {};
    if (req.query.userId) {
      if (!mongoose.Types.ObjectId.isValid(req.query.userId)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid user ID filter.',
        });
      }
      filter.user = req.query.userId;
    }

    const [posts, totalPosts] = await Promise.all([
      Post.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('user', 'username profileImage bio createdAt'),
      Post.countDocuments(filter),
    ]);

    const currentUserId = req.user ? req.user._id : null;
    const formattedPosts = posts.map((post) => formatPost(post, currentUserId));
    const totalPages = Math.max(Math.ceil(totalPosts / limit), 1);

    res.status(200).json({
      success: true,
      posts: formattedPosts,
      pagination: {
        currentPage: page,
        limit,
        totalPosts,
        totalPages,
        hasMore: page < totalPages,
      },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/posts/:id
 */
const getPostById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid post ID.',
      });
    }

    const post = await Post.findById(id).populate(
      'user',
      'username profileImage bio createdAt'
    );

    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found.',
      });
    }

    const currentUserId = req.user ? req.user._id : null;

    res.status(200).json({
      success: true,
      post: formatPost(post, currentUserId),
    });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/posts
 * Accepts text-only, image-only, or text + image.
 */
const createPost = async (req, res, next) => {
  try {
    const rawContent = typeof req.body.content === 'string' ? req.body.content.trim() : '';
    const hasFile = Boolean(req.file);

    if (!rawContent && !hasFile) {
      return res.status(400).json({
        success: false,
        message: 'Please write some text or attach an image to publish a post.',
      });
    }

    if (rawContent.length > 2000) {
      return res.status(400).json({
        success: false,
        message: 'Post content cannot exceed 2000 characters.',
      });
    }

    let imageUrl = '';
    let imagePublicId = '';

    if (hasFile) {
      const stored = await storeImage(req.file, 'mini-social-app/posts');
      imageUrl = stored.url;
      imagePublicId = stored.publicId;
    }

    const post = await Post.create({
      user: req.user._id,
      content: rawContent,
      imageUrl,
      imagePublicId,
    });

    await post.populate('user', 'username profileImage bio createdAt');

    res.status(201).json({
      success: true,
      message: 'Post published successfully.',
      post: formatPost(post, req.user._id),
    });
  } catch (err) {
    next(err);
  }
};

/**
 * DELETE /api/posts/:id
 * Owner only. Cleans up Cloudinary image if stored.
 */
const deletePost = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid post ID.',
      });
    }

    const post = await Post.findById(id);
    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found.',
      });
    }

    if (post.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to delete this post.',
      });
    }

    if (post.imagePublicId) {
      await deleteFromCloudinary(post.imagePublicId);
    }

    await post.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Post deleted successfully.',
    });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/posts/:id/like
 * Adds current user's like atomically and prevents duplicate likes.
 */
const likePost = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid post ID.',
      });
    }

    const existing = await Post.findById(id).select('_id likes');
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: 'Post not found.',
      });
    }

    const updatedPost = await Post.findOneAndUpdate(
      {
        _id: id,
        'likes.user': { $ne: req.user._id },
      },
      {
        $push: {
          likes: {
            user: req.user._id,
            username: req.user.username,
            createdAt: new Date(),
          },
        },
      },
      { new: true }
    );

    const post = updatedPost || existing;
    const likes = Array.isArray(post.likes) ? post.likes : [];

    res.status(200).json({
      success: true,
      message: updatedPost ? 'Post liked.' : 'Post is already liked.',
      alreadyLiked: !updatedPost,
      likes,
      likesCount: likes.length,
      isLikedByCurrentUser: true,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/posts/:id/unlike
 * Removes only the authenticated user's like.
 */
const unlikePost = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid post ID.',
      });
    }

    const post = await Post.findByIdAndUpdate(
      id,
      {
        $pull: {
          likes: { user: req.user._id },
        },
      },
      { new: true }
    ).select('_id likes');

    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found.',
      });
    }

    const likes = Array.isArray(post.likes) ? post.likes : [];

    res.status(200).json({
      success: true,
      message: 'Post unliked.',
      likes,
      likesCount: likes.length,
      isLikedByCurrentUser: false,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/posts/:id/comments
 */
const getComments = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid post ID.',
      });
    }

    const post = await Post.findById(id).select('comments');
    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found.',
      });
    }

    const comments = (post.comments || [])
      .slice()
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    res.status(200).json({
      success: true,
      comments,
      commentsCount: comments.length,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/posts/:id/comments
 */
const addComment = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid post ID.',
      });
    }

    const text = typeof req.body.text === 'string' ? req.body.text.trim() : '';
    if (!text) {
      return res.status(400).json({
        success: false,
        message: 'Comment text cannot be empty.',
      });
    }

    if (text.length > 1000) {
      return res.status(400).json({
        success: false,
        message: 'Comment cannot exceed 1000 characters.',
      });
    }

    const newComment = {
      user: req.user._id,
      username: req.user.username,
      profileImage: req.user.profileImage || '',
      text,
      createdAt: new Date(),
    };

    const post = await Post.findByIdAndUpdate(
      id,
      { $push: { comments: newComment } },
      { new: true, runValidators: true }
    ).select('comments');

    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found.',
      });
    }

    const savedComment = post.comments[post.comments.length - 1];
    const sortedComments = post.comments
      .slice()
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    res.status(201).json({
      success: true,
      message: 'Comment added successfully.',
      comment: savedComment,
      comments: sortedComments,
      commentsCount: post.comments.length,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getPosts,
  getPostById,
  createPost,
  deletePost,
  likePost,
  unlikePost,
  getComments,
  addComment,
};
