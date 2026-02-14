import mongoose from 'mongoose';

const moodSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  mood: {
    type: String,
    required: true,
    enum: ['happy', 'calm', 'grateful', 'anxious', 'sad', 'angry', 'tired', 'energetic']
  },
  moodScore: {
    type: Number, required: true, min: 1, max: 5
  },
  reflection: { type: String, maxlength: 500 },
  date: { type: Date, default: Date.now }
});

moodSchema.index({ user: 1, date: -1 });

export default mongoose.model('Mood', moodSchema);
