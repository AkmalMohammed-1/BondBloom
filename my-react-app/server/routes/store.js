import { Router } from 'express';
import auth from '../middleware/auth.js';
import User from '../models/User.js';

const router = Router();

// Simple catalog; all prices in points
const CATALOG = [
  { id: 'skin-sunrise', type: 'skin', label: 'Sunrise Bloom', price: 25 },
  { id: 'skin-neon', type: 'skin', label: 'Neon Pulse', price: 35 },
  { id: 'skin-forest', type: 'skin', label: 'Forest Canopy', price: 20 },
  { id: 'particle-fireflies', type: 'particle', label: 'Fireflies', price: 18 },
  { id: 'particle-petals', type: 'particle', label: 'Petal Drift', price: 22 },
  { id: 'particle-spark', type: 'particle', label: 'Retro Sparks', price: 16 },
  { id: 'pot-classic', type: 'pot', label: 'Classic Pot', price: 10 },
  { id: 'pot-brutalist', type: 'pot', label: 'Brutalist Block', price: 14 },
  { id: 'pot-glass', type: 'pot', label: 'Glass Terrarium', price: 18 },
];

const byId = new Map(CATALOG.map((item) => [item.id, item]));

router.get('/catalog', auth, (_req, res) => {
  res.json({ catalog: CATALOG });
});

router.post('/purchase', auth, async (req, res) => {
  try {
    const { itemId } = req.body;
    const item = byId.get(itemId);
    if (!item) return res.status(400).json({ message: 'Invalid item' });

    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const bucket = item.type === 'skin' ? 'skins' : item.type === 'particle' ? 'particles' : 'pots';
    const owned = new Set(user.cosmetics?.[bucket] || []);
    if (owned.has(item.id)) {
      return res.status(400).json({ message: 'Already owned' });
    }

    user.spendPoints(item.price);
    owned.add(item.id);
    user.cosmetics[bucket] = Array.from(owned);
    await user.save();

    res.json({ points: user.points, cosmetics: user.cosmetics });
  } catch (err) {
    res.status(err.statusCode || 500).json({ message: err.message });
  }
});

router.post('/equip', auth, async (req, res) => {
  try {
    const { itemId, type } = req.body;
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ message: 'User not found' });

    // Unequip to default for specific type when requested
    if (itemId === 'default') {
      if (type === 'skin') user.equipped.skin = 'default';
      else if (type === 'particle') user.equipped.particle = 'default';
      else if (type === 'pot') user.equipped.pot = 'default';
      else {
        user.equipped.skin = 'default';
        user.equipped.particle = 'default';
        user.equipped.pot = 'default';
      }
      await user.save();
      return res.json({ equipped: user.equipped });
    }

    const item = byId.get(itemId);
    if (!item) return res.status(400).json({ message: 'Invalid item' });

    const bucket = item.type === 'skin' ? 'skins' : item.type === 'particle' ? 'particles' : 'pots';
    const owned = new Set(user.cosmetics?.[bucket] || []);
    if (!owned.has(itemId)) return res.status(400).json({ message: 'Item not owned' });

    // Toggle: if already equipped, unequip to default
    if (item.type === 'skin') {
      user.equipped.skin = user.equipped.skin === itemId ? 'default' : itemId;
    }
    if (item.type === 'particle') {
      user.equipped.particle = user.equipped.particle === itemId ? 'default' : itemId;
    }
    if (item.type === 'pot') {
      user.equipped.pot = user.equipped.pot === itemId ? 'default' : itemId;
    }

    await user.save();

    res.json({ equipped: user.equipped });
  } catch (err) {
    res.status(err.statusCode || 500).json({ message: err.message });
  }
});

export default router;
