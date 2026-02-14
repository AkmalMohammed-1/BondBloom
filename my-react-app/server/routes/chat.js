import { Router } from 'express';
import ChatMessage from '../models/ChatMessage.js';
import auth from '../middleware/auth.js';

const router = Router();

const ROOMS = [
  { id: 'feeling-down', name: 'Feeling Down', description: 'For when you\'re sad or lonely' },
  { id: 'stressed-out', name: 'Stressed Out', description: 'For anxious or overwhelmed moments' },
  { id: 'letting-off-steam', name: 'Letting Off Steam', description: 'Vent and release frustration' },
  { id: 'good-vibes', name: 'Good Vibes', description: 'Share happiness and gratitude' },
  { id: 'calm-chill', name: 'Calm & Chill', description: 'Relaxed conversation' },
  { id: 'general', name: 'General', description: 'Open to everyone' },
];

const isDmRoom = (room, userId) => {
  if (!room?.startsWith('dm-')) return false;
  const parts = room.split('-').slice(1);
  if (parts.length !== 2) return false;
  return parts.includes(userId);
};

// GET /api/chat/rooms - List available rooms
router.get('/rooms', auth, (req, res) => {
  res.json(ROOMS);
});

// GET /api/chat/:room/messages - Get recent messages for a room
router.get('/:room/messages', auth, async (req, res) => {
  try {
    const { room } = req.params;
    const validRoom = ROOMS.find(r => r.id === room);
    if (!validRoom && !isDmRoom(room, req.userId)) {
      return res.status(400).json({ message: 'Invalid room' });
    }

    const messages = await ChatMessage.find({ room })
      .populate('user', 'username')
      .sort({ createdAt: -1 })
      .limit(50);

    res.json(messages.reverse());
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/chat/:room/messages - Send a message
router.post('/:room/messages', auth, async (req, res) => {
  try {
    const { room } = req.params;
    const { content } = req.body;

    const validRoom = ROOMS.find(r => r.id === room);
    if (!validRoom && !isDmRoom(room, req.userId)) {
      return res.status(400).json({ message: 'Invalid room' });
    }
    if (!content || !content.trim()) return res.status(400).json({ message: 'Message is required' });

    const message = await ChatMessage.create({
      room,
      user: req.userId,
      content: content.trim().slice(0, 500)
    });

    const populated = await message.populate('user', 'username');
    res.status(201).json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
