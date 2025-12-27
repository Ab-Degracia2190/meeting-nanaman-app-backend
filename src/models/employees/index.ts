import mongoose from 'mongoose';

const employeeSchema = new mongoose.Schema({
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
    address: {
        type: String,
        trim: true,
    },
    contact_number: {
        type: String,
        trim: true,
    },
    email: {
        type: String,
        trim: true,
        index: true,
    },
    position: {
        type: String,
        trim: true,
    },
    department: {
        type: String,
        trim: true,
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

// Virtual for full name
employeeSchema.virtual('full_name').get(function() {
    let fullName = `${this.first_name} ${this.last_name}`;
    if (this.middle_name) {
        fullName = `${this.first_name} ${this.middle_name} ${this.last_name}`;
    }
    return fullName;
});

// Ensure virtual fields are included in JSON output
employeeSchema.set('toJSON', { virtuals: true });
employeeSchema.set('toObject', { virtuals: true });

// Compound indexes for better query performance
employeeSchema.index({ first_name: 1, last_name: 1 });

export default mongoose.model('_employees', employeeSchema);