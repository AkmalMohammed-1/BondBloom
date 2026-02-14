import { Router } from 'express';
import Mood from '../models/Mood.js';
import User from '../models/User.js';
import auth from '../middleware/auth.js';

const router = Router();

router.post('/', auth, async (req, res) => {
  try {
    const { mood, moodScore, reflection } = req.body;
    if (!mood || !moodScore) {
      return res.status(400).json({ message: 'Mood and score are required' });
    }

    // Prevent duplicate daily check-in
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const existing = await Mood.findOne({ user: req.userId, date: { $gte: startOfDay } });
    if (existing) {
      return res.status(409).json({ message: 'Already checked in today', mood: existing });
    }

    const moodEntry = await Mood.create({
      user: req.userId, mood, moodScore, reflection
    });

    const user = await User.findById(req.userId);
    const now = new Date();
    const lastCheck = user.lastCheckIn ? new Date(user.lastCheckIn) : null;
    const diffDays = lastCheck ? Math.floor((now - lastCheck) / (1000 * 60 * 60 * 24)) : null;

    if (diffDays === 1) {
      user.streak += 1;
    } else if (diffDays !== 0) {
      user.streak = 1;
    }
    user.lastCheckIn = now;
    user.addGrowthPoints(15);
    await user.save();

    res.status(201).json({ mood: moodEntry, streak: user.streak, plant: user.plant });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/today', auth, async (req, res) => {
  try {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const mood = await Mood.findOne({ user: req.userId, date: { $gte: startOfDay } });
    res.json({ checkedIn: !!mood, mood: mood || null });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/history', auth, async (req, res) => {
  try {
    const days = parseInt(req.query.days) || 7;
    const since = new Date();
    since.setDate(since.getDate() - days);
    const moods = await Mood.find({
      user: req.userId, date: { $gte: since }
    }).sort({ date: -1 });
    res.json(moods);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/community', auth, async (req, res) => {
  try {
    const since = new Date();
    since.setDate(since.getDate() - 1);
    const moods = await Mood.find({ date: { $gte: since } });
    const total = moods.length || 1;
    const avgScore = moods.reduce((sum, m) => sum + m.moodScore, 0) / total;

    const moodCounts = {};
    moods.forEach(m => { moodCounts[m.mood] = (moodCounts[m.mood] || 0) + 1; });

    let weather;
    if (avgScore >= 4) weather = 'sunny';
    else if (avgScore >= 3) weather = 'partly_cloudy';
    else if (avgScore >= 2) weather = 'cloudy';
    else weather = 'rainy';

    res.json({ avgScore: Math.round(avgScore * 10) / 10, weather, moodCounts, totalCheckIns: moods.length });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
