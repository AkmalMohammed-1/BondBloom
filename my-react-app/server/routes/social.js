import { Router } from 'express';
import Interaction from '../models/Interaction.js';
import User from '../models/User.js';
import auth from '../middleware/auth.js';

const router = Router();

const ensurePlant = (user) => {
  if (!user.plant) {
    user.plant = {
      type: 'seedling',
      health: 50,
      growthPoints: 0,
      wateredByOthers: 0,
      lastWatered: new Date()
    };
  }
};

router.post('/water/:userId', auth, async (req, res) => {
  try {
    if (req.params.userId === req.userId) {
      return res.status(400).json({ message: 'You cannot water your own plant' });
    }

    const COST = 5;
    const sender = await User.findById(req.userId);
    if (!sender) return res.status(404).json({ message: 'User not found' });

    ensurePlant(sender);

    const target = await User.findById(req.params.userId);
    if (!target) return res.status(404).json({ message: 'User not found' });

    ensurePlant(target);

    sender.spendPoints(COST);

    const interaction = await Interaction.create({
      from: req.userId, to: req.params.userId, type: 'water'
    });

    target.plant.wateredByOthers += 1;
    target.plant.health = Math.min(100, target.plant.health + 5);
    target.plant.lastWatered = new Date();
    target.addGrowthPoints(5);
    await target.save();

    await sender.save();

    res.json({ interaction, targetPlant: target.plant, senderPlant: sender.plant, senderPoints: sender.points });
  } catch (err) {
    console.error('Water error:', err);
    res.status(err.statusCode || 500).json({ message: err.message });
  }
});

router.post('/gratitude/:userId', auth, async (req, res) => {
  try {
    const { message } = req.body;
    if (!message) return res.status(400).json({ message: 'Message is required' });

    const target = await User.findById(req.params.userId);
    if (!target) return res.status(404).json({ message: 'User not found' });

    ensurePlant(target);

    const interaction = await Interaction.create({
      from: req.userId, to: req.params.userId, type: 'gratitude', message
    });

    target.addGrowthPoints(5);
    await target.save();

    const sender = await User.findById(req.userId);
    ensurePlant(sender);
    sender.addGrowthPoints(10);
    await sender.save();

    res.json({ interaction });
  } catch (err) {
    console.error('Gratitude error:', err);
    res.status(500).json({ message: err.message });
  }
});

router.post('/boost/:userId', auth, async (req, res) => {
  try {
    const { message } = req.body || {};
    const COST = 8;
    const sender = await User.findById(req.userId);
    if (!sender) return res.status(404).json({ message: 'User not found' });

    ensurePlant(sender);
    if ((sender.points || 0) < COST) {
      return res.status(400).json({ message: 'Not enough points' });
    }

    const target = await User.findById(req.params.userId);
    if (!target) return res.status(404).json({ message: 'User not found' });

    ensurePlant(target);

    sender.spendPoints(COST);

    const interaction = await Interaction.create({
      from: req.userId, to: req.params.userId, type: 'energy_boost', message: message || 'Sending positive energy!'
    });

    target.addGrowthPoints(3);
    await target.save();

    await sender.save();

    res.json({ interaction, senderPoints: sender.points });
  } catch (err) {
    console.error('Boost error:', err);
    res.status(err.statusCode || 500).json({ message: err.message });
  }
});

router.get('/received', auth, async (req, res) => {
  try {
    const interactions = await Interaction.find({ to: req.userId })
      .populate('from', 'username avatar')
      .sort({ createdAt: -1 })
      .limit(20);
    res.json(interactions);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/community', auth, async (req, res) => {
  try {
    const users = await User.find({ _id: { $ne: req.userId } })
      .select('username avatar plant streak points equipped')
      .sort({ 'plant.growthPoints': -1 })
      .limit(20);
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/suggested', auth, async (req, res) => {
  try {
    const users = await User.find({ _id: { $ne: req.userId } })
      .select('username avatar plant streak points equipped')
      .sort({ streak: -1, 'plant.growthPoints': -1 })
      .limit(8);
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
