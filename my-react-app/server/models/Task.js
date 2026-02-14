import mongoose from 'mongoose';

const taskSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  category: {
    type: String,
    required: true,
    enum: ['breathing', 'hydration', 'movement', 'gratitude', 'social', 'mindfulness']
  },
  completed: { type: Boolean, default: false },
  points: { type: Number, default: 10 },
  date: { type: Date, default: Date.now }
});

taskSchema.index({ user: 1, date: -1 });

export default mongoose.model('Task', taskSchema);
