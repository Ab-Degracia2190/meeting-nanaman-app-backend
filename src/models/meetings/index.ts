import mongoose from 'mongoose';

const meetingSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true,
    },
    description: {
        type: String,
        trim: true,
    },
    host_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: '_users',
        required: true,
        index: true,
    },
    participants: [{
        user_id: {
            type: mongoose.Schema.Types.ObjectId,
            ref: '_users',
            required: false,
        },
        email: {
            type: String,
            required: false,
        },
        joined_at: {
            type: Number,
            default: null,
        },
        left_at: {
            type: Number,
            default: null,
        },
        is_active: {
            type: Boolean,
            default: false,
        },
        status: {
            type: String,
            enum: ['pending', 'accepted'],
            default: 'accepted',
        },
    }],
    scheduled_at: {
        type: Number,
        default: () => Date.now(),
    },
    started_at: {
        type: Number,
        default: null,
    },
    ended_at: {
        type: Number,
        default: null,
    },
    meeting_type: {
        type: String,
        enum: ['video', 'audio'],
        default: 'video',
    },
    meeting_url: {
        type: String,
        unique: true,
        required: true,
    },
    max_participants: {
        type: Number,
        default: 50,
    },
    is_active: {
        type: Boolean,
        default: true,
    },
    created_at: {
        type: Number,
        default: () => Date.now(),
    },
    updated_at: {
        type: Number,
        default: () => Date.now(),
    },
    deleted_at: {
        type: Number,
        default: null,
        index: true,
    },
});

// Virtual for participant count
meetingSchema.virtual('participant_count').get(function() {
    return this.participants.filter(p => p.is_active).length;
});

// Virtual for duration (in minutes)
meetingSchema.virtual('duration_minutes').get(function() {
    if (!this.started_at) return 0;
    const end = this.ended_at || Date.now();
    return Math.floor((end - this.started_at) / (1000 * 60));
});

// Ensure virtual fields are included in JSON output
meetingSchema.set('toJSON', { virtuals: true });
meetingSchema.set('toObject', { virtuals: true });

// Indexes for better query performance
meetingSchema.index({ host_id: 1, scheduled_at: -1 });
meetingSchema.index({ 'participants.user_id': 1 });

export default mongoose.model('_meetings', meetingSchema);