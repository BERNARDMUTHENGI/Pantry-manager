const mongoose = require('mongoose');

const PantryItemSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  category: {
    type: String,
    required: true,
    enum: ['Vegetables', 'Fruits', 'Dairy', 'Meat', 'Seafood', 'Grains', 'Spices', 'Canned Goods', 'Beverages', 'Snacks', 'Other']
  },
  quantity: {
    type: Number,
    required: true,
    min: 0
  },
  unit: {
    type: String,
    required: true,
    enum: ['kg', 'g', 'liters', 'ml', 'pieces', 'cups', 'tbsp', 'tsp', 'oz', 'lb']
  },
  expirationDate: {
    type: Date,
    required: true
  },
  lowStockThreshold: {
    type: Number,
    default: 2
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  notes: {
    type: String,
    trim: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('PantryItem', PantryItemSchema);