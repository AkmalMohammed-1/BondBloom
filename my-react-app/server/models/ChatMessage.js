import mongoose from 'mongoose';

const ROOMS = ['feeling-down', 'stressed-out', 'letting-off-steam', 'good-vibes', 'calm-chill', 'general'];

const chatMessageSchema = new mongoose.Schema({
  room: {
    type: String,
    required: true,
    enum: ROOMS
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  content: {
    type: String,
    required: true,
    maxlength: 500
  },
  createdAt: {
    type: Date,
    default: Date.now,
    expires: 86400 // auto-delete after 24 hours
  }
});

chatMessageSchema.index({ room: 1, createdAt: -1 });

export default mongoose.model('ChatMessage', chatMessageSchema);
