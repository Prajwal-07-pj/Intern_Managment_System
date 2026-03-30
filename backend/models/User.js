import mongoose from 'mongoose';
import bcryptjs from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
    },
    emailVerified: {
      type: Boolean,
      default: false,
    },
    twoFactorEnabled: {
      type: Boolean,
      default: false,
    },
    twoFactorSecret: {
      type: String,
      select: false,
    },
    recoveryCodes: {
      type: [String],
      select: false,
      default: [],
    },
    twoFactorFailedAttempts: {
      type: Number,
      default: 0,
      select: false,
    },
    twoFactorLockedUntil: {
      type: Date,
      default: null,
      select: false,
    },
    setupTokenUsed: {
      type: Boolean,
      default: false,
      select: false,
    },
    setupCompletedAt: {
      type: Date,
      default: null,
      select: false,
    },
    role: {
      type: String,
      enum: ['admin', 'mentor', 'intern'],
      default: 'intern',
    },
    assignedMentor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    assignedInterns: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    }],
    profilePicture: {
      type: String,
      default: null,
    },
  },
  { timestamps: true }
);

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    return next();
  }

  try {
    const hashedPassword = await bcryptjs.hash(this.password, 10);
    this.password = hashedPassword;
    next();
  } catch (error) {
    next(error);
  }
});

// Method to compare passwords
userSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcryptjs.compare(candidatePassword, this.password);
};

// Exclude password from JSON response
userSchema.methods.toJSON = function () {
  const user = this.toObject();
  delete user.password;
  delete user.twoFactorSecret;
  delete user.recoveryCodes;
  delete user.twoFactorFailedAttempts;
  delete user.twoFactorLockedUntil;
  return user;
};

const User = mongoose.model('User', userSchema);

export default User;
