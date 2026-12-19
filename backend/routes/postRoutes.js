const express = require('express');
const {
  getPosts,
  getPostById,
  createPost,
  deletePost,
  likePost,
  unlikePost,
  getComments,
  addComment,
} = require('../controllers/postController');
const { protect, optionalAuth } = require('../middleware/authMiddleware');
const { upload } = require('../middleware/uploadMiddleware');

const router = express.Router();

router.get('/', optionalAuth, getPosts);
router.get('/:id', optionalAuth, getPostById);
router.post('/', protect, upload.single('image'), createPost);
router.delete('/:id', protect, deletePost);

router.post('/:id/like', protect, likePost);
router.post('/:id/unlike', protect, unlikePost);

router.get('/:id/comments', getComments);
router.post('/:id/comments', protect, addComment);

module.exports = router;
