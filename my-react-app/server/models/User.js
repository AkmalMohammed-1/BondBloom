import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true, minlength: 6 },
  avatar: { type: String, default: '' },
  plant: {
    type: { type: String, default: 'seedling', enum: ['seedling', 'sprout', 'sapling', 'bloom', 'tree'] },
    health: { type: Number, default: 50, min: 0, max: 100 },
    growthPoints: { type: Number, default: 0 },
    wateredByOthers: { type: Number, default: 0 },
    lastWatered: { type: Date, default: Date.now }
  },
  streak: { type: Number, default: 0 },
  lastCheckIn: { type: Date },
  lastLoginBonus: { type: Date },
  friends: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  points: { type: Number, default: 0, min: 0 },
  cosmetics: {
    skins: { type: [String], default: [] },
    particles: { type: [String], default: [] },
    pots: { type: [String], default: [] },
  },
  equipped: {
    skin: { type: String, default: 'default' },
    particle: { type: String, default: 'default' },
    pot: { type: String, default: 'default' },
  },
  createdAt: { type: Date, default: Date.now }
});

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

function getPlantStage(points) {
  if (points >= 500) return 'tree';
  if (points >= 300) return 'bloom';
  if (points >= 150) return 'sapling';
  if (points >= 50) return 'sprout';
  return 'seedling';
}

userSchema.methods.addGrowthPoints = function (points) {
  if (!this.plant || typeof this.plant.growthPoints === 'undefined') {
    this.plant = { type: 'seedling', health: 50, growthPoints: 0, wateredByOthers: 0, lastWatered: new Date() };
  }
  const baseGrowth = Number.isFinite(this.plant.growthPoints) ? this.plant.growthPoints : 0;
  const baseHealth = Number.isFinite(this.plant.health) ? this.plant.health : 50;
  const basePoints = Number.isFinite(this.points) ? this.points : 0;

  const nextGrowth = baseGrowth + points;
  this.plant.growthPoints = nextGrowth;
  this.plant.type = getPlantStage(nextGrowth);
  this.plant.health = Math.min(100, baseHealth + Math.floor(points / 2));
  this.points = Math.max(0, basePoints + points);
};

userSchema.methods.spendPoints = function (cost) {
  if (cost <= 0) return;
  const currentPoints = Number.isFinite(this.points) ? this.points : 0;
  if (currentPoints < cost) {
    const err = new Error('Not enough points');
    err.statusCode = 400;
    throw err;
  }
  this.points = currentPoints - cost;
};

export default mongoose.model('User', userSchema);
