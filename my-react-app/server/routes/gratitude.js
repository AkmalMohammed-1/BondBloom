import { Router } from 'express';
import GratitudePost from '../models/GratitudePost.js';
import User from '../models/User.js';
import auth from '../middleware/auth.js';

const router = Router();

// GET /api/gratitude - Get recent gratitude posts
router.get('/', auth, async (req, res) => {
  try {
    const posts = await GratitudePost.find()
      .populate('user', 'username')
      .sort({ createdAt: -1 })
      .limit(50);
    res.json(posts);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/gratitude - Create a gratitude post
router.post('/', auth, async (req, res) => {
  try {
    const { content } = req.body;
    if (!content || !content.trim()) {
      return res.status(400).json({ message: 'Content is required' });
    }

    const post = await GratitudePost.create({
      user: req.userId,
      content: content.trim().slice(0, 300)
    });

    // Reward the user for sharing gratitude
    const user = await User.findById(req.userId);
    user.addGrowthPoints(5);
    await user.save();

    const populated = await post.populate('user', 'username');
    res.status(201).json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/gratitude/:id/like - Toggle like on a post
router.post('/:id/like', auth, async (req, res) => {
  try {
    const post = await GratitudePost.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });

    const idx = post.likes.indexOf(req.userId);
    if (idx > -1) {
      post.likes.splice(idx, 1);
    } else {
      post.likes.push(req.userId);
    }
    await post.save();

    res.json({ likes: post.likes.length, liked: post.likes.includes(req.userId) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
