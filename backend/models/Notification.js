import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    message: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      enum: ['announcement', 'reminder', 'alert', 'update', 'success'],
      default: 'announcement',
    },
    priority: {
      type: String,
      enum: ['low', 'normal', 'high', 'urgent'],
      default: 'normal',
    },
    recipients: {
      type: String,
      enum: ['all', 'interns', 'mentors', 'admins', 'specific'],
      required: true,
    },
    specificUsers: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    }],
    sentBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    readBy: [{
      user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
      readAt: {
        type: Date,
        default: Date.now,
      },
    }],
    scheduledFor: {
      type: Date,
    },
    status: {
      type: String,
      enum: ['draft', 'scheduled', 'sent'],
      default: 'sent',
    },
    expiresAt: {
      type: Date,
    },
  },
  { timestamps: true }
);

// Index for querying
notificationSchema.index({ recipients: 1, createdAt: -1 });
notificationSchema.index({ sentBy: 1 });
notificationSchema.index({ status: 1, scheduledFor: 1 });

export default mongoose.model('Notification', notificationSchema);
