import mongoose from 'mongoose';

const passkeySchema = new mongoose.Schema({
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: '_users',
    required: true,
    index: true,
  },
  credential_id: {
    type: String,
    required: true,
    unique: true,
  },
  device_id: {
    type: String,
    required: true,
  },
  name: {
    type: String,
    required: true,
  },
  public_key: {
    type: String,
    required: true,
  },
  created_at: {
    type: Number,
    default: () => Date.now(),
  },
  updated_at: {
    type: Number,
    default: () => Date.now(),
  },
  last_used_at: {
    type: Number,
    default: null,
  },
  is_active: {
    type: Boolean,
    default: true,
  },
  deleted_at: {
    type: Number,
    default: null,
    index: true,
  },
});

// Compound indexes for better query performance
passkeySchema.index({ user_id: 1, credential_id: 1 });

export default mongoose.model('_passkeys', passkeySchema);