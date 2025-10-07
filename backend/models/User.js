const mongoose = require('mongoose');
const bcrypt = require('bcryptjs'); // <--- ⚠️ ESSENTIAL: Must be imported for hashing and comparison

// Define the schema for the User model
const userSchema = new mongoose.Schema({
    email: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true,
    },
    password: {
        type: String,
        required: true,
    },
    profile: {
        // We kept the profile fields from the last fix
        sex: {
            type: String,
            enum: ['Male', 'Female', 'Transgender', 'Prefer Not to Say', ''],
            default: '',
        },
        age: {
            type: String,
            enum: ['0-12', '13-17', '18-35', '36-55', '56+', ''],
            default: '',
        },
        preExistingConditions: {
            type: String,
            default: '',
        },
        isSetupComplete: {
            type: Boolean,
            default: false,
        }
    },
    createdAt: {
        type: Date,
        default: Date.now,
    }
});

// 1. Password Comparison Method (Used in /login route)
// This method is called by: (await user.matchPassword(password))
userSchema.methods.matchPassword = async function (enteredPassword) {
    // ⚠️ CRITICAL: Compare the plain password with the hashed password stored in 'this.password'
    return await bcrypt.compare(enteredPassword, this.password);
};

// 2. Pre-save Middleware (Hook) - To Hash Password before saving new users
// This runs automatically before .save() or .create() is executed.
userSchema.pre('save', async function (next) {
    // Only run this function if password was actually modified (e.g., during registration or password change)
    if (!this.isModified('password')) {
        return next();
    }

    // Generate a salt and hash the password
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
});

module.exports = mongoose.model('User', userSchema);