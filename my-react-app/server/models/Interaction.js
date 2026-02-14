import mongoose from 'mongoose';

const interactionSchema = new mongoose.Schema({
  from: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  to: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: {
    type: String,
    required: true,
    enum: ['water', 'gratitude', 'energy_boost']
  },
  message: { type: String, maxlength: 200 },
  createdAt: { type: Date, default: Date.now }
});

interactionSchema.index({ to: 1, createdAt: -1 });

export default mongoose.model('Interaction', interactionSchema);
