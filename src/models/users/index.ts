import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
    email: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true,
        index: true,
    },
    password: {
        type: String,
        required: true,
    },
    first_name: {
        type: String,
        required: true,
        trim: true,
    },
    middle_name: {
        type: String,
        trim: true,
    },
    last_name: {
        type: String,
        required: true,
        trim: true,
    },
    role: {
        type: String,
        enum: ['admin', 'manager', 'employee'],
        default: 'employee',
    },
    is_active: {
        type: Boolean,
        default: true,
    },
    employee_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: '_employees',
        default: null,
        index: true,
    },
    created_at: {
        type: Number,
        default: () => Date.now(),
    },
    updated_at: {
        type: Number,
        default: () => Date.now(),
    },
    reset_token: {
        type: String,
        default: null,
    },
    reset_token_expires: {
        type: Number,
        default: null,
    },
    deleted_at: {
        type: Number,
        default: null,
        index: true,
    },
    fcm_token: {
        type: String,
        default: null,
    },
    has_passkey: {
        type: Boolean,
        default: false,
    },
});

// Virtual for full name
userSchema.virtual('full_name').get(function() {
    let fullName = `${this.first_name} ${this.last_name}`;
    if (this.middle_name) {
        fullName = `${this.first_name} ${this.middle_name} ${this.last_name}`;
    }
    return fullName;
});

// Ensure virtual fields are included in JSON output
userSchema.set('toJSON', { virtuals: true });
userSchema.set('toObject', { virtuals: true });

// Additional compound indexes for better query performance
userSchema.index({ first_name: 1, last_name: 1 });

export default mongoose.model('_users', userSchema);