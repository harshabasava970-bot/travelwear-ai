/**
 * User Model
 * Stores user authentication data, travel history, and saved outfits
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const outfitSchema = new mongoose.Schema({
  destination: { type: String, required: true },
  weather: { type: Object },
  outfit: { type: Object },
  savedAt: { type: Date, default: Date.now },
});

const travelHistorySchema = new mongoose.Schema({
  destination: { type: String, required: true },
  visitedAt: { type: Date, default: Date.now },
  weather: { type: Object },
});

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: [50, 'Name cannot exceed 50 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false, // Don't return password in queries by default
    },
    gender: {
      type: String,
      enum: ['male', 'female', 'non-binary', 'prefer-not-to-say'],
      default: 'prefer-not-to-say',
    },
    profileImage: {
      type: String,
      default: null,
    },
    travelHistory: [travelHistorySchema],
    savedOutfits: [outfitSchema],
    preferences: {
      budget: {
        type: String,
        enum: ['budget', 'mid-range', 'luxury'],
        default: 'mid-range',
      },
      style: {
        type: String,
        enum: ['casual', 'formal', 'sporty', 'bohemian', 'minimalist'],
        default: 'casual',
      },
      darkMode: { type: Boolean, default: false },
    },
  },
  { timestamps: true }
);

// ─── Hash password before saving ─────────────────────────────────────────────
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// ─── Compare entered password with hashed password ───────────────────────────
userSchema.methods.comparePassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
