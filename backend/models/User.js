const mongoose = require('mongoose');
const { LANGUAGES, EXPLANATION_LEVELS } = require('../utils/constants');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [80, 'Name cannot exceed 80 characters']
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please provide a valid email address']
    },
    passwordHash: {
      type: String,
      required: function requiredPasswordHash() {
        return this.authProvider !== 'google';
      },
      select: false
    },
    authProvider: {
      type: String,
      enum: ['local', 'google'],
      default: 'local'
    },
    googleId: {
      type: String,
      sparse: true,
      index: true
    },
    avatarUrl: {
      type: String,
      default: ''
    },
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user'
    },
    preferredLanguage: {
      type: String,
      enum: LANGUAGES,
      default: 'English'
    },
    preferredExplanationLevel: {
      type: String,
      enum: EXPLANATION_LEVELS,
      default: 'Beginner'
    }
  },
  {
    timestamps: true
  }
);

userSchema.methods.toSafeJSON = function toSafeJSON() {
  return {
    id: this._id,
    name: this.name,
    email: this.email,
    authProvider: this.authProvider || 'local',
    avatarUrl: this.avatarUrl || '',
    role: this.role || 'user',
    preferredLanguage: this.preferredLanguage,
    preferredExplanationLevel: this.preferredExplanationLevel,
    createdAt: this.createdAt,
    updatedAt: this.updatedAt
  };
};

module.exports = mongoose.model('User', userSchema);
