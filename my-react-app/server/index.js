import 'dotenv/config';
import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import mongoose from 'mongoose';
import cors from 'cors';

import authRoutes from './routes/auth.js';
import moodRoutes from './routes/moods.js';
import taskRoutes from './routes/tasks.js';
import socialRoutes from './routes/social.js';
import ecosystemRoutes from './routes/ecosystem.js';
import chatRoutes from './routes/chat.js';
import gratitudeRoutes from './routes/gratitude.js';
import storeRoutes from './routes/store.js';
import ChatMessage from './models/ChatMessage.js';

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: { origin: 'http://localhost:5173', credentials: true }
});

app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/moods', moodRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/social', socialRoutes);
app.use('/api/ecosystem', ecosystemRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/gratitude', gratitudeRoutes);
app.use('/api/store', storeRoutes);

// Socket.io real-time layer
const onlineUsers = new Map();
const roomUsers = new Map(); // roomId -> Set of userIds

io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  socket.on('user_online', (userId) => {
    onlineUsers.set(userId, socket.id);
    io.emit('online_users', Array.from(onlineUsers.keys()));
  });

  socket.on('mood_update', (data) => {
    io.emit('garden_mood_update', data);
  });

  socket.on('plant_watered', (data) => {
    const targetSocketId = onlineUsers.get(data.targetUserId);
    if (targetSocketId) {
      io.to(targetSocketId).emit('plant_watered_notification', {
        from: data.fromUsername,
        message: `${data.fromUsername} watered your plant!`
      });
    }
    io.emit('garden_update', { type: 'water', ...data });
  });

  socket.on('gratitude_sent', (data) => {
    const targetSocketId = onlineUsers.get(data.targetUserId);
    if (targetSocketId) {
      io.to(targetSocketId).emit('gratitude_notification', {
        from: data.fromUsername,
        message: data.message
      });
    }
    io.emit('garden_update', { type: 'gratitude', ...data });
  });

  socket.on('energy_boost_sent', (data) => {
    const targetSocketId = onlineUsers.get(data.targetUserId);
    if (targetSocketId) {
      io.to(targetSocketId).emit('boost_notification', {
        from: data.fromUsername,
        message: `${data.fromUsername} sent you an energy boost!`
      });
    }
    io.emit('garden_update', { type: 'boost', ...data });
  });

  socket.on('task_completed', (data) => {
    io.emit('garden_update', { type: 'task_complete', ...data });
  });

  // Chat room events
  socket.on('join_room', ({ room, userId, username }) => {
    socket.join(`chat_${room}`);
    if (!roomUsers.has(room)) roomUsers.set(room, new Set());
    roomUsers.get(room).add(userId);
    // Broadcast updated room counts to all clients
    const counts = {};
    for (const [r, users] of roomUsers.entries()) {
      counts[r] = users.size;
    }
    io.emit('room_counts', counts);
  });

  socket.on('leave_room', ({ room, userId }) => {
    socket.leave(`chat_${room}`);
    if (roomUsers.has(room)) {
      roomUsers.get(room).delete(userId);
      if (roomUsers.get(room).size === 0) roomUsers.delete(room);
    }
    const counts = {};
    for (const [r, users] of roomUsers.entries()) {
      counts[r] = users.size;
    }
    io.emit('room_counts', counts);
  });

  socket.on('chat_message', async (data) => {
    // Save to DB in background
    try {
      await ChatMessage.create({ room: data.room, user: data.userId, content: data.content });
    } catch (e) {
      console.error('Failed to save chat message:', e.message);
    }
    // Broadcast to everyone in the room
    io.to(`chat_${data.room}`).emit('new_chat_message', data);
  });

  socket.on('disconnect', () => {
    // Clean up room memberships
    for (const [room, users] of roomUsers.entries()) {
      // Find user by socket id match
      for (const [userId, socketId] of onlineUsers.entries()) {
        if (socketId === socket.id) {
          users.delete(userId);
          if (users.size === 0) roomUsers.delete(room);
        }
      }
    }
    const counts = {};
    for (const [r, users] of roomUsers.entries()) {
      counts[r] = users.size;
    }
    io.emit('room_counts', counts);

    for (const [userId, socketId] of onlineUsers.entries()) {
      if (socketId === socket.id) {
        onlineUsers.delete(userId);
        break;
      }
    }
    io.emit('online_users', Array.from(onlineUsers.keys()));
  });
});

const PORT = process.env.PORT || 5000;

mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('Connected to MongoDB');
    httpServer.listen(PORT, () => {
      console.log(`BondBloom server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err.message);
    process.exit(1);
  });
