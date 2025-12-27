import mongoose from 'mongoose';

const queueSchema = new mongoose.Schema({
  type: {
    type: String,
    required: true,
    enum: ['email', 'password_reset', 'passkey'],
    index: true,
  },
  data: {
    type: mongoose.Schema.Types.Mixed,
    required: true,
  },
  status: {
    type: String,
    required: true,
    enum: ['pending', 'processing', 'completed', 'failed'],
    default: 'pending',
    index: true,
  },
  attempts: {
    type: Number,
    default: 0,
  },
  max_attempts: {
    type: Number,
    default: 3,
  },
  error_message: {
    type: String,
    default: null,
  },
  created_at: {
    type: Number,
    default: () => Date.now(),
  },
  updated_at: {
    type: Number,
    default: () => Date.now(),
  },
  processed_at: {
    type: Number,
    default: null,
  },
  deleted_at: {
    type: Number,
    default: null,
    index: true,
  },
});

// Compound indexes for better query performance
queueSchema.index({ type: 1, status: 1, created_at: -1 });

export default mongoose.model('_queues', queueSchema);