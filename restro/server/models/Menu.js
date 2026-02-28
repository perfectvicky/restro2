/**
 * S.S Restro - Menu Model
 * MongoDB schema for menu items
 */

const mongoose = require('mongoose');

const menuItemSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    description: {
        type: String,
        required: true
    },
    price: {
        type: Number,
        required: true,
        min: 0
    },
    category: {
        type: String,
        required: true,
        enum: ['coffee', 'tea', 'pastries', 'desserts', 'beverages', 'snacks']
    },
    image: {
        type: String,
        default: null
    },
    icon: {
        type: String,
        default: '☕'
    },
    isAvailable: {
        type: Boolean,
        default: true
    },
    isFeatured: {
        type: Boolean,
        default: false
    },
    preparationTime: {
        type: Number, // in minutes
        default: 10
    },
    calories: {
        type: Number,
        default: 0
    },
    allergens: [{
        type: String
    }],
    dietary: {
        isVegetarian: { type: Boolean, default: true },
        isVegan: { type: Boolean, default: false },
        isGlutenFree: { type: Boolean, default: false }
    },
    popularity: {
        type: Number,
        default: 0
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

// Update timestamp on save
menuItemSchema.pre('save', function(next) {
    this.updatedAt = new Date();
    next();
});

// Index for searching
menuItemSchema.index({ name: 'text', description: 'text' });
menuItemSchema.index({ category: 1, isAvailable: 1 });

const MenuItem = mongoose.model('MenuItem', menuItemSchema);

module.exports = MenuItem;
