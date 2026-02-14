import { Router } from 'express';
import Task from '../models/Task.js';
import User from '../models/User.js';
import auth from '../middleware/auth.js';

const router = Router();

const DAILY_TASKS = [
  { title: '5-Minute Breathing Exercise', category: 'breathing', points: 10 },
  { title: 'Drink a Glass of Water', category: 'hydration', points: 5 },
  { title: 'Take a Short Walk', category: 'movement', points: 15 },
  { title: 'Write 3 Things You\'re Grateful For', category: 'gratitude', points: 10 },
  { title: 'Send a Kind Message to Someone', category: 'social', points: 20 },
  { title: '3-Minute Mindfulness Pause', category: 'mindfulness', points: 10 }
];

router.get('/daily', auth, async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let tasks = await Task.find({
      user: req.userId,
      date: { $gte: today }
    });

    if (tasks.length === 0) {
      tasks = await Task.insertMany(
        DAILY_TASKS.map(t => ({ ...t, user: req.userId, date: new Date() }))
      );
    }

    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.patch('/:id/complete', auth, async (req, res) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, user: req.userId });
    if (!task) return res.status(404).json({ message: 'Task not found' });
    if (task.completed) return res.status(400).json({ message: 'Already completed' });

    task.completed = true;
    await task.save();

    const user = await User.findById(req.userId);
    user.addGrowthPoints(task.points);
    await user.save();

    res.json({ task, plant: user.plant });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/stats', auth, async (req, res) => {
  try {
    const since = new Date();
    since.setDate(since.getDate() - 7);
    const tasks = await Task.find({ user: req.userId, date: { $gte: since } });
    const completed = tasks.filter(t => t.completed).length;
    const total = tasks.length || 1;
    res.json({
      completedThisWeek: completed,
      totalThisWeek: tasks.length,
      completionRate: Math.round((completed / total) * 100)
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
