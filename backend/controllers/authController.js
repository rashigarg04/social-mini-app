const User = require('../models/User');
const Post = require('../models/Post');
const { generateToken } = require('../utils/generateToken');
const { storeImage } = require('../config/cloudinary');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * POST /api/auth/signup
 */
const signup = async (req, res, next) => {
  try {
    const username = typeof req.body.username === 'string' ? req.body.username.trim() : '';
    const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body.password === 'string' ? req.body.password : '';

    if (!username || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Username, email, and password are all required.',
      });
    }

    if (username.length < 2 || username.length > 40) {
      return res.status(400).json({
        success: false,
        message: 'Username must be between 2 and 40 characters.',
      });
    }

    if (!EMAIL_REGEX.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid email address.',
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long.',
      });
    }

    const existingEmail = await User.findOne({ email });
    if (existingEmail) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email address already exists.',
      });
    }

    const existingUsername = await User.findOne({
      username: { $regex: `^${username.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, $options: 'i' },
    });
    if (existingUsername) {
      return res.status(409).json({
        success: false,
        message: 'That username is already taken. Please choose another one.',
      });
    }

    const user = await User.create({
      username,
      email,
      password,
    });

    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      message: 'Account created successfully.',
      token,
      user: user.toSafeObject(),
    });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/auth/login
 */
const login = async (req, res, next) => {
  try {
    const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body.password === 'string' ? req.body.password : '';

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required.',
      });
    }

    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    const token = generateToken(user._id);

    res.status(200).json({
      success: true,
      message: 'Logged in successfully.',
      token,
      user: user.toSafeObject(),
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/auth/me
 */
const getMe = async (req, res, next) => {
  try {
    const [postsCount, likesAgg] = await Promise.all([
      Post.countDocuments({ user: req.user._id }),
      Post.aggregate([
        { $match: { user: req.user._id } },
        {
          $project: {
            likesCount: { $size: { $ifNull: ['$likes', []] } },
            commentsCount: { $size: { $ifNull: ['$comments', []] } },
          },
        },
        {
          $group: {
            _id: null,
            totalLikesReceived: { $sum: '$likesCount' },
            totalCommentsReceived: { $sum: '$commentsCount' },
          },
        },
      ]),
    ]);

    const stats = likesAgg[0] || {
      totalLikesReceived: 0,
      totalCommentsReceived: 0,
    };

    res.status(200).json({
      success: true,
      user: req.user.toSafeObject(),
      stats: {
        postsCount,
        totalLikesReceived: stats.totalLikesReceived,
        totalCommentsReceived: stats.totalCommentsReceived,
      },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/auth/profile
 */
const updateProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    if (typeof req.body.username === 'string') {
      const newUsername = req.body.username.trim();
      if (newUsername.length < 2 || newUsername.length > 40) {
        return res.status(400).json({
          success: false,
          message: 'Username must be between 2 and 40 characters.',
        });
      }
      if (newUsername.toLowerCase() !== user.username.toLowerCase()) {
        const taken = await User.findOne({
          username: {
            $regex: `^${newUsername.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`,
            $options: 'i',
          },
          _id: { $ne: user._id },
        });
        if (taken) {
          return res.status(409).json({
            success: false,
            message: 'That username is already taken.',
          });
        }
      }
      user.username = newUsername;
    }

    if (typeof req.body.bio === 'string') {
      const bio = req.body.bio.trim();
      if (bio.length > 160) {
        return res.status(400).json({
          success: false,
          message: 'Bio cannot exceed 160 characters.',
        });
      }
      user.bio = bio;
    }

    if (req.file) {
      const stored = await storeImage(req.file, 'mini-social-app/avatars');
      user.profileImage = stored.url;
    }

    await user.save();

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      user: user.toSafeObject(),
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { signup, login, getMe, updateProfile };
