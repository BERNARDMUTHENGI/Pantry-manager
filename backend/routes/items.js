const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const PantryItem = require('../models/PantryItem');

// Get all items for a user
router.get('/', auth, async (req, res) => {
  try {
    const items = await PantryItem.find({ userId: req.userId })
      .sort({ expirationDate: 1 });
    res.json(items);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get expiring items (next 3 days)
router.get('/expiring', auth, async (req, res) => {
  try {
    const threeDaysFromNow = new Date();
    threeDaysFromNow.setDate(threeDaysFromNow.getDate() + 3);

    const items = await PantryItem.find({
      userId: req.userId,
      expirationDate: { 
        $gte: new Date(),
        $lte: threeDaysFromNow 
      }
    }).sort({ expirationDate: 1 });

    res.json(items);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get low stock items
router.get('/low-stock', auth, async (req, res) => {
  try {
    const items = await PantryItem.find({
      userId: req.userId,
      $expr: { $lte: ['$quantity', '$lowStockThreshold'] }
    }).sort({ quantity: 1 });

    res.json(items);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single item
router.get('/:id', auth, async (req, res) => {
  try {
    const item = await PantryItem.findOne({ 
      _id: req.params.id, 
      userId: req.userId 
    });
    
    if (!item) {
      return res.status(404).json({ error: 'Item not found' });
    }
    
    res.json(item);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create new item
router.post('/', auth, async (req, res) => {
  try {
    const { name, category, quantity, unit, expirationDate, lowStockThreshold, notes } = req.body;

    // Validate expiration date
    if (new Date(expirationDate) < new Date()) {
      return res.status(400).json({ error: 'Expiration date cannot be in the past' });
    }

    const item = new PantryItem({
      name,
      category,
      quantity,
      unit,
      expirationDate,
      lowStockThreshold: lowStockThreshold || 2,
      notes,
      userId: req.userId
    });

    await item.save();
    res.status(201).json(item);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update item
router.put('/:id', auth, async (req, res) => {
  try {
    const updates = req.body;
    delete updates._id;
    delete updates.userId;

    const item = await PantryItem.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      updates,
      { new: true, runValidators: true }
    );

    if (!item) {
      return res.status(404).json({ error: 'Item not found' });
    }

    res.json(item);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete item
router.delete('/:id', auth, async (req, res) => {
  try {
    const item = await PantryItem.findOneAndDelete({
      _id: req.params.id,
      userId: req.userId
    });

    if (!item) {
      return res.status(404).json({ error: 'Item not found' });
    }

    res.json({ message: 'Item deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;