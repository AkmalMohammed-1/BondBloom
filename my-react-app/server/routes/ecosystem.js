import { Router } from 'express';
import User from '../models/User.js';
import Mood from '../models/Mood.js';
import Task from '../models/Task.js';
import auth from '../middleware/auth.js';

const router = Router();

router.get('/garden', auth, async (req, res) => {
  try {
    const users = await User.find()
      .select('username avatar plant streak equipped')
      .sort({ 'plant.growthPoints': -1 })
      .limit(50);

    const since = new Date();
    since.setDate(since.getDate() - 1);
    const recentMoods = await Mood.find({ date: { $gte: since } });

    const total = recentMoods.length || 1;
    const avgScore = recentMoods.reduce((sum, m) => sum + m.moodScore, 0) / total;

    let weather, season;
    if (avgScore >= 4) { weather = 'sunny'; season = 'spring'; }
    else if (avgScore >= 3) { weather = 'partly_cloudy'; season = 'summer'; }
    else if (avgScore >= 2) { weather = 'cloudy'; season = 'autumn'; }
    else { weather = 'rainy'; season = 'winter'; }

    const totalGrowthPoints = users.reduce((sum, u) => sum + (u.plant?.growthPoints || 0), 0);
    const ecosystemHealth = Math.min(100, Math.round(
      (avgScore / 5) * 40 + (Math.min(totalGrowthPoints, 5000) / 5000) * 60
    ));

    res.json({
      plants: users,
      weather,
      season,
      ecosystemHealth,
      avgMoodScore: Math.round(avgScore * 10) / 10,
      totalCheckIns: recentMoods.length,
      totalUsers: users.length
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/stats', auth, async (req, res) => {
  try {
    const since = new Date();
    since.setDate(since.getDate() - 7);

    const [moods, tasks, user] = await Promise.all([
      Mood.find({ user: req.userId, date: { $gte: since } }).sort({ date: 1 }),
      Task.find({ user: req.userId, date: { $gte: since } }),
      User.findById(req.userId).select('-password')
    ]);

    const moodTrend = moods.map(m => ({
      date: m.date, mood: m.mood, score: m.moodScore
    }));

    const completedTasks = tasks.filter(t => t.completed).length;

    res.json({
      moodTrend,
      taskCompletion: {
        completed: completedTasks,
        total: tasks.length,
        rate: tasks.length ? Math.round((completedTasks / tasks.length) * 100) : 0
      },
      plant: user.plant,
      streak: user.streak
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
